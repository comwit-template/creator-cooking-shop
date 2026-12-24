"use server";
import { createAction } from "@/lib/utils";
import type { RecipeInput } from "../types";
import { recipeSchema } from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { recipeRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _save(request: RecipeInput): Promise<string> {
  return commerceAction(async () => {
    const actor = await requireAdmin();
    return recipeRepository.save(recipeSchema.parse(request), actor.id);
  });
}
export const save = createAction(_save);
