"use server";
import { createAction } from "@/lib/utils";
import type { RecipeView } from "../types";
import { entityId } from "@/lib/commerce";
import { commerceAction, presentRecipes } from "@/server/commerce";
import { CommerceError, recipeRepository } from "@/server/repository";
async function _find(id: string): Promise<RecipeView | null> {
  if (!entityId.safeParse(id).success) return null;
  return commerceAction(async () => {
    try {
      const [recipe] = await presentRecipes([
        await recipeRepository.findById(id, true),
      ]);
      return recipe;
    } catch (error) {
      if (error instanceof CommerceError && error.code === "NOT_FOUND")
        return null;
      throw error;
    }
  });
}
export const find = createAction(_find);
