import type { RecipeView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type { RecipeGood, RecipeView } from "@/lib/commerce";
export interface RecipesAPI {
  findAll(pageable: PageRequest): Promise<Pageable<RecipeView>>;
  /** 없는·비공개·잘못된 id 는 null. */
  find(id: string): Promise<RecipeView | null>;
  /** 이 상품을 쓰는 레시피. */
  findByProduct(productId: string): Promise<RecipeView[]>;
}
