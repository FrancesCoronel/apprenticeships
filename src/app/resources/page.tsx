import Image from "next/image";
import type { Metadata } from "next";
import ResourceList from "@/components/resource-list";
import { Eyebrow } from "@/components/section-heading";
import { resourceGroups } from "@/data/resources";

const description =
  "Free guides to finding an apprenticeship, writing your resume, building a portfolio, interviewing and negotiating your offer.";

export const metadata: Metadata = {
  title: "Resources for applicants",
  description,
  alternates: { canonical: "https://apprenticeships.me/resources" },
  openGraph: {
    title: "Resources for applicants",
    description,
    url: "https://apprenticeships.me/resources",
    siteName: "Apprenticeships.me",
    type: "website",
  },
};

export default function ResourcesPage() {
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
          <Eyebrow>Resources</Eyebrow>
          <h1 className="max-w-[760px] font-display font-extrabold text-5xl md:text-[80px] md:leading-none tracking-[-0.03em] text-balance">
            Get ready to apply
          </h1>
          <p className="max-w-[600px] text-lg leading-7 md:text-xl md:leading-8">
            Found a program you like? These guides help with each step, from your resume to your first offer.
            They’re all free to read. Some of these sites also sell courses, and you don’t need them.
          </p>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-5 py-14 md:px-12 md:py-24">
        <ResourceList groups={resourceGroups} />
      </div>
    </>
  );
}
