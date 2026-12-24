/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import RecipesPage from "@/services/admin/page/recipes";
import { adminRoutes } from "@/lib/admin-routes";
import { adminRecipes } from "../mocks/admin-api/recipes";
import { sampleStore } from "../fixtures";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-recipes",
  title: "어드민/레시피",
  component: RecipesPage,
  decorators: adminPageDecorators,
  parameters: {
    ...adminPageParameters(adminRoutes.recipes),
    apiMock: { data: sampleStore },
  },
  tags: ["!autodocs"],
} satisfies Meta<typeof RecipesPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "목록" };
export const Edit: Story = {
  name: "영상 주소 넣기",
  play: async ({ canvasElement }) => {
    const [recipe] = sampleStore.recipes;
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: `${recipe.title} 수정`,
      }),
    );
    const dialog = within(
      await within(canvasElement.ownerDocument.body).findByRole("dialog"),
    );
    const video = await dialog.findByRole("textbox", { name: "영상 주소" });
    await userEvent.type(video, "https://youtu.be/abcdefghijk");
    await userEvent.click(dialog.getByRole("button", { name: "레시피 저장" }));
    await waitFor(() =>
      expect(adminRecipes.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: recipe.id,
          video: "https://youtu.be/abcdefghijk",
          steps: recipe.steps,
        }),
      ),
    );
  },
};
export const Empty: Story = {
  name: "없음",
  parameters: { apiMock: { mode: "empty" } },
};
