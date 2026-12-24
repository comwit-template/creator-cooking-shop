"use client";
import { formatMoney, type CartView } from "@/lib/commerce";
import { commerceText } from "@/lib/ui-text";

/** 주문서의 상품과 배송비. 실제 주문서와 견본 주문서가 함께 쓴다. */
export function OrderLines({
  items,
  shippingFee,
}: Pick<CartView, "items" | "shippingFee">) {
  return (
    <ul className="shop-cart-list">
      {items.map((line) => (
        <li key={line.skuId}>
          {line.image && (
            <img
              src={line.image.thumb ?? line.image.url}
              width={line.image.width}
              height={line.image.height}
              alt=""
            />
          )}
          <div>
            <h2>{line.name}</h2>
            <p>
              {[line.optionLabel, `${line.quantity}개`]
                .filter((label) => label !== commerceText.defaultOption)
                .join(" · ")}
            </p>
          </div>
          <strong>{formatMoney(line.unitPrice * line.quantity)}</strong>
        </li>
      ))}
      <li>
        <div>배송비</div>
        <strong>{shippingFee ? formatMoney(shippingFee) : "무료"}</strong>
      </li>
    </ul>
  );
}
