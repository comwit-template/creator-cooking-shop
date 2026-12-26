import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { sampleData } from "@/lib/sample-shop";
import { emptyStorefront, type StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: null as StorefrontView | null,
  recipes: [] as unknown[],
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({ home: { suspend: () => ({ data: state.home }) } }),
}));
vi.mock("@/services/app/state/recipes", () => ({
  RECIPES_FIRST: { page: 1, limit: 12 },
  useRecipes: (select: (state: unknown) => unknown) =>
    select({ list: { suspend: () => ({ data: { items: state.recipes } }) } }),
}));
import { HomeContent } from "@/services/app/page/home/content";

const category = { id: "c", name: "Category", slug: "c", image: null };
const render = () =>
  renderToStaticMarkup(
    createElement(HomeContent, {
      newArrivals: createElement("div", { "data-testid": "products" }),
    }),
  );

it("puts the recipe film first with four goods of the first recipe, then the products", () => {
  state.home = { ...sampleData.home, categories: [category] };
  state.recipes = sampleData.recipes;
  const html = render();
  const [first] = sampleData.recipes;
  expect(html.indexOf('aria-label="레시피 필름"')).toBeLessThan(
    html.indexOf('data-testid="products"'),
  );
  expect(html).toContain(`<h1>${first.title}</h1>`);
  const goods = html.slice(html.indexOf("ls-film-goods"));
  expect(
    [...goods.matchAll(/href="\/products\/([^"]+)"/g)]
      .slice(0, 4)
      .map((match) => match[1]),
  ).toEqual(first.goods.slice(0, 4).map((good) => good.id));
});

it("leaves out the film, banners and introduction when there is nothing to show", () => {
  state.home = {
    ...emptyStorefront(),
    name: "Shop",
    collections: [],
    categories: [],
  };
  state.recipes = [];
  const html = render();
  expect(html).not.toContain("ls-film");
  expect(html).not.toContain("ls-banner");
  expect(html).not.toContain("ls-about");
  expect(html).not.toContain("<img");
  expect(html).toContain('data-testid="products"');
});

it("keeps the introduction photo slots when adding and removing a photo", () => {
  const home = sampleData.home;
  state.recipes = [];
  for (const count of [0, 1, 2, 1, 0]) {
    const images = sampleData.products
      .slice(0, count)
      .map((item) => item.images[0]);
    state.home = { ...home, about: { ...home.about, images } };
    const about = render().split('class="ls-about"')[1].split("</section>")[0];
    expect(
      about.match(/class="ls-photo-slot" aria-hidden="true"/g) ?? [],
    ).toHaveLength(2 - count);
    expect(about.match(/<img/g) ?? []).toHaveLength(count);
    for (const image of images) expect(about).toContain(image.url);
  }
});
