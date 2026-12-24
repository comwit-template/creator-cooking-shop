"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";

/**
 * 상세 라우트 `products/[id]` 의 Suspense fallback — 직접 진입과 목록 캐시 없는 소프트 내비가 기다리는 동안 보인다
 * (목록에서 넘어오면 seed 가 바로 그려 뼈대를 거치지 않는다). state·캐시를 읽지 않는 순수 UI(page.ai.md).
 * 갤러리 비율·2단 구성을 실제 화면과 맞춰 두면 내용이 들어올 때 레이아웃이 흔들리지 않는다.
 */
export function ProductDetailSkeleton() {
  return (
    <main aria-busy="true" className="shop-detail">
      <div className="shop-gallery">
        <Skeleton className="aspect-[4/5] w-full rounded-none" />
        <Skeleton className="aspect-[4/5] w-full rounded-none max-md:hidden" />
      </div>
      <div className="shop-product-info space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </main>
  );
}
