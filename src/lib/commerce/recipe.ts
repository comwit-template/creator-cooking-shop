import { z } from "zod";
import { imageSchema } from "./image";
import type { ProductView } from "./types";
import type { ImageAsset } from "@/lib/image";

/** 유튜브 주소면 영상 번호를, mp4·webm 파일이면 주소를 돌려준다. 그 밖의 주소는 재생하지 못하므로 null 이다. */
export function videoSource(
  value: string,
): { kind: "youtube"; id: string } | { kind: "file"; url: string } | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const path = url.pathname.split("/").filter(Boolean);
  const id =
    host === "youtu.be"
      ? path[0]
      : host === "youtube.com" || host === "youtube-nocookie.com"
        ? ["shorts", "embed", "live"].includes(path[0])
          ? path[1]
          : url.searchParams.get("v")
        : undefined;
  if (id && /^[\w-]{11}$/.test(id)) return { kind: "youtube", id };
  return /\.(mp4|webm)$/i.test(url.pathname)
    ? { kind: "file", url: url.href }
    : null;
}

export const recipeSchema = z
  .object({
    id: z.string().uuid().optional(),
    slug: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "주소는 영문 소문자, 숫자, 하이픈만 써주세요.",
      ),
    title: z.string().trim().min(1, "요리 이름을 적어주세요.").max(40),
    summary: z.string().trim().max(160).default(""),
    status: z.enum(["draft", "active"]).default("draft"),
    /** 작은 수가 먼저 나온다. 앞의 여섯 개가 홈 첫 화면에 선다. */
    position: z.number().int().min(0).max(9999).default(0),
    minutes: z.number().int().min(1).max(1440),
    servings: z.number().int().min(1).max(50),
    /** 완성한 접시. 9:16 세로 사진. */
    cover: imageSchema,
    /** 유튜브 주소나 mp4 주소. 비우면 단계 사진을 이어서 보여 준다. */
    video: z
      .string()
      .trim()
      .max(500)
      .default("")
      .refine(
        (value) => !value || videoSource(value) !== null,
        "유튜브 주소나 https 로 시작하는 mp4 주소를 넣어주세요.",
      ),
    steps: z
      .array(
        z.object({
          /** 영상에서 이 단계가 시작하는 초. */
          at: z.number().int().min(0).max(36_000),
          title: z.string().trim().min(1, "단계 제목을 적어주세요.").max(40),
          text: z.string().trim().max(300).default(""),
          image: imageSchema,
          productIds: z.array(z.string().uuid()).max(12).default([]),
        }),
      )
      .min(1, "단계를 하나 이상 넣어주세요.")
      .max(20),
    /** 가게에서 팔지 않는 재료. 장 볼 목록으로 나온다. */
    groceries: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(40),
          amount: z.string().trim().max(40).default(""),
        }),
      )
      .max(30)
      .default([]),
  })
  .superRefine(({ steps }, ctx) => {
    if (steps.some((step, i) => i > 0 && step.at <= steps[i - 1].at))
      ctx.addIssue({
        code: "custom",
        path: ["steps"],
        message: "단계의 시작 시각은 앞 단계보다 뒤여야 합니다.",
      });
  });
export type RecipeInput = z.infer<typeof recipeSchema>;

/** 레시피에서 바로 담는 상품. 목록에도 실리므로 필요한 것만 추린다. */
export type RecipeGood = {
  id: string;
  name: string;
  image: ImageAsset | null;
  priceLabel: string;
  /** 협찬·제휴 표시. 이름 옆에 나온다. */
  sponsor: string;
  skus: {
    id: string;
    optionLabel: string;
    price: number;
    buyable: boolean;
  }[];
};
export type RecipeView = Omit<RecipeInput, "id"> & {
  id: string;
  /** 단계에 나오는 순서대로, 지금 파는 상품만. */
  goods: RecipeGood[];
};

export const toRecipeGood = (product: ProductView): RecipeGood => ({
  id: product.id,
  name: product.name,
  image: product.images[0] ?? null,
  priceLabel: product.priceLabel,
  sponsor: product.detail.sponsor,
  skus: product.skus.map(({ id, optionLabel, price, active, available }) => ({
    id,
    optionLabel,
    price,
    buyable: active && available > 0,
  })),
});

/** 단계마다 적은 상품을 나오는 순서대로 한 번씩만 모은다. */
export const recipeProductIds = (steps: { productIds: string[] }[]) => [
  ...new Set(steps.flatMap((step) => step.productIds)),
];

/** 지금 팔지 않는 상품은 단계와 목록에서 함께 빠진다. */
export function withGoods(
  recipe: Omit<RecipeView, "goods">,
  products: ReadonlyMap<string, ProductView>,
): RecipeView {
  return {
    ...recipe,
    steps: recipe.steps.map((step) => ({
      ...step,
      productIds: step.productIds.filter((id) => products.has(id)),
    })),
    goods: recipeProductIds(recipe.steps).flatMap((id) => {
      const product = products.get(id);
      return product ? toRecipeGood(product) : [];
    }),
  };
}

export type Picked = {
  good: RecipeGood;
  sku: RecipeGood["skus"][number];
};
/** 집에 있는 것과 품절을 빼고 담을 것만 고른다. 옵션을 고르지 않았으면 살 수 있는 첫 옵션이다. */
export function pickGoods(
  goods: RecipeGood[],
  have: readonly string[],
  chosen: Readonly<Record<string, string>> = {},
): Picked[] {
  return goods.flatMap((good) => {
    if (have.includes(good.id)) return [];
    const sku =
      good.skus.find((item) => item.id === chosen[good.id] && item.buyable) ??
      good.skus.find((item) => item.buyable);
    return sku ? [{ good, sku }] : [];
  });
}

/** 한 번에 담을 때 이미 장바구니에 있는 것은 수량을 건드리지 않는다. */
export function notInCart(skuIds: string[], cart: { skuId: string }[]) {
  const there = new Set(cart.map((item) => item.skuId));
  return [...new Set(skuIds)].filter((id) => !there.has(id));
}

/** 재생한 초에 해당하는 단계. */
export const stepAt = (steps: { at: number }[], seconds: number) =>
  Math.max(
    0,
    steps.findLastIndex((step) => step.at <= seconds),
  );

/** 100 → 1:40 */
export const timecode = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
