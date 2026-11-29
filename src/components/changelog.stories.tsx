import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Changelog from "./changelog";

const pr = (n: number) => `https://github.com/FrancesCoronel/apprenticeships/pull/${n}`;

const meta = {
  title: "Sections/Changelog",
  component: Changelog,
  parameters: { layout: "padded" },
  args: {
    historyUrl: "https://github.com/FrancesCoronel/apprenticeships/pulls?q=is%3Apr+is%3Amerged",
    liveSlugs: ["residence", "rokt", "buck", "next-chapter"],
    months: [
      {
        month: "2026-11",
        label: "November 2026",
        added: [
          { slug: "residence", company: "Residence", pr: 744, url: pr(744), date: "2026-11-23T14:47:37Z" },
          { slug: "rokt", company: "Rokt", pr: 742, url: pr(742), date: "2026-11-16T02:39:35Z" },
          { slug: "buck", company: "BUCK", pr: 748, url: pr(748), date: "2026-11-12T21:08:50Z" },
        ],
        removed: [
          { slug: "spotify", company: "Spotify", pr: 749, url: pr(749), date: "2026-11-14T16:49:01Z" },
          { slug: "niantic", company: "Niantic", pr: 749, url: pr(749), date: "2026-11-14T16:49:01Z" },
        ],
        updates: [
          { title: "Keep new components on the Inti brand", pr: 750, url: pr(750), date: "2026-11-23T14:35:37Z" },
          { title: "Redesign the site with the Inti design system", pr: 746, url: pr(746), date: "2026-11-14T16:34:37Z" },
        ],
      },
      {
        month: "2026-10",
        label: "October 2026",
        added: [
          { slug: "next-chapter", company: "Next Chapter", pr: 708, url: pr(708), date: "2026-10-09T12:12:22Z" },
          { slug: "affirm", company: "Affirm", pr: 687, url: pr(687), date: "2026-10-04T09:13:37Z" },
        ],
        removed: [],
        updates: [{ title: "Add Sentry error monitoring", pr: 729, url: pr(729), date: "2026-10-25T15:19:00Z" }],
      },
    ],
  },
} satisfies Meta<typeof Changelog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Unavailable: Story = { args: { months: null } };
