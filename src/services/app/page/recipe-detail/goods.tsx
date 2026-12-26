"use client";
import Link from "next/link";
import { CheckIcon } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { formatMoney, type RecipeGood } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import { useRecipes } from "@/services/app/state/recipes";

/** 상품 한 줄. 집에 있으면 꺼서 담지 않는다. 옵션이 여럿이면 여기에서 고른다. */
export function GoodRow({ good }: { good: RecipeGood }) {
  const { have, chosen, actions } = useRecipes((s) => ({
    have: s.have,
    chosen: s.chosen,
    actions: s.actions,
  }));
  const buyable = good.skus.filter((sku) => sku.buyable);
  const sku = buyable.find(({ id }) => id === chosen[good.id]) ?? buyable[0];
  const owned = have.includes(good.id);
  return (
    <li className="ls-good" data-off={owned || !sku || undefined}>
      {good.image && (
        <Link href={`/products/${good.id}`} aria-label={good.name}>
          <img
            src={good.image.thumb ?? good.image.url}
            width={good.image.width}
            height={good.image.height}
            alt=""
          />
        </Link>
      )}
      <div>
        <Link href={`/products/${good.id}`}>{good.name}</Link>
        <span>{sku ? formatMoney(sku.price) : good.priceLabel}</span>
        {good.sponsor && <small>{good.sponsor}</small>}
        {good.skus.length > 1 && !owned && (
          <div
            className="ls-picks"
            role="group"
            aria-label={`${good.name} 옵션`}
          >
            {good.skus.map((item) => (
              <Button
                key={item.id}
                variant="plain"
                size="none"
                aria-pressed={item.id === sku?.id}
                disabled={!item.buyable}
                onClick={() => actions.choose(good.id, item.id)}
              >
                {item.optionLabel}
                {!item.buyable && " · 품절"}
              </Button>
            ))}
          </div>
        )}
      </div>
      {sku ? (
        <Button
          variant="plain"
          size="none"
          role="switch"
          aria-checked={!owned}
          aria-label={`${good.name} ${text.take}${owned ? " · 집에 있어요" : ""}`}
          className="ls-take"
          onClick={() => actions.toggleHave(good.id)}
        >
          <i aria-hidden="true">{!owned && <CheckIcon />}</i>
          {owned ? text.have : text.take}
        </Button>
      ) : (
        <span className="ls-take">{text.soldOut}</span>
      )}
    </li>
  );
}
