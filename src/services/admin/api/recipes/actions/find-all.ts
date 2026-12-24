"use server";
import { createAction } from "@/lib/utils";
import type { ListFilter, SavedRecipe } from "../types";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { listFilterSchema, pageSchema } from "@/lib/commerce";
import { commerceAction, presentRecipeDraft } from "@/server/commerce";
import { recipeRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _findAll(
  filter: ListFilter,
  pageable: PageRequest,
): Promise<Pageable<SavedRecipe>> {
  return commerceAction(async () => {
    await requireAdmin();
    const result = await recipeRepository.findAll(
      listFilterSchema.parse(filter),
      pageSchema.parse(pageable),
    );
    return { ...result, items: result.items.map(presentRecipeDraft) };
  });
}
export const findAll = createAction(_findAll);
