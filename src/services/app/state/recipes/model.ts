import { model, query, type QuerySeedContext } from "@comwit/state";
import { emptyPage, type RecipeView } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
import { recipes as api } from "../source";
import type { RecipesState } from "./types";
/** 홈과 레시피 목록이 함께 쓰는 첫 쪽. 인자가 같아 한 번만 받는다. */
export const RECIPES_FIRST: PageRequest = { page: 1, limit: 12 };
export const recipes = model<RecipesState>({
  list: query<Pageable<RecipeView>, PageRequest>({
    initialData: emptyPage<RecipeView>(),
    queryFn: (pageable) => api.findAll(pageable),
  }),
  // 목록 항목이 곧 상세다. 목록에서 넘어오면 기다리지 않고 그리고, 커밋 뒤 최신 재고로 다시 받는다.
  detail: query<RecipeView | null, string, RecipeView>({
    initialData: null,
    queryFn: (id) => api.find(id),
    seed: (id, { state }: QuerySeedContext<RecipesState>) =>
      state.list.data.items.find((recipe) => recipe.id === id),
  }),
  byProduct: query<RecipeView[], string>({
    initialData: [],
    queryFn: (productId) => api.findByProduct(productId),
  }),
  have: [],
  chosen: {},
});
