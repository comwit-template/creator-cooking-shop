import { keepPreviousData, model, query } from "@comwit/state";
import { emptyPage } from "@/lib/commerce";
import { adminRecipes, type SavedRecipe } from "@/services/admin/api/recipes";
import type { Pageable } from "@/server/repository/types";
import type { ListArgs, RecipeDraft, RecipesState } from "./types";
export const freshDraft = (): RecipeDraft => ({
  slug: "",
  title: "",
  summary: "",
  status: "draft",
  position: 0,
  minutes: 20,
  servings: 2,
  cover: null,
  video: "",
  steps: [],
  groceries: [],
});
export const recipes = model<RecipesState>({
  list: query<Pageable<SavedRecipe>, ListArgs>({
    initialData: emptyPage<SavedRecipe>(),
    queryFn: (args) => adminRecipes.findAll(args.filter, args.pageable),
    placeholderData: keepPreviousData,
  }),
  filter: { search: "", status: "" },
  page: 1,
  draft: freshDraft(),
  editorOpen: false,
  isSaving: false,
  error: null,
});
