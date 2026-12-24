import type { Query } from "@comwit/state";
import type { PageRequest, Pageable } from "@/server/repository/types";
import type { RecipeView } from "@/lib/commerce";
export type { RecipeGood, RecipeView } from "@/lib/commerce";
export type RecipesState = {
  list: Query<Pageable<RecipeView>, PageRequest>;
  detail: Query<RecipeView | null, string, RecipeView>;
  byProduct: Query<RecipeView[], string>;
  /** 집에 있어서 담지 않는 상품. 다른 레시피에서도 꺼진 채로 나온다. */
  have: string[];
  /** 상품마다 고른 옵션(SKU). */
  chosen: Record<string, string>;
};
export type RecipesActions = {
  /** 이 브라우저에 남긴 "집에 있어요"를 불러온다. */
  restore(): void;
  toggleHave(productId: string): void;
  choose(productId: string, skuId: string): void;
};
