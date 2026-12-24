"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { storefrontText as text } from "@/lib/ui-text";

/**
 * 상품 카드(목록·홈 공용). 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다.
 * 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({ product }: { product: ProductView }) {
  const [front] = product.images;
  const soldOut = product.skus.every((sku) => sku.available < 1);
  return (
    <Link href={`/products/${product.id}`} className="ls-card">
      <span className="ls-card-photo">
        {front ? (
          <img
            src={front.thumb ?? front.url}
            srcSet={
              front.thumb
                ? `${front.thumb} 440w, ${front.url} ${front.width}w`
                : undefined
            }
            sizes="(max-width: 768px) 50vw, 25vw"
            width={front.width}
            height={front.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {soldOut && <em>{text.soldOut}</em>}
      </span>
      <span>{product.name}</span>
      <span>{product.priceLabel}</span>
      {product.detail.sponsor && <small>{product.detail.sponsor}</small>}
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden className="ls-card">
      <Skeleton className="aspect-square w-full rounded-none" />
      <Skeleton className="mt-3 h-5 w-3/4" />
      <Skeleton className="mt-1 h-5 w-16" />
    </div>
  );
}
