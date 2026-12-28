// When each listing was added and last changed, read from the Git history of
// its file through the GitHub API, so nobody types a date by hand. The API is
// used instead of `git log` because Vercel builds from a shallow clone.

const API = "https://api.github.com/repos/FrancesCoronel/apprenticeships";

// The site moved to this repository's current history on this day (UTC), so a
// listing whose first commit is from then may be older than its history says
export const HISTORY_START = "2026-02-28";

interface CommitSummary {
  commit: { committer: { date: string } | null };
}

export interface ListingDates {
  added: string;
  updated: string;
  // True when the listing predates the history, so `added` is only an upper bound
  addedBeforeHistory: boolean;
}

export async function getListingDates(slug: string): Promise<ListingDates | null> {
  const token = process.env.GITHUB_TOKEN;
  try {
    // Refreshes daily; edits also redeploy the site
    const response = await fetch(
      `${API}/commits?path=${encodeURIComponent(`content/apprenticeships/${slug}.md`)}&per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        next: { revalidate: 86400 },
      },
    );
    if (!response.ok) return null;

    // Newest first
    const dates = ((await response.json()) as CommitSummary[])
      .map((item) => item.commit.committer?.date)
      .filter((date): date is string => Boolean(date));
    if (dates.length === 0) return null;

    const added = dates[dates.length - 1];
    return { added, updated: dates[0], addedBeforeHistory: added.slice(0, 10) <= HISTORY_START };
  } catch {
    // A listing page still renders, without dates, when GitHub is unreachable
    return null;
  }
}

// "2026-11-23T10:00:00Z" -> "November 23, 2026"
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
