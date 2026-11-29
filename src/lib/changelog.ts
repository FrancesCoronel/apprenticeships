// The changelog is built from merged pull requests on GitHub, so nobody has to
// keep it by hand: a PR that adds a file to content/apprenticeships shows up as
// a new apprenticeship, one that removes a file as a removed one, and one that
// changes site code (src/ or public/) as a site update, titled by the PR.
// Bots (Dependabot, ImgBot) are skipped, and maintainers can hide any PR by
// labelling it "skip-changelog".

const REPO = "FrancesCoronel/apprenticeships";
const API = `https://api.github.com/repos/${REPO}`;
export const REPO_PULLS_URL = `https://github.com/${REPO}/pulls?q=is%3Apr+is%3Amerged`;
export const SKIP_LABEL = "skip-changelog";

const LISTING_FILE = /^content\/apprenticeships\/([^/]+)\.md$/;

interface PullSummary {
  number: number;
  title: string;
  html_url: string;
  merged_at: string | null;
  user: { type: string } | null;
  labels: { name: string }[];
}

interface PullFile {
  filename: string;
  status: string;
  patch?: string;
}

export interface ListingChange {
  slug: string;
  company: string;
  pr: number;
  url: string;
  date: string;
}

export interface SiteUpdate {
  title: string;
  pr: number;
  url: string;
  date: string;
}

export interface ChangelogMonth {
  // "2026-11", for keys and sorting
  month: string;
  // "November 2026"
  label: string;
  added: ListingChange[];
  removed: ListingChange[];
  updates: SiteUpdate[];
}

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

async function getJson<T>(url: string, init: RequestInit & { next?: { revalidate?: number } }): Promise<T> {
  const response = await fetch(url, { ...init, headers: headers() });
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} for ${url}`);
  }
  return response.json() as Promise<T>;
}

// Code that visitors see, not tests, stories, listing images or the Storybook build
export function isSiteFile(filename: string): boolean {
  if (/\.(test|stories)\.[jt]sx?$/.test(filename)) return false;
  if (filename.startsWith("src/design-system/")) return false;
  if (filename.startsWith("public/images/apprenticeships/") || filename.startsWith("public/storybook/")) {
    return false;
  }
  return filename.startsWith("src/") || filename.startsWith("public/");
}

// "feat(seo): improve sitemap" and "[SEO] Improve sitemap" -> "Improve sitemap"
export function cleanTitle(title: string): string {
  const stripped = title
    .replace(/^\[[^\]]*\]\s*/, "")
    .replace(/^[a-z]+(\([^)]*\))?!?:\s*/i, "").replace(/\s*…$/, "").trim();
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

// Reads the company name from a listing's diff, falling back to its file name
export function companyFrom(file: PullFile, slug: string): string {
  const match = file.patch?.match(/^[+-]company:\s*["']?(.+?)["']?\s*$/m);
  if (match) return match[1];
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function monthOf(date: string) {
  const d = new Date(date);
  return {
    month: date.slice(0, 7),
    label: d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
  };
}

export async function getChangelog(): Promise<ChangelogMonth[]> {
  // The list refreshes hourly; a merged PR's files never change, so they're cached for good
  const pulls = await getJson<PullSummary[]>(
    `${API}/pulls?state=closed&base=main&sort=created&direction=desc&per_page=100`,
    { next: { revalidate: 3600 } },
  );

  const merged = pulls.filter(
    (pull): pull is PullSummary & { merged_at: string } =>
      Boolean(pull.merged_at) &&
      pull.user?.type !== "Bot" &&
      !pull.labels.some((label) => label.name === SKIP_LABEL),
  );

  const withFiles = await Promise.all(
    merged.map(async (pull) => ({
      pull,
      files: await getJson<PullFile[]>(`${API}/pulls/${pull.number}/files?per_page=100`, {
        cache: "force-cache",
      }),
    })),
  );

  const months = new Map<string, ChangelogMonth>();

  for (const { pull, files } of withFiles) {
    const { month, label } = monthOf(pull.merged_at);
    const entry = months.get(month) ?? { month, label, added: [], removed: [], updates: [] };
    const base = { pr: pull.number, url: pull.html_url, date: pull.merged_at };

    for (const file of files) {
      const slug = file.filename.match(LISTING_FILE)?.[1];
      if (!slug) continue;
      if (file.status === "added") entry.added.push({ ...base, slug, company: companyFrom(file, slug) });
      if (file.status === "removed") entry.removed.push({ ...base, slug, company: companyFrom(file, slug) });
    }
    if (files.some((file) => isSiteFile(file.filename))) {
      entry.updates.push({ ...base, title: cleanTitle(pull.title) });
    }

    const hasChanges = entry.added.length + entry.removed.length + entry.updates.length > 0;
    if (hasChanges) months.set(month, entry);
  }

  const byNewest = <T extends { date: string }>(items: T[]) =>
    items.sort((a, b) => b.date.localeCompare(a.date));

  return [...months.values()]
    .sort((a, b) => b.month.localeCompare(a.month))
    .map((entry) => ({
      ...entry,
      added: byNewest(entry.added),
      removed: byNewest(entry.removed),
      updates: byNewest(entry.updates),
    }));
}
