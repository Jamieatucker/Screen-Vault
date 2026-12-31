import type { Meta, StoryObj } from "@storybook/react";
import { BottomTabBar } from "./BottomTabBar";

const meta = {
  title: "Organisms/BottomTabBar",
  component: BottomTabBar,
  tags: ["autodocs"],
  args: {
    active: "anime",
    onChange: () => undefined,
  },
} satisfies Meta<typeof BottomTabBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Anime: Story = {};

export const Settings: Story = {
  args: { active: "settings" },
};
