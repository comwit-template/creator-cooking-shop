import Link from "next/link";
import { Button } from "@/lib/components/ui/button";

/** 견본 상점에서 로그인·가입·결제 결과 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="shop-auth">
      <h1 className="shop-page-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        견본 상점에서는 로그인과 결제를 지원하지 않습니다. 장바구니와 견본 주문
        내역은 이 브라우저에만 남습니다.
      </p>
      <Button asChild>
        <Link href="/products">상품 둘러보기</Link>
      </Button>
    </main>
  );
}
