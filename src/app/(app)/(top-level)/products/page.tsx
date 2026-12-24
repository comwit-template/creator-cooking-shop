import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: storefrontText.allProducts,
  path: "/products",
});

export default function Page({ searchParams }: PageProps<"/products">) {
  return <Products searchParams={searchParams} />;
}
