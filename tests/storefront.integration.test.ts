import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { v7 as uuid } from "uuid";
import { eq } from "drizzle-orm";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import { emptyStorefront, storefrontSchema } from "@/lib/storefront";
const context = vi.hoisted(() => ({
  db: null as Database | null,
  admin: true,
}));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: {
    SHOP_NAME: "Test shop",
    COMWIT_STORAGE_PUBLIC_BASE_URL: "https://assets.invalid",
  },
}));
vi.mock("@/server/auth", () => ({
  requireAdmin: async () => {
    if (!context.admin) throw new Error("Unauthorized");
    return { id: "admin" };
  },
}));
vi.mock("@/lib/utils", () => ({ createAction: (fn: unknown) => fn }));
vi.mock("@/server/commerce", async () => ({
  ...(await import("@/server/commerce/presenters")),
  commerceAction: (work: () => unknown) => work(),
}));
import { find as adminFind } from "@/services/admin/api/storefront/actions/find";
import { save as adminSave } from "@/services/admin/api/storefront/actions/save";
import { find as publicFind } from "@/services/app/api/storefront/actions/find";
import { findAll } from "@/server/repository/catalog";
import { findAll as adminRecipes } from "@/services/admin/api/recipes/actions/find-all";
import { remove as removeRecipe } from "@/services/admin/api/recipes/actions/remove";
import { save as saveRecipe } from "@/services/admin/api/recipes/actions/save";
import { findAll as findRecipes } from "@/services/app/api/recipes/actions/find-all";
import { find as findRecipe } from "@/services/app/api/recipes/actions/find";
import { findByProduct as recipesOf } from "@/services/app/api/recipes/actions/find-by-product";
let dir: string;
let client: Client;
let productId: string;
let categoryId: string;
const image = {
  url: "https://assets.invalid/products/banner.webp",
  width: 1600,
  height: 800,
};
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "shop-content-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  context.admin = true;
  await migrate(context.db, { migrationsFolder: "./migrations" });
  const now = new Date();
  productId = uuid();
  categoryId = uuid();
  await context.db.insert(schema.categories).values({
    id: categoryId,
    name: "Category",
    slug: "category",
    createdAt: now,
    updatedAt: now,
  });
  await context.db.insert(schema.products).values({
    id: productId,
    categoryId,
    name: "Product",
    slug: "product",
    status: "active",
    images: "[]",
    createdAt: now,
    updatedAt: now,
  });
  await context.db.insert(schema.mediaAssets).values({
    id: uuid(),
    storageKey: "products/banner.webp",
    status: "ready",
    image: JSON.stringify(image),
    ownerId: "admin",
    createdAt: now,
    updatedAt: now,
  });
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
});
it("publishes administrator uploads, links and order from the persisted home document", async () => {
  const input = {
    ...emptyStorefront(),
    banners: [
      { image, alt: "First banner", href: "/products", enabled: true },
      { image, alt: "Second banner", href: "/cart", enabled: true },
    ],
    collections: [{ title: "Selected", productIds: [productId] }],
  };
  await adminSave(input);
  expect(await adminFind()).toEqual(input);
  const home = await publicFind();
  expect(home.banners.map((banner) => banner.alt)).toEqual([
    "First banner",
    "Second banner",
  ]);
  expect(home.collections[0].products[0].id).toBe(productId);
  expect(home.categories[0].id).toBe(categoryId);
  await adminSave({ ...input, banners: [...input.banners].reverse() });
  expect((await publicFind()).banners[0].href).toBe("/cart");
});
it("renders no artificial banner and removes disabled banners and unpublished collections", async () => {
  expect((await publicFind()).banners).toEqual([]);
  await adminSave({
    ...emptyStorefront(),
    banners: [{ image, alt: "Hidden", href: "/products", enabled: false }],
    collections: [{ title: "Selected", productIds: [productId] }],
  });
  await context
    .db!.update(schema.products)
    .set({ status: "draft" })
    .where(eq(schema.products.id, productId));
  expect(await publicFind()).toMatchObject({ banners: [], collections: [] });
  await adminSave(emptyStorefront());
  expect(await adminFind()).toEqual(emptyStorefront());
});
it("saves recipes with the goods of each step and drops goods that are no longer on sale", async () => {
  const recipe = {
    slug: "late-noodles",
    title: "늦은 국수",
    summary: "",
    status: "active" as const,
    position: 1,
    minutes: 15,
    servings: 1,
    cover: image,
    video: "https://youtu.be/abcdefghijk",
    steps: [
      { at: 3, title: "볶기", text: "", image, productIds: [productId] },
      { at: 40, title: "담기", text: "", image, productIds: [productId] },
    ],
    groceries: [{ name: "면", amount: "1인분" }],
  };
  const id = await saveRecipe(recipe);
  await saveRecipe({ ...recipe, slug: "first", title: "먼저", position: 0 });
  await saveRecipe({ ...recipe, slug: "hidden", status: "draft", position: 2 });
  const page = { page: 1, limit: 20 };
  const list = await findRecipes(page);
  expect(list.items.map(({ title }) => title)).toEqual(["먼저", "늦은 국수"]);
  expect(list.items[1]).toMatchObject({ ...recipe, goods: [{ id: productId }] });
  expect((await recipesOf(productId)).length).toBe(2);
  expect((await adminRecipes({ search: "", status: "" }, page)).total).toBe(3);

  // 같은 주소는 두 번 쓸 수 없고, 고쳐 저장하면 상품 연결도 바뀐다.
  await expect(saveRecipe(recipe)).rejects.toThrow("이미 사용 중인");
  await expect(
    saveRecipe({ ...recipe, id, video: "https://example.test/watch" }),
  ).rejects.toThrow();
  await context
    .db!.update(schema.products)
    .set({ status: "archived" })
    .where(eq(schema.products.id, productId));
  expect(await findRecipe(id)).toMatchObject({
    goods: [],
    steps: [{ productIds: [] }, { productIds: [] }],
  });
  await saveRecipe({
    ...recipe,
    id,
    steps: recipe.steps.map((step) => ({ ...step, productIds: [] })),
  });
  expect((await recipesOf(productId)).map(({ slug }) => slug)).toEqual([
    "first",
  ]);

  await removeRecipe(id);
  expect(await findRecipe(id)).toBeNull();
  await expect(saveRecipe(recipe)).resolves.toBeTruthy();
  expect(await findRecipe("not-an-id")).toBeNull();
  context.admin = false;
  await expect(saveRecipe({ ...recipe, slug: "x" })).rejects.toThrow(
    "Unauthorized",
  );
  await expect(removeRecipe(id)).rejects.toThrow("Unauthorized");
  await expect(
    adminRecipes({ search: "", status: "" }, page),
  ).rejects.toThrow("Unauthorized");
});
it("protects editing, validates links and rejects an unverified upload without replacing saved content", async () => {
  context.admin = false;
  await expect(adminSave(emptyStorefront())).rejects.toThrow("Unauthorized");
  await expect(adminFind()).rejects.toThrow("Unauthorized");
  context.admin = true;
  for (const href of [
    "javascript:alert(1)",
    "//example.test",
    "/\\example.test",
  ])
    expect(
      storefrontSchema.safeParse({
        banners: [{ image, alt: "Banner", href, enabled: true }],
      }).success,
    ).toBe(false);
  await expect(
    adminSave({
      ...emptyStorefront(),
      banners: [
        {
          image: {
            ...image,
            url: "https://assets.invalid/products/missing.webp",
          },
          alt: "Missing",
          href: "/products",
          enabled: true,
        },
      ],
      collections: [],
    }),
  ).rejects.toThrow();
  expect(await adminFind()).toEqual(emptyStorefront());
});
it("filters products by the selected real category on the server", async () => {
  expect(
    (
      await findAll(
        { search: "", status: "", categoryId },
        { page: 1, limit: 20 },
        true,
      )
    ).total,
  ).toBe(1);
  expect(
    (
      await findAll(
        { search: "", status: "", categoryId: uuid() },
        { page: 1, limit: 20 },
        true,
      )
    ).total,
  ).toBe(0);
});
