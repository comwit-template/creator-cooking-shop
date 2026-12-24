import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Recipes from "@/services/app/page/recipes";

export const metadata = buildMetadata({
  title: storefrontText.recipes,
  path: "/recipes",
});

export default function Page() {
  return <Recipes />;
}
