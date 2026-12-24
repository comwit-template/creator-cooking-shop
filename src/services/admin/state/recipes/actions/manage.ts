import { action } from "@comwit/state";
import { mutate } from "@/lib/commerce-state";
import { popup } from "@/lib/popup";
import { adminRecipes } from "@/services/admin/api/recipes";
import { freshDraft, recipes } from "../model";
import type {
  ListFilter,
  RecipeDraft,
  RecipesActions,
  SavedRecipe,
} from "../types";
export const manageActions = action<RecipesActions>(({ state }) => {
  class ManageActions {
    private model = state(recipes);
    setFilter(filter: Partial<ListFilter>) {
      this.model.filter = { ...this.model.filter, ...filter };
      this.model.page = 1;
    }
    setPage(page: number) {
      this.model.page = page;
    }
    async refresh() {
      await this.model.list.refetch();
    }
    openNew() {
      this.model.draft = {
        ...freshDraft(),
        position: this.model.list.data.total,
      };
      this.model.error = null;
      this.model.editorOpen = true;
    }
    edit(recipe: SavedRecipe) {
      this.model.draft = recipe;
      this.model.error = null;
      this.model.editorOpen = true;
    }
    close() {
      if (!this.model.isSaving) this.model.editorOpen = false;
    }
    setDraft(draft: RecipeDraft) {
      this.model.draft = draft;
    }
    async save() {
      await mutate(
        this.model,
        async () => {
          const { cover, ...draft } = this.model.draft;
          if (!cover) throw new Error("완성한 접시 사진을 올려주세요.");
          await adminRecipes.save({ ...draft, cover });
          this.model.editorOpen = false;
          await this.refresh();
        },
        "레시피를 저장했습니다.",
      );
    }
    async remove(recipe: SavedRecipe) {
      if (
        !(await popup.confirm({
          title: `${recipe.title} 레시피를 지울까요?`,
          description: "상품과 주문은 그대로 남습니다.",
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await adminRecipes.remove(recipe.id);
          await this.refresh();
        },
        "레시피를 지웠습니다.",
      );
    }
  }
  return new ManageActions();
});
