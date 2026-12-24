"use client";

import { useParams } from "next/navigation";
import RecipeDetail from "./index";

/** 상세 라우트 `recipes/[id]` 의 본문. id 를 클라에서 읽어 라우트가 정적으로 남는다. */
export function RecipeDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <RecipeDetail recipeId={id} />;
}
