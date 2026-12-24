import { shopInfo } from "@/lib/shop-info";

/**
 * Shared site SEO configuration (single source of truth).
 *
 * The name and description come from `src/lib/shop-info.ts`.
 * Changing these values updates global metadata, OG, Twitter, and JSON-LD.
 * Use buildMetadata({ ... }) for individual page overrides.
 */
export const siteConfig = {
  /** Site/service name used by the title template, siteName, and JSON-LD. */
  name: shopInfo.name,
  /** Default title. */
  title: `${shopInfo.name} | 레시피를 보면서 담는 도구와 재료`,
  /** Default description for search results and OG. */
  description: shopInfo.description,
  /** OG image path: public/og.png (recommended: 1200×630). */
  ogImage: "/og.png",
  /** Content language/region (e.g. ko_KR, en_US). */
  locale: "ko_KR",
  /** <html lang> value (e.g. ko, en). */
  lang: "ko",
  /** Twitter handle, including @. Leave empty when unavailable. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
