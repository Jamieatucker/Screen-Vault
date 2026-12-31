import type { Meta, StoryObj } from "@storybook/react";
import { ShelfDropdown } from "./ShelfDropdown";

const meta = {
  title: "Molecules/ShelfDropdown",
  component: ShelfDropdown,
  tags: ["autodocs"],
  args: {
    shelf: "watching",
    count: 3,
    open: true,
    onToggle: () => undefined,
    children: <p>Compact rows appear here when the section is open.</p>,
  },
} satisfies Meta<typeof ShelfDropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = {
  args: { open: false, children: <p>Hidden while collapsed.</p> },
};
