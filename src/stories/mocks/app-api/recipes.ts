import type { RecipesAPI } from "@/services/app/api/recipes";
import { withGoods } from "@/lib/commerce";
import type { MockData } from "../data";
import { list, mockApi } from "../runtime";

const active = (db: MockData) => {
  const products = new Map(
    db.products
      .filter((product) => product.status === "active")
      .map((product) => [product.id, product]),
  );
  return db.recipes
    .filter((recipe) => recipe.status === "active")
    .toSorted((a, b) => a.position - b.position)
    .map((recipe) => withGoods(recipe, products));
};
export const recipes = {
  findAll: mockApi<RecipesAPI["findAll"]>((db, page) =>
    list(active(db), { search: "", status: "" }, page),
  ),
  find: mockApi<RecipesAPI["find"]>(
    (db, id) => active(db).find((recipe) => recipe.id === id) ?? null,
  ),
  findByProduct: mockApi<RecipesAPI["findByProduct"]>((db, productId) =>
    active(db).filter(({ goods }) => goods.some(({ id }) => id === productId)),
  ),
} satisfies RecipesAPI;
