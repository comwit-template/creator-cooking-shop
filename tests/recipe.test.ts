import { expect, it } from "vitest";
import {
  notInCart,
  pickGoods,
  recipeSchema,
  stepAt,
  timecode,
  videoSource,
  type RecipeGood,
} from "@/lib/commerce";
import { sampleData, sampleRecipes } from "@/lib/sample-shop";

const { recipes, products } = sampleData;
const good = (id: string, ...stock: boolean[]): RecipeGood => ({
  id,
  name: id,
  image: null,
  priceLabel: "",
  sponsor: "",
  skus: stock.map((buyable, i) => ({
    id: `${id}-${i + 1}`,
    optionLabel: "",
    price: 1000 * (i + 1),
    buyable,
  })),
});

it.each([
  ["https://youtu.be/abcdefghijk?si=1", "abcdefghijk"],
  ["https://www.youtube.com/watch?v=abcdefghijk&t=3", "abcdefghijk"],
  ["https://m.youtube.com/shorts/abcdefghijk", "abcdefghijk"],
  ["https://www.youtube.com/embed/abcdefghijk", "abcdefghijk"],
])("reads the YouTube id from %s", (url, id) => {
  expect(videoSource(url)).toEqual({ kind: "youtube", id });
});
it("plays video files and refuses anything it cannot play", () => {
  expect(videoSource("https://a.test/v/late.mp4?x=1")).toEqual({
    kind: "file",
    url: "https://a.test/v/late.mp4?x=1",
  });
  for (const url of [
    "",
    "late.mp4",
    "http://a.test/late.mp4",
    "javascript:alert(1)//.mp4",
    "https://youtube.com.evil.test/watch?v=abcdefghijk",
    "https://www.youtube.com/@channel",
    "https://a.test/page",
  ])
    expect(videoSource(url), url).toBeNull();
});

it("follows the playing time to the step", () => {
  const steps = [{ at: 12 }, { at: 58 }, { at: 145 }];
  expect([0, 12, 57.9, 58, 900].map((s) => stepAt(steps, s))).toEqual([
    0, 0, 0, 1, 2,
  ]);
  expect(timecode(5)).toBe("0:05");
  expect(timecode(145)).toBe("2:25");
});

it("adds what is not at home, skips sold out goods and keeps the chosen option", () => {
  const goods = [
    good("pot", true),
    good("salt", true),
    good("gone", false),
    good("apron", false, true, true),
  ];
  const ids = (have: string[], chosen?: Record<string, string>) =>
    pickGoods(goods, have, chosen).map(({ sku }) => sku.id);
  expect(ids([])).toEqual(["pot-1", "salt-1", "apron-2"]);
  expect(ids(["salt"], { apron: "apron-3" })).toEqual(["pot-1", "apron-3"]);
  // 고른 옵션이 품절되면 살 수 있는 첫 옵션으로 돌아간다.
  expect(ids(["pot", "salt"], { apron: "apron-1" })).toEqual(["apron-2"]);
  expect(ids(["pot", "salt", "apron"])).toEqual([]);
});

it("ships sample recipes that the admin form accepts", () => {
  const uuid = new Map(products.map((p) => [p.id, crypto.randomUUID()]));
  for (const { id: _id, goods, ...recipe } of recipes) {
    const saved = JSON.parse(
      JSON.stringify(recipe).replaceAll(
        '"/sample/',
        '"https://assets.invalid/',
      ),
    );
    for (const step of saved.steps)
      step.productIds = step.productIds.map((slug: string) => uuid.get(slug));
    const result = recipeSchema.safeParse(saved);
    expect(result.error?.issues ?? [], recipe.title).toEqual([]);
    // 단계에 적은 상품이 모두 실제로 있고, 홈의 네 칸을 채운다.
    expect(saved.steps.flatMap((s: { productIds: unknown[] }) => s.productIds))
      .not.toContain(undefined);
    expect(goods.length).toBeGreaterThanOrEqual(4);
  }
});
it("rejects steps that do not move forward in time", () => {
  const [{ id: _id, goods: _goods, ...recipe }] = recipes;
  const image = { url: "https://assets.invalid/a.webp", width: 9, height: 16 };
  const steps = recipe.steps.map((step) => ({
    ...step,
    at: 10,
    productIds: [],
    image,
  }));
  expect(
    recipeSchema.safeParse({
      ...recipe,
      cover: image,
      steps,
    }).error?.issues[0].message,
  ).toContain("앞 단계보다 뒤");
});
it("finds the recipes that use a product", async () => {
  for (const { id } of products)
    expect(
      (await sampleRecipes.findByProduct(id)).every(({ goods }) =>
        goods.some((item) => item.id === id),
      ),
    ).toBe(true);
  expect(await sampleRecipes.findByProduct("missing")).toEqual([]);
  expect(await sampleRecipes.find("missing")).toBeNull();
});

it("adds a recipe once and leaves what is already in the cart alone", () => {
  const cart = [{ skuId: "pot-1" }, { skuId: "oil-1" }];
  expect(notInCart(["pot-1", "salt-1", "salt-1"], cart)).toEqual(["salt-1"]);
  expect(notInCart(["pot-1"], cart)).toEqual([]);
});
