"use client";
export * from "./types";
import { create } from "@comwit/state";
import { recipes } from "./model";
import { manageActions } from "./actions/manage";
import type { RecipesActions, RecipesState } from "./types";
export const useAdminRecipes = create<RecipesState, RecipesActions>(recipes, {
  actions: [manageActions],
});
