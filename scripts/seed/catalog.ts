import "server-only";
import type { ImageAsset } from "../../src/lib/image";
import { sampleData } from "../../src/lib/sample-shop";
import {
  catalogRepository,
  recipeRepository,
  storefrontRepository,
} from "../../src/server/repository";

export const SEED_OWNER = "sample-seed";

/** 견본 상점이 쓰는 사진 파일. 키는 `/sample/mug.svg` 같은 화면 주소다. */
export function samplePhotos(): Record<string, string> {
  const { products, categories, home, recipes } = sampleData;
  const images = [
    ...products.flatMap(({ images, detail }) => [
      ...images,
      ...detail.scenes.map((scene) => scene.image),
    ]),
    ...categories.flatMap((category) => category.image ?? []),
    ...home.banners.flatMap((banner) => [
      banner.image,
      ...(banner.mobileImage ? [banner.mobileImage] : []),
    ]),
    ...home.about.images,
    ...home.collections.flatMap((section) => section.image ?? []),
    ...recipes.flatMap(({ cover, steps }) => [
      cover,
      ...steps.map((step) => step.image),
    ]),
  ];
  return Object.fromEntries(images.map(({ url }) => [url, "public" + url]));
}

/**
 * 견본 카테고리·상품·상세페이지·재고·레시피·홈 진열을 DB 로 옮긴다. 중간에 멈춰도 다시 실행하면 없는 것만 채운다.
 * 이미 있는 카테고리와 상품, 저장한 홈 진열은 덮지 않는다.
 */
export async function seedCatalog(photos: Record<string, ImageAsset>) {
  const { categories, products, home } = sampleData;
  const uploaded = (image: ImageAsset) => photos[image.url];

  const categoryIds = new Map(
    (await catalogRepository.findCategories()).map((c) => [c.slug, c.id]),
  );
  for (const { slug, name, image } of categories)
    if (!categoryIds.has(slug))
      categoryIds.set(
        slug,
        await catalogRepository.saveCategory(
          { slug, name, image: image && uploaded(image) },
          SEED_OWNER,
        ),
      );

  const productIds = new Map<string, string>();
  for (let page = 1; ; page++) {
    const saved = await catalogRepository.findAll(
      { search: "", status: "" },
      { page, limit: 100 },
    );
    for (const { slug, id } of saved.items) productIds.set(slug, id);
    if (page >= saved.totalPages) break;
  }
  let added = 0;
  // 목록은 최근 등록순이므로 뒤에서부터 넣어 견본과 같은 순서로 보이게 한다.
  for (const product of products.toReversed()) {
    if (!productIds.has(product.slug)) {
      const { detail } = product;
      const id = await catalogRepository.save(
        {
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId: categoryIds.get(product.categoryId ?? "") ?? null,
          status: "active",
          images: product.images.map(uploaded),
          detail: {
            ...detail,
            scenes: detail.scenes.map((scene) => ({
              ...scene,
              image: uploaded(scene.image),
            })),
            swatches: detail.swatches.map(({ image, ...swatch }) => ({
              ...swatch,
              ...(image ? { image: photos[image].url } : {}),
            })),
          },
          skus: product.skus.map(({ code, options, price }) => ({
            code,
            options,
            price,
            active: true,
          })),
        },
        SEED_OWNER,
      );
      productIds.set(product.slug, id);
      added += 1;
    }
    const { skus } = await catalogRepository.findById(
      productIds.get(product.slug)!,
    );
    for (const sku of skus) {
      const sample = product.skus.find((item) => item.code === sku.code);
      // 요청키가 같아 다시 실행해도 재고가 두 배가 되지 않는다. 품절 견본은 재고를 넣지 않는다.
      if (sample?.onHand)
        await catalogRepository.adjustStock(
          {
            skuId: sku.id,
            quantity: sample.onHand,
            reason: "견본 재고",
            requestKey: `sample-${sku.id}`,
          },
          SEED_OWNER,
        );
    }
  }

  // 이미 있는 레시피는 덮지 않는다. 순서는 견본에 적은 대로 넣는다.
  const recipeSlugs = new Set<string>();
  for (let page = 1; ; page++) {
    const saved = await recipeRepository.findAll(
      { search: "", status: "" },
      { page, limit: 100 },
    );
    for (const { slug } of saved.items) recipeSlugs.add(slug);
    if (page >= saved.totalPages) break;
  }
  let recipesAdded = 0;
  for (const { id: _id, goods: _goods, ...recipe } of sampleData.recipes) {
    if (recipeSlugs.has(recipe.slug)) continue;
    await recipeRepository.save(
      {
        ...recipe,
        cover: uploaded(recipe.cover),
        steps: recipe.steps.map((step) => ({
          ...step,
          image: uploaded(step.image),
          productIds: step.productIds.map((slug) => productIds.get(slug)!),
        })),
      },
      SEED_OWNER,
    );
    recipesAdded += 1;
  }

  const homeKept = Boolean(await storefrontRepository.find());
  // 견본 주소의 카테고리와 상품은 slug 이므로 저장된 id 로 바꾼다.
  const link = (href: string) =>
    href
      .replace(/(?<=\?category=).+$/, (slug) => categoryIds.get(slug) ?? slug)
      .replace(/(?<=^\/products\/).+$/, (slug) => productIds.get(slug) ?? slug);
  const saved = (products: { slug: string }[]) =>
    products.flatMap((product) => productIds.get(product.slug) ?? []);
  if (!homeKept)
    await storefrontRepository.save({
      banners: home.banners.map((banner) => ({
        ...banner,
        image: uploaded(banner.image),
        ...(banner.mobileImage
          ? { mobileImage: uploaded(banner.mobileImage) }
          : {}),
        href: link(banner.href),
      })),
      about: { ...home.about, images: home.about.images.map(uploaded) },
      collections: home.collections.map(({ title, image, products }) => ({
        title,
        ...(image ? { image: uploaded(image) } : {}),
        productIds: saved(products),
      })),
    });
  return { added, recipesAdded, homeKept };
}
