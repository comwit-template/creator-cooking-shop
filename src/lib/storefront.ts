import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보일 세로 사진. 비우면 `image` 를 잘라 쓴다. */
        mobileImage: imageSchema.optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 위에 얹는 문구. 제목을 비우면 사진만 나온다(글자가 들어간 사진). */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
        /** 사진 배경색. 문구 자리의 바탕을 여기에 맞춘다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  /** 요리하는 사람 소개. 제목과 글을 모두 비우면 나오지 않는다. */
  about: z
    .object({
      title: z.string().trim().max(60).default(""),
      text: z.string().trim().max(600).default(""),
      images: z.array(imageSchema).max(2).default([]),
      links: z
        .array(
          z.object({
            label: z.string().trim().min(1).max(20),
            url: z
              .string()
              .trim()
              .max(500)
              .regex(/^https:\/\/\S+$/, "https 로 시작하는 주소를 입력해주세요."),
          }),
        )
        .max(4)
        .default([]),
    })
    .default({ title: "", text: "", images: [], links: [] }),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  about: StorefrontInput["about"];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  about: { title: "", text: "", images: [], links: [] },
  collections: [],
});
