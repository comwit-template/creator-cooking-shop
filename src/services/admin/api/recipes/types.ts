import type { ListFilter, RecipeInput, RecipeView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type { ListFilter, RecipeInput } from "@/lib/commerce";
/** 목록과 수정 화면이 함께 쓰는 저장된 레시피. */
export type SavedRecipe = Omit<RecipeView, "goods">;
export interface AdminRecipesAPI {
  findAll(
    filter: ListFilter,
    pageable: PageRequest,
  ): Promise<Pageable<SavedRecipe>>;
  save(request: RecipeInput): Promise<string>;
  remove(id: string): Promise<void>;
}
