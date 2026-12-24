"use client";
import { Suspense, useState } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { Pager } from "@/lib/components/ui/pager";
import { storefrontText as text } from "@/lib/ui-text";
import { RecipeCard } from "@/services/app/_components/recipe-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { RECIPES_FIRST, useRecipes } from "@/services/app/state/recipes";

export default function Recipes() {
  return (
    <AppScreen className="ls-night">
      <main className="ls-recipes">
        <h1 className="shop-page-title">{text.recipes}</h1>
        <Suspense fallback={<div className="ls-recipe-grid" aria-busy="true" />}>
          <RecipeGrid />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}

function RecipeGrid() {
  const [page, setPage] = useState(1);
  const list = useRecipes((s) => s.list.suspend({ ...RECIPES_FIRST, page }));
  if (list.isError) return <p role="alert">{list.error}</p>;
  if (!list.data.items.length)
    return <EmptyState title="아직 올린 레시피가 없어요." />;
  return (
    <>
      <ul className="ls-recipe-grid">
        {list.data.items.map((recipe) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} />
          </li>
        ))}
      </ul>
      <Pager
        className="mt-10"
        page={list.data.page}
        totalPages={list.data.totalPages}
        onChange={setPage}
      />
    </>
  );
}
