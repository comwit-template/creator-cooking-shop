"use client";

import { useParams, usePathname } from "next/navigation";
import RecipeDetail from "./index";

/** 상세 라우트 `recipes/[id]` 의 본문. id 를 클라에서 읽어 라우트가 정적으로 남는다. */
export function RecipeDetailRoute() {
  // 화면 전환 중 다른 상세 페이지의 [id]로 다시 조회하지 않는다.
  const pathname = usePathname();
  const { id } = useParams<{ id?: string }>();
  return (
    <RecipeDetail
      recipeId={pathname.startsWith("/recipes/") ? id : undefined}
    />
  );
}
