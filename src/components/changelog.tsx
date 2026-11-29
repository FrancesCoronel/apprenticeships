import Link from "next/link";
import { Card } from "./card";
import { Chip } from "./chip";
import type { ChangelogMonth, ListingChange } from "@/lib/changelog";

interface Props {
  // null when GitHub couldn't be reached
  months: ChangelogMonth[] | null;
  // Listings on the site today, so added ones that were later removed aren't linked
  liveSlugs: string[];
  // Where older and full history lives
  historyUrl: string;
}

const groupLabel = "text-xs leading-4 font-bold uppercase tracking-wider text-ink-muted";
const link = "font-bold text-terrace hover:text-terrace-hover underline underline-offset-4";

function day(date: string) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function PrLink({ pr, url }: { pr: number; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm text-ink-muted hover:text-terrace underline underline-offset-4 tabular-nums"
    >
      #{pr}
    </a>
  );
}

function AddedListing({ item, live }: { item: ListingChange; live: boolean }) {
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {live ? (
        <Link href={`/${item.slug}`} className={link}>
          {item.company}
        </Link>
      ) : (
        <span className="font-bold">
          {item.company} <span className="font-normal text-ink-muted">(no longer listed)</span>
        </span>
      )}
      <span className="text-sm text-ink-muted tabular-nums">{day(item.date)}</span>
    </li>
  );
}

export default function Changelog({ months, liveSlugs, historyUrl }: Props) {
  if (!months || months.length === 0) {
    return (
      <Card className="p-6 md:p-8 flex flex-col gap-3 max-w-[640px]">
        <p className="font-bold">
          {months ? "No changes yet." : "Couldn’t load recent changes right now."}
        </p>
        <p className="text-ink-muted">
          Every change to the directory is on{" "}
          <a href={historyUrl} target="_blank" rel="noopener noreferrer" className={link}>
            GitHub
          </a>
          .
        </p>
      </Card>
    );
  }

  const live = new Set(liveSlugs);

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {months.map((month) => (
        <section
          key={month.month}
          aria-labelledby={`month-${month.month}`}
          className="flex flex-wrap items-start gap-x-12 gap-y-5"
        >
          <div className="w-full md:w-[220px] md:shrink-0 flex flex-col items-start gap-3 md:sticky md:top-6">
            <h2 id={`month-${month.month}`} className="font-display text-3xl font-bold tracking-tight">
              {month.label}
            </h2>
            {month.added.length > 0 && (
              <Chip tone="remote" className="tabular-nums">
                {month.added.length} new {month.added.length === 1 ? "apprenticeship" : "apprenticeships"}
              </Chip>
            )}
          </div>
          <Card className="flex-[1_1_480px] min-w-0 px-6 py-6 md:px-8 md:py-8 flex flex-col gap-8">
            {month.added.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className={groupLabel}>New apprenticeships</h3>
                <ul className="flex flex-col gap-2.5">
                  {month.added.map((item) => (
                    <AddedListing key={`${item.pr}-${item.slug}`} item={item} live={live.has(item.slug)} />
                  ))}
                </ul>
              </div>
            )}
            {month.updates.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className={groupLabel}>Site updates</h3>
                <ul className="flex flex-col gap-2.5">
                  {month.updates.map((update) => (
                    <li key={update.pr} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span>{update.title}</span>
                      <PrLink pr={update.pr} url={update.url} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {month.removed.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className={groupLabel}>Removed</h3>
                <p className="text-ink-muted">
                  {month.removed.map((item) => item.company).join(", ")}. These programs ended or their pages
                  went offline.
                </p>
              </div>
            )}
          </Card>
        </section>
      ))}
      <p className="text-ink-muted">
        Older changes are on{" "}
        <a href={historyUrl} target="_blank" rel="noopener noreferrer" className={link}>
          GitHub
        </a>
        .
      </p>
    </div>
  );
}
