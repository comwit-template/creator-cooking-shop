"use server";
import { createAction } from "@/lib/utils";
import type { RecipeView } from "../types";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { pageSchema } from "@/lib/commerce";
import { commerceAction, presentRecipes } from "@/server/commerce";
import { recipeRepository } from "@/server/repository";
async function _findAll(pageable: PageRequest): Promise<Pageable<RecipeView>> {
  return commerceAction(async () => {
    const result = await recipeRepository.findAll(
      { search: "", status: "" },
      pageSchema.parse(pageable),
      true,
    );
    return { ...result, items: await presentRecipes(result.items) };
  });
}
export const findAll = createAction(_findAll);
