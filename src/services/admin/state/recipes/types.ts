import type { Query } from "@comwit/state";
import type { PageRequest, Pageable } from "@/server/repository/types";
import type { ImageAsset } from "@/lib/image";
import type {
  ListFilter,
  RecipeInput,
  SavedRecipe,
} from "@/services/admin/api/recipes";
export type { ListFilter, RecipeInput, SavedRecipe };
/** 사진을 고르기 전에는 표지가 비어 있다. 저장할 때 검사한다. */
export type RecipeDraft = Omit<RecipeInput, "cover"> & {
  cover: ImageAsset | null;
};
export type ListArgs = { filter: ListFilter; pageable: PageRequest };
export type RecipesState = {
  list: Query<Pageable<SavedRecipe>, ListArgs>;
  filter: ListFilter;
  page: number;
  draft: RecipeDraft;
  editorOpen: boolean;
  isSaving: boolean;
  error: string | null;
};
export type RecipesActions = {
  setFilter(filter: Partial<ListFilter>): void;
  setPage(page: number): void;
  refresh(): Promise<void>;
  openNew(): void;
  edit(recipe: SavedRecipe): void;
  close(): void;
  setDraft(draft: RecipeDraft): void;
  save(): Promise<void>;
  remove(recipe: SavedRecipe): Promise<void>;
};
