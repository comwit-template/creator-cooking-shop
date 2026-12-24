"use client";
import Link from "next/link";
import type { RecipeView } from "@/lib/commerce";

/** 완성한 접시와 요리 이름. 레시피 목록과 상품 상세가 함께 쓴다. */
export function RecipeCard({ recipe }: { recipe: RecipeView }) {
  const { cover } = recipe;
  return (
    <Link href={`/recipes/${recipe.id}`} className="ls-recipe">
      <img
        src={cover.thumb ?? cover.url}
        srcSet={
          cover.thumb
            ? `${cover.thumb} 450w, ${cover.url} ${cover.width}w`
            : undefined
        }
        sizes="(max-width: 768px) 50vw, 33vw"
        width={cover.width}
        height={cover.height}
        alt=""
        loading="lazy"
      />
      <span>
        <b>{recipe.title}</b>
        <small>
          {recipe.minutes}분 · {recipe.servings}인분
          {recipe.goods.length > 0 && ` · 도구와 재료 ${recipe.goods.length}개`}
        </small>
      </span>
    </Link>
  );
}
