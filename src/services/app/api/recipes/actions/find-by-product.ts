"use server";
import { createAction } from "@/lib/utils";
import type { RecipeView } from "../types";
import { entityId } from "@/lib/commerce";
import { commerceAction, presentRecipes } from "@/server/commerce";
import { recipeRepository } from "@/server/repository";
async function _findByProduct(productId: string): Promise<RecipeView[]> {
  if (!entityId.safeParse(productId).success) return [];
  return commerceAction(async () =>
    presentRecipes(await recipeRepository.findByProduct(productId)),
  );
}
export const findByProduct = createAction(_findByProduct);
