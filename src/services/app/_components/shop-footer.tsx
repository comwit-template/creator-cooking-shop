import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";
import { storefrontText as text } from "@/lib/ui-text";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <strong>{shopInfo.name}</strong>
      <nav aria-label="하단 메뉴">
        <Link href="/recipes">{text.recipes}</Link>
        <Link href="/products">{text.products}</Link>
        <Link href="/account/orders">{text.orders}</Link>
      </nav>
      <p>
        {shopInfo.company} · 대표 {shopInfo.owner} · 사업자등록번호{" "}
        {shopInfo.businessNumber} · 통신판매업 {shopInfo.mailOrderNumber}
        <br />
        {[shopInfo.address, shopInfo.hours, shopInfo.phone, shopInfo.email]
          .filter(Boolean)
          .join(" · ")}
        {sampleShop && (
          <>
            <br />
            {text.sampleOrder}
          </>
        )}
      </p>
    </footer>
  );
}
