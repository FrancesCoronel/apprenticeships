import Image from "next/image";
import type { Metadata } from "next";
import Changelog from "@/components/changelog";
import { Eyebrow } from "@/components/section-heading";
import { getAllSlugs } from "@/lib/apprenticeships";
import { getChangelog, REPO_PULLS_URL, type ChangelogMonth } from "@/lib/changelog";

// Rebuilt at most hourly from GitHub, and on every deploy
export const revalidate = 3600;

const description =
  "New apprenticeships and changes to Apprenticeships.me, month by month, straight from the project’s merged pull requests.";

export const metadata: Metadata = {
  title: "Changelog",
  description,
  alternates: { canonical: "https://apprenticeships.me/changelog" },
  openGraph: {
    title: "Changelog",
    description,
    url: "https://apprenticeships.me/changelog",
    siteName: "Apprenticeships.me",
    type: "website",
  },
};

async function loadChangelog(): Promise<ChangelogMonth[] | null> {
  try {
    return await getChangelog();
  } catch (error) {
    // Don't fail the build or the page when GitHub is down or rate limited
    console.error("Couldn't load the changelog from GitHub", error);
    return null;
  }
}

export default async function ChangelogPage() {
  const months = await loadChangelog();

  return (
    <>
      <section className="relative overflow-hidden bg-surface-sunrise">
        <Image
          src="/images/logo.svg"
          alt=""
          aria-hidden="true"
          width={560}
          height={560}
          className="pointer-events-none absolute max-w-none size-[320px] -right-24 -bottom-[190px] md:size-[560px] md:-right-[60px] md:-bottom-[330px]"
        />
        <div className="relative max-w-7xl mx-auto px-5 pt-2 pb-36 md:px-12 md:pt-6 md:pb-[72px] flex flex-col items-start gap-5">
          <Eyebrow>Changelog</Eyebrow>
          <h1 className="max-w-[760px] font-display font-extrabold text-5xl md:text-[80px] md:leading-none tracking-[-0.03em]">
            What’s new
          </h1>
          <p className="max-w-[600px] text-lg leading-7 md:text-xl md:leading-8">
            New apprenticeships and changes to the site, newest first. This page updates itself whenever a change
            is merged on GitHub.
          </p>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-5 py-14 md:px-12 md:py-24">
        <Changelog months={months} liveSlugs={getAllSlugs()} historyUrl={REPO_PULLS_URL} />
      </div>
    </>
  );
}
