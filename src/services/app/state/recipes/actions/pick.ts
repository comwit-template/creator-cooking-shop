import { action } from "@comwit/state";
import { read, write } from "@/lib/sample-shop/browser";
import { recipes } from "../model";
import type { RecipesActions } from "../types";
const HAVE = "recipes:have";
export const pickActions = action<RecipesActions>(({ state }) => {
  class PickActions {
    private model = state(recipes);
    restore() {
      const saved = read<unknown>(HAVE, []);
      if (Array.isArray(saved) && saved.length)
        this.model.have = saved.filter((id) => typeof id === "string");
    }
    toggleHave(productId: string) {
      const { have } = this.model;
      this.model.have = have.includes(productId)
        ? have.filter((id) => id !== productId)
        : [...have, productId];
      write(HAVE, this.model.have);
    }
    choose(productId: string, skuId: string) {
      this.model.chosen = { ...this.model.chosen, [productId]: skuId };
    }
  }
  return new PickActions();
});
