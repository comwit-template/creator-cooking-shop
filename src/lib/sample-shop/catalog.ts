import {
  formatMoney,
  formatOptions,
  formatPriceRange,
  type CategoryView,
  type ProductView,
  type RecipeView,
  type SkuOption,
  withGoods,
} from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { RecipesAPI } from "@/services/app/api/recipes";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import { recipes as dishes } from "./recipes";
import {
  about,
  banners,
  categories as groups,
  detailNotice,
  hasThumb,
  items,
  pictureSize,
  sections,
  type SampleItem,
} from "./items";

const STOCK = 20;
const address = (file: string) => `/sample/${file}`;
function picture(file: string): ImageAsset {
  const [width, height] = pictureSize(file);
  return {
    url: address(file),
    width,
    height,
    ...(hasThumb(file)
      ? { thumb: address(file.replace(".webp", "-s.webp")) }
      : {}),
  };
}

const categories: CategoryView[] = groups.map(({ id, name, image }) => ({
  id,
  slug: id,
  name,
  image: picture(image),
}));

/** 옵션마다 값을 모두 곱한다. 옵션이 없으면 빈 조합 하나다. */
const combine = (options: SampleItem["options"] = []) =>
  options.reduce<SkuOption[][]>(
    (rows, { name, values }) =>
      rows.flatMap((row) => values.map((value) => [...row, { name, value }])),
    [[]],
  );

const products: ProductView[] = items.map((item) => {
  const skus = combine(item.options).map((options, index) => {
    const key = options.map((option) => option.value).join("/");
    const available = item.soldOut?.includes(key) ? 0 : STOCK;
    return {
      id: `${item.id}-${index + 1}`,
      code: `${item.id}-${index + 1}`,
      options,
      optionLabel: formatOptions(options),
      price: item.price,
      priceLabel: formatMoney(item.price),
      onHand: available,
      reserved: 0,
      available,
      active: true,
    };
  });
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    description: item.description,
    categoryId: item.category,
    status: "active",
    statusLabel: "판매 중",
    images: item.images.map(picture),
    detail: {
      sponsor: item.sponsor ?? "",
      scenes: (item.scenes ?? []).map((scene) => ({
        ...scene,
        image: picture(scene.image),
      })),
      swatches: (item.swatches ?? []).map(({ image, ...swatch }) => ({
        ...swatch,
        ...(image ? { image: address(image) } : {}),
      })),
      facts: (item.facts ?? []).map(([name, value]) => ({ name, value })),
      table: item.table ?? { title: "", columns: [], rows: [] },
      notice: detailNotice,
    },
    skus,
    priceLabel: formatPriceRange(skus.map((sku) => sku.price)),
    createdLabel: "",
  };
});
const productById = new Map(products.map((product) => [product.id, product]));
const pick = (ids: string[]) => ids.flatMap((id) => productById.get(id) ?? []);

const home: StorefrontView = {
  name: shopInfo.name,
  categories,
  banners: banners.map(({ image, mobileImage, ...banner }) => ({
    ...banner,
    image: picture(image),
    ...(mobileImage ? { mobileImage: picture(mobileImage) } : {}),
    alt: banner.title,
    enabled: true,
  })),
  about: { ...about, images: about.images.map(picture) },
  collections: sections.map(({ title, image, items }) => ({
    title,
    ...(image ? { image: picture(image) } : {}),
    products: pick(items),
  })),
};

const recipes: RecipeView[] = dishes.map((dish, position) =>
  withGoods(
    {
      id: dish.id,
      slug: dish.id,
      title: dish.title,
      summary: dish.summary,
      status: "active",
      position,
      minutes: dish.minutes,
      servings: dish.servings,
      cover: picture(`r-${dish.id}.webp`),
      video: dish.video ?? "",
      steps: dish.steps.map(({ goods, ...step }, index) => ({
        ...step,
        image: picture(
          index === dish.steps.length - 1
            ? `r-${dish.id}.webp`
            : `r-${dish.id}-${index + 1}.webp`,
        ),
        productIds: goods,
      })),
      groceries: dish.groceries.map(([name, amount]) => ({ name, amount })),
    },
    productById,
  ),
);

/** 화면, 테스트, 스토리, `pnpm seed:catalog` 가 함께 쓰는 견본 내용. */
export const sampleData = { products, categories, home, recipes };

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(home),
};

export const sampleRecipes: RecipesAPI = {
  find: async (id) =>
    structuredClone(recipes.find((recipe) => recipe.id === id) ?? null),
  findAll: async ({ page, limit }) => ({
    items: structuredClone(recipes.slice((page - 1) * limit, page * limit)),
    page,
    limit,
    total: recipes.length,
    totalPages: Math.ceil(recipes.length / limit),
  }),
  findByProduct: async (productId) =>
    structuredClone(
      recipes
        .filter(({ goods }) => goods.some((good) => good.id === productId))
        .slice(0, 6),
    ),
};

const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

export const sampleCatalog: CatalogAPI = {
  find: async (id) => structuredClone(productById.get(id) ?? null),
  categories: async () => structuredClone(categories),
  async findAll(filter, { page, limit }) {
    const search = compact(filter.search);
    const found = products.filter(
      (product) =>
        (!filter.categoryId || product.categoryId === filter.categoryId) &&
        compact(product.name).includes(search),
    );
    return {
      items: structuredClone(found.slice((page - 1) * limit, page * limit)),
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    };
  },
};
