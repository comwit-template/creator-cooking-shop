/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Suspense } from "react";
import Home, {
  NewArrivals,
  NewArrivalsSkeleton,
} from "@/services/app/page/home";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { emptyStorefront } from "@/lib/storefront";
import { product, sampleStore } from "../fixtures";
const meta = {
  title: "쇼핑몰/홈",
  parameters: { nextjs: { navigation: { pathname: "/" } } },
  render: () => (
    <TopLevelLayout>
      <Home
        newArrivals={
          <Suspense fallback={<NewArrivalsSkeleton />}>
            <NewArrivals />
          </Suspense>
        }
      />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Sample: Story = {
  name: "견본 상점",
  parameters: { apiMock: { data: sampleStore } },
};
export const TurnFilm: Story = {
  name: "필름을 넘기면 상품도 바뀐다",
  parameters: { apiMock: { data: sampleStore } },
  play: async ({ canvasElement }) => {
    const film = within(
      await within(canvasElement).findByRole("region", {
        name: "레시피 필름",
      }),
    );
    const [first, second] = sampleStore.recipes;
    await userEvent.click(film.getByRole("button", { name: "멈추기" }));
    await expect(film.getByRole("heading")).toHaveTextContent(first.title);
    await userEvent.click(film.getByRole("button", { name: "다음 레시피" }));
    await expect(film.getByRole("heading")).toHaveTextContent(second.title);
    const goods = film.getByRole("list", { name: `${second.title}에 쓴 것` });
    await expect(
      within(goods).getAllByRole("link")[0],
    ).toHaveAttribute("href", "/products/" + second.steps[0].productIds[0]);
  },
};
export const ProductsOnly: Story = { name: "레시피 없음 · 실제 상품" };
export const ManagedCollection: Story = {
  name: "관리자 진열",
  parameters: {
    apiMock: {
      data: {
        storefront: {
          ...emptyStorefront(),
          collections: [
            { title: "관리자가 등록한 진열", productIds: [product.id] },
          ],
        },
      },
    },
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "불러오는 중",
  parameters: { apiMock: { mode: "loading" } },
};
