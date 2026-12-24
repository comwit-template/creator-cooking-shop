"use client";
import { useAdminRecipes } from "@/services/admin/state/recipes";
import { RecipeEditor } from "./recipe-editor";
import { RecipesSection } from "./recipes-section";

export default function RecipesPage() {
  const state = useAdminRecipes((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    filter: s.filter,
    draft: s.draft,
    editorOpen: s.editorOpen,
    isSaving: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  return (
    <>
      <RecipesSection
        query={state.list}
        filter={state.filter}
        busy={state.isSaving}
        onFilter={state.actions.setFilter}
        onPage={state.actions.setPage}
        onRefresh={() => void state.actions.refresh()}
        onCreate={state.actions.openNew}
        onEdit={state.actions.edit}
        onRemove={(recipe) => void state.actions.remove(recipe)}
      />
      <RecipeEditor
        open={state.editorOpen}
        draft={state.draft}
        busy={state.isSaving}
        error={state.error}
        onChange={state.actions.setDraft}
        onSave={() => void state.actions.save()}
        onClose={state.actions.close}
      />
    </>
  );
}
