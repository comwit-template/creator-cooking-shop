"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useMobile } from "@comwit/ui";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

const MENU = [
  { href: "/recipes", label: text.recipes },
  { href: "/products", label: text.products },
];

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  return (
    <header className="shop-header">
      <Link href="/" className="shop-wordmark">
        {shopInfo.name}
      </Link>
      {showMenu && (
        <nav aria-label="쇼핑 메뉴">
          <Suspense fallback={<Menu path="" />}>
            <CurrentMenu />
          </Suspense>
        </nav>
      )}
      <div className="shop-header-tools">
        {showMenu && <Link href="/account">{text.account}</Link>}
        <Link href="/cart">
          {text.cart}
          <CartCount />
        </Link>
      </div>
    </header>
  );
}

function CurrentMenu() {
  return <Menu path={usePathname() ?? ""} />;
}

function Menu({ path }: { path: string }) {
  return MENU.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
    >
      {label}
    </Link>
  ));
}

/** 담은 개수. 로그인하지 않았거나 비어 있으면 나오지 않는다. */
function CartCount() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id).data : null));
  // 서버는 이 브라우저의 장바구니를 모르므로 화면을 이어받은 뒤에 센다.
  const count = useHydrated() ? (cart?.items?.length ?? 0) : 0;
  return count > 0 ? <i>{count}</i> : null;
}
