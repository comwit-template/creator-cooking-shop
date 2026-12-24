import "server-only";
import { and, asc, count, eq, isNull, like } from "drizzle-orm";
import { getDb } from "@/server/db";
import { products, recipeProducts, recipes } from "@/server/db/schema";
import {
  recipeProductIds,
  type ListFilter,
  type RecipeInput,
} from "@/lib/commerce";
import { atomic } from "./atomic";
import {
  audit,
  ensure,
  ensureUploaded,
  offset,
  paginate,
  stamp,
  updated,
} from "./commerce-support";
import { uuid } from "./id";
import type { PageRequest } from "./types";

export async function findAll(
  filter: ListFilter,
  pageable: PageRequest,
  publicOnly = false,
) {
  const db = await getDb();
  const where = and(
    isNull(recipes.deletedAt),
    publicOnly
      ? eq(recipes.status, "active")
      : filter.status
        ? eq(recipes.status, filter.status as RecipeInput["status"])
        : undefined,
    filter.search ? like(recipes.title, `%${filter.search}%`) : undefined,
  );
  const rows = await db
    .select()
    .from(recipes)
    .where(where)
    .orderBy(asc(recipes.position), asc(recipes.id))
    .limit(pageable.limit)
    .offset(offset(pageable));
  const [total] = await db
    .select({ value: count() })
    .from(recipes)
    .where(where);
  return paginate(rows, total.value, pageable);
}
export async function findById(id: string, publicOnly = false) {
  const db = await getDb();
  const [recipe] = await db
    .select()
    .from(recipes)
    .where(
      and(
        eq(recipes.id, id),
        isNull(recipes.deletedAt),
        publicOnly ? eq(recipes.status, "active") : undefined,
      ),
    );
  ensure(recipe, "레시피를 찾을 수 없습니다.", "NOT_FOUND");
  return recipe;
}
/** 이 상품을 쓰는 공개한 레시피. */
export async function findByProduct(productId: string, limit = 6) {
  const db = await getDb();
  const rows = await db
    .select({ recipe: recipes })
    .from(recipeProducts)
    .innerJoin(recipes, eq(recipes.id, recipeProducts.recipeId))
    .where(
      and(
        eq(recipeProducts.productId, productId),
        eq(recipes.status, "active"),
        isNull(recipes.deletedAt),
      ),
    )
    .orderBy(asc(recipes.position), asc(recipes.id))
    .limit(limit);
  return rows.map((row) => row.recipe);
}
export async function save(input: RecipeInput, actorId: string) {
  return atomic(async (tx, add) => {
    const id = input.id ?? uuid();
    if (input.id) {
      const [existing] = await tx
        .select({ id: recipes.id })
        .from(recipes)
        .where(and(eq(recipes.id, id), isNull(recipes.deletedAt)));
      ensure(existing, "레시피를 찾을 수 없습니다.");
    }
    const [duplicate] = await tx
      .select({ id: recipes.id })
      .from(recipes)
      .where(eq(recipes.slug, input.slug));
    ensure(
      !duplicate || duplicate.id === id,
      "이미 사용 중인 레시피 주소입니다.",
    );
    await ensureUploaded(tx, [
      input.cover,
      ...input.steps.map((step) => step.image),
    ]);
    const productIds = recipeProductIds(input.steps);
    for (const productId of productIds) {
      const [product] = await tx
        .select({ id: products.id })
        .from(products)
        .where(and(eq(products.id, productId), isNull(products.deletedAt)));
      ensure(product, "단계에 넣은 상품을 찾을 수 없습니다.");
    }
    const data = {
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      status: input.status,
      position: input.position,
      minutes: input.minutes,
      servings: input.servings,
      cover: JSON.stringify(input.cover),
      video: input.video,
      steps: JSON.stringify(input.steps),
      groceries: JSON.stringify(input.groceries),
      ...updated(),
    };
    if (input.id) add(tx.update(recipes).set(data).where(eq(recipes.id, id)));
    else add(tx.insert(recipes).values({ id, ...stamp(), ...data }));
    add(tx.delete(recipeProducts).where(eq(recipeProducts.recipeId, id)));
    for (const productId of productIds)
      add(
        tx.insert(recipeProducts).values({ id: uuid(), recipeId: id, productId }),
      );
    add(
      audit(tx, actorId, input.id ? "recipe.updated" : "recipe.created", id),
    );
    return id;
  });
}
/** 지운 레시피의 주소는 다시 쓸 수 있게 비운다. */
export async function remove(id: string, actorId: string) {
  await atomic(async (tx, add) => {
    const [existing] = await tx
      .select({ slug: recipes.slug })
      .from(recipes)
      .where(and(eq(recipes.id, id), isNull(recipes.deletedAt)));
    ensure(existing, "레시피를 찾을 수 없습니다.");
    add(
      tx
        .update(recipes)
        .set({
          deletedAt: new Date(),
          status: "draft",
          slug: `${existing.slug}-${id}`,
          ...updated(),
        })
        .where(eq(recipes.id, id)),
    );
    add(tx.delete(recipeProducts).where(eq(recipeProducts.recipeId, id)));
    add(audit(tx, actorId, "recipe.removed", id));
  });
}
