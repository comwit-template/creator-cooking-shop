"use client";
export * from "./types";
export { RECIPES_FIRST } from "./model";
import { create } from "@comwit/state";
import { recipes } from "./model";
import { pickActions } from "./actions/pick";
import type { RecipesActions, RecipesState } from "./types";
export const useRecipes = create<RecipesState, RecipesActions>(recipes, {
  actions: [pickActions],
});
