import type { Meta, StoryObj } from "@storybook/react";
import { ListPager } from "./ListPager";

const meta = {
  title: "Molecules/ListPager",
  component: ListPager,
  tags: ["autodocs"],
  args: {
    page: 1,
    pageCount: 3,
    total: 23,
    pageSize: 10,
    onPageChange: () => undefined,
    onPageSizeChange: () => undefined,
  },
} satisfies Meta<typeof ListPager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};

export const EmptyHidden: Story = {
  args: { total: 0, pageCount: 1 },
};
