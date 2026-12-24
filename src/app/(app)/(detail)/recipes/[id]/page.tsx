import { DetailScreen } from "@/lib/components/ui/app-screen";
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { entityId } from "@/lib/commerce";
import { buildMetadata } from "@/lib/seo";
import { sampleRecipes } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import { storefrontText } from "@/lib/ui-text";
import { presentRecipes } from "@/server/commerce";
import { CommerceError, recipeRepository } from "@/server/repository";
import { RecipeDetailRoute } from "@/services/app/page/recipe-detail/route";

type Params = Promise<{ id: string }>;

// 상품 상세와 같은 구조다: 본문은 정적이고, 서버 조회는 generateMetadata 하나뿐이다(products/[id]/page.tsx).
async function findRecipe(id: string) {
  if (sampleShop) return sampleRecipes.find(id);
  if (!entityId.safeParse(id).success) return null;
  try {
    return (
      await presentRecipes([await recipeRepository.findById(id, true)])
    )[0];
  } catch (error) {
    if (error instanceof CommerceError && error.code === "NOT_FOUND")
      return null;
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const recipe = await findRecipe(id);
  if (!recipe)
    return {
      title: storefrontText.pages["recipe-detail"],
      robots: { index: false, follow: false },
    };
  return buildMetadata({
    title: recipe.title,
    description: recipe.summary || undefined,
    path: "/recipes/" + id,
    ogImage: { ...recipe.cover, alt: recipe.title },
    type: "article",
  });
}

export default function Page() {
  return (
    <DetailScreen variant="floating" fallback="/recipes" className="ls-night">
      <Suspense fallback={<div className="ls-watch" aria-busy="true" />}>
        <RecipeDetailRoute />
      </Suspense>
      {/* 동적 표시. metadata 는 요청 시점에 만들고 본문은 정적으로 남긴다. */}
      <Suspense>
        <Connection />
      </Suspense>
    </DetailScreen>
  );
}

async function Connection() {
  await connection();
  return null;
}
