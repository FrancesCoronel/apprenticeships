import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/apprenticeships", () => ({ getAllSlugs: vi.fn(() => ["acme"]) }));
vi.mock("@/lib/changelog", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/changelog")>()),
  getChangelog: vi.fn(),
}));

import { getChangelog } from "@/lib/changelog";
import ChangelogPage, { metadata } from "./page";

afterEach(() => {
  vi.mocked(getChangelog).mockReset();
  vi.restoreAllMocks();
});

describe("changelog page", () => {
  it("lists each month's new apprenticeships and site updates", async () => {
    vi.mocked(getChangelog).mockResolvedValue([
      {
        month: "2026-11",
        label: "November 2026",
        added: [{ slug: "acme", company: "Acme", pr: 1, url: "https://github.com/x/pull/1", date: "2026-11-02T00:00:00Z" }],
        removed: [],
        updates: [{ title: "Add a changelog", pr: 2, url: "https://github.com/x/pull/2", date: "2026-11-03T00:00:00Z" }],
      },
    ]);
    const html = renderToStaticMarkup(await ChangelogPage());
    expect(html).toContain("What’s new</h1>");
    expect(html).toContain("November 2026");
    expect(html).toContain('href="/acme"');
    expect(html).toContain("Add a changelog");
    expect(metadata.alternates?.canonical).toBe("https://apprenticeships.me/changelog");
  });

  it("still renders, pointing at GitHub, when GitHub can't be reached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getChangelog).mockRejectedValue(new Error("rate limited"));
    const html = renderToStaticMarkup(await ChangelogPage());
    expect(html).toContain("Couldn’t load recent changes right now.");
    expect(html).toContain("is%3Amerged");
  });
});
