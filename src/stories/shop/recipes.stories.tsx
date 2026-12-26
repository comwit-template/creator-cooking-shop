/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Suspense } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import DetailLayout from "@/app/(app)/(detail)/layout";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import RecipeDetail from "@/services/app/page/recipe-detail";
import Recipes from "@/services/app/page/recipes";
import { cart } from "../mocks/app-api/cart";
import { sampleStore } from "../fixtures";

const [recipe] = sampleStore.recipes;
const watch = (recipeId: string) => (
  <DetailLayout>
    <DetailScreen variant="floating" fallback="/recipes" className="ls-night">
      <Suspense fallback={<div className="ls-watch" aria-busy="true" />}>
        <RecipeDetail recipeId={recipeId} />
      </Suspense>
    </DetailScreen>
  </DetailLayout>
);
const meta = {
  title: "쇼핑몰/레시피",
  parameters: {
    nextjs: { navigation: { pathname: "/recipes" } },
    apiMock: { data: sampleStore },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  name: "목록",
  render: () => (
    <TopLevelLayout>
      <Recipes />
    </TopLevelLayout>
  ),
};
export const Watch: Story = {
  name: "레시피와 상품",
  render: () => watch(recipe.id),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const total = new Set(recipe.steps.flatMap((step) => step.productIds)).size;
    const [owned] = await canvas.findAllByRole("switch");
    // 이 브라우저에 남은 이전 상태와 상관없이 켜진 채로 시작한다.
    if (owned.getAttribute("aria-checked") === "false")
      await userEvent.click(owned);
    await canvas.findByText(`선택 ${total}개`);
    await userEvent.click(owned);
    await canvas.findByText(`선택 ${total - 1}개`);
    await userEvent.click(canvas.getByRole("button", { name: "한 번에 담기" }));
    await waitFor(() =>
      expect(cart.setQuantity).toHaveBeenCalledTimes(total - 1),
    );
    await canvas.findByRole("link", { name: "장바구니 보기" });
    await userEvent.click(owned);
  },
};
export const Video: Story = {
  name: "영상 주소를 넣은 레시피",
  parameters: {
    apiMock: {
      data: {
        ...sampleStore,
        recipes: [
          { ...recipe, video: "https://assets.example.test/recipe.mp4" },
        ],
      },
    },
  },
  render: () => watch(recipe.id),
};
export const Missing: Story = {
  name: "없는 레시피",
  render: () => watch("missing"),
};
