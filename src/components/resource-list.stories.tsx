import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ResourceList from "./resource-list";
import { resourceGroups } from "@/data/resources";

const meta = {
  title: "Sections/Resource list",
  component: ResourceList,
  parameters: { layout: "padded" },
  args: { groups: resourceGroups },
} satisfies Meta<typeof ResourceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneGroup: Story = { args: { groups: resourceGroups.slice(0, 1) } };
