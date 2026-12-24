import type { AdminRecipesAPI } from "@/services/admin/api/recipes";
import { list, mockApi } from "../runtime";
export const adminRecipes = {
  findAll: mockApi<AdminRecipesAPI["findAll"]>((db, filter, page) =>
    list(db.recipes, filter, page),
  ),
  save: mockApi<AdminRecipesAPI["save"]>((db, input) => {
    const id = input.id ?? crypto.randomUUID();
    const recipe = { ...input, id };
    db.recipes = db.recipes.some((item) => item.id === id)
      ? db.recipes.map((item) => (item.id === id ? recipe : item))
      : [...db.recipes, recipe];
    return id;
  }),
  remove: mockApi<AdminRecipesAPI["remove"]>((db, id) => {
    db.recipes = db.recipes.filter((recipe) => recipe.id !== id);
  }),
} satisfies AdminRecipesAPI;
