import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanTitle, companyFrom, getChangelog, isSiteFile } from "./changelog";

const pull = (number: number, title: string, merged_at: string | null, extra: object = {}) => ({
  number,
  title,
  html_url: `https://github.com/FrancesCoronel/apprenticeships/pull/${number}`,
  merged_at,
  user: { type: "User" },
  labels: [],
  ...extra,
});

const files: Record<number, { filename: string; status: string; patch?: string }[]> = {
  10: [
    { filename: "content/apprenticeships/acme.md", status: "added", patch: '+company: "Acme Corp"\n+link: x' },
    { filename: "public/images/apprenticeships/acme.png", status: "added" },
  ],
  11: [{ filename: "src/components/hero.tsx", status: "modified" }],
  12: [
    { filename: "content/apprenticeships/old-co.md", status: "removed" },
    { filename: "content/apprenticeships/globex.md", status: "modified" },
  ],
  13: [{ filename: "src/lib/thing.test.ts", status: "modified" }],
  18: [{ filename: "package.json", status: "modified" }],
  14: [{ filename: "content/apprenticeships/initech.md", status: "added", patch: "+company: Initech" }],
};

function mockGitHub(pulls: unknown[], { failFiles = false } = {}) {
  const fetchMock = vi.fn(async (url: string) => {
    const filesMatch = url.match(/\/pulls\/(\d+)\/files/);
    if (filesMatch) {
      if (failFiles) return new Response("nope", { status: 500 });
      return Response.json(files[Number(filesMatch[1])] ?? []);
    }
    return Response.json(pulls);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("changelog helpers", () => {
  it("counts only code visitors see as a site update", () => {
    expect(isSiteFile("src/components/hero.tsx")).toBe(true);
    expect(isSiteFile("public/images/logo.svg")).toBe(true);
    expect(isSiteFile("src/components/hero.test.tsx")).toBe(false);
    expect(isSiteFile("src/components/hero.stories.tsx")).toBe(false);
    expect(isSiteFile("src/design-system/tokens.ts")).toBe(false);
    expect(isSiteFile("public/images/apprenticeships/acme.png")).toBe(false);
    expect(isSiteFile("public/storybook/index.html")).toBe(false);
    expect(isSiteFile("package.json")).toBe(false);
  });

  it("tidies pull request titles", () => {
    expect(cleanTitle("feat(seo): improve sitemap…")).toBe("Improve sitemap");
    expect(cleanTitle("[Analytics] Add Vercel Analytics")).toBe("Add Vercel Analytics");
    expect(cleanTitle("Redesign the site")).toBe("Redesign the site");
  });

  it("reads the company from the diff, or from the file name", () => {
    expect(companyFrom({ filename: "x", status: "added", patch: '+company: "Acme"' }, "acme")).toBe("Acme");
    expect(companyFrom({ filename: "x", status: "removed" }, "code-for-america")).toBe("Code For America");
  });
});

describe("getChangelog", () => {
  it("groups merged pull requests by month, newest first", async () => {
    vi.stubEnv("GITHUB_TOKEN", "");
    const fetchMock = mockGitHub([
      pull(14, "Add Initech", "2026-11-20T10:00:00Z"),
      pull(10, "Add Acme", "2026-11-02T10:00:00Z"),
      pull(11, "fix: tidy the hero", "2026-11-05T10:00:00Z"),
      pull(12, "Remove Old Co", "2026-10-03T10:00:00Z"),
      pull(13, "Add more tests", "2026-10-04T10:00:00Z"),
      pull(15, "Bump next", "2026-11-06T10:00:00Z", { user: { type: "Bot" } }),
      pull(16, "Tweak copy", "2026-11-07T10:00:00Z", { labels: [{ name: "skip-changelog" }] }),
      pull(17, "Closed unmerged", null),
      pull(18, "Add typecheck script", "2026-09-04T10:00:00Z"),
    ]);

    const months = await getChangelog();

    expect(months.map((m) => m.label)).toEqual(["November 2026", "October 2026"]);
    const [november, october] = months;
    expect(november.added.map((a) => [a.company, a.slug])).toEqual([
      ["Initech", "initech"],
      ["Acme Corp", "acme"],
    ]);
    expect(november.updates).toEqual([
      expect.objectContaining({ title: "Tidy the hero", pr: 11 }),
    ]);
    expect(october).toMatchObject({ added: [], updates: [], removed: [{ company: "Old Co", slug: "old-co" }] });

    // Bots, skipped and unmerged PRs don't cost a files request
    const fileRequests = fetchMock.mock.calls.filter(([url]) => String(url).includes("/files"));
    expect(fileRequests).toHaveLength(6);
    expect((fetchMock.mock.calls[0] as unknown[])[1]).toMatchObject({ headers: { Accept: "application/vnd.github+json" } });
  });

  it("sends the GitHub token when there is one", async () => {
    vi.stubEnv("GITHUB_TOKEN", "test-token");
    const fetchMock = mockGitHub([]);
    expect(await getChangelog()).toEqual([]);
    expect((fetchMock.mock.calls[0] as unknown[])[1]).toMatchObject({ headers: { Authorization: "Bearer test-token" } });
  });

  it("throws when GitHub errors", async () => {
    mockGitHub([pull(10, "Add Acme", "2026-11-02T10:00:00Z")], { failFiles: true });
    await expect(getChangelog()).rejects.toThrow(/GitHub API error: 500/);
  });
});
