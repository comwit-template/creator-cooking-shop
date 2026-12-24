"use client";
import { storefrontText as text } from "@/lib/ui-text";
import { RecipeCard } from "@/services/app/_components/recipe-card";
import { useRecipes } from "@/services/app/state/recipes";

/** 이 상품을 쓰는 레시피. 상품에서 다시 보면서 담기로 이어진다. */
export function UsedIn({ productId }: { productId: string }) {
  const { data } = useRecipes((s) => s.byProduct.suspend(productId));
  if (!data.length) return null;
  return (
    <section className="ls-used-in">
      <h2>{text.usedIn}</h2>
      <ul>
        {data.map((recipe) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} />
          </li>
        ))}
      </ul>
    </section>
  );
}
