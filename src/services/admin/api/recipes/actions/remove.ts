"use server";
import { createAction } from "@/lib/utils";
import { entityId } from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { recipeRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _remove(id: string): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireAdmin();
    await recipeRepository.remove(entityId.parse(id), actor.id);
  });
}
export const remove = createAction(_remove);
