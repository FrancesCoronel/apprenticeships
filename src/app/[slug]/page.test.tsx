import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/apprenticeships", () => ({
  getAllSlugs: vi.fn(() => ["acme", "globex"]),
  getApprenticeshipBySlug: vi.fn(),
}));
vi.mock("@/lib/listing-dates", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/listing-dates")>()),
  getListingDates: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

import { getApprenticeshipBySlug } from "@/lib/apprenticeships";
import { getListingDates } from "@/lib/listing-dates";
import ApprenticeshipPage, { generateMetadata, generateStaticParams } from "./page";

const acme = {
  slug: "acme",
  company: "Acme",
  description: "Build rockets",
  image: "acme.png",
  link: "https://acme.example",
  location: ["Denver, CO", "Remote"],
  content: "<p>Six months, paid.</p>",
};
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  vi.mocked(getApprenticeshipBySlug).mockReset();
  vi.mocked(getListingDates).mockResolvedValue(null);
});

describe("listing page", () => {
  it("pre-renders one page per listing", async () => {
    expect(await generateStaticParams()).toEqual([{ slug: "acme" }, { slug: "globex" }]);
  });

  it("builds metadata from the listing", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    const meta = await generateMetadata(params("acme"));
    expect(meta.title).toBe("Acme Apprenticeship");
    expect(meta.alternates?.canonical).toBe("https://apprenticeships.me/acme");
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({ url: "/images/apprenticeships/acme.png" }),
    ]);
  });

  it("titles an unknown listing Not Found", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(null);
    expect(await generateMetadata(params("nope"))).toEqual({ title: "Not Found" });
  });

  it("renders the listing with its locations, body and schema", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    expect(html).toContain("<h1");
    expect(html).toContain("Acme</h1>");
    expect(html).toContain("Locations");
    expect(html).toContain("Denver, CO");
    expect(html).toContain("<p>Six months, paid.</p>");
    expect(html).toContain('href="https://acme.example"');
  });

  it("puts the program and breadcrumbs in the HTML as JSON-LD", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    const [program, breadcrumbs] = JSON.parse(json ?? "[]");
    expect(program).toMatchObject({
      "@type": "EducationalOccupationalProgram",
      name: "Acme Apprenticeship",
      sameAs: "https://acme.example",
      provider: { name: "Acme", areaServed: ["Denver, CO", "Remote"] },
    });
    expect(breadcrumbs.itemListElement[1]).toMatchObject({ name: "Acme", item: "https://apprenticeships.me/acme" });
  });

  it("leaves out locations and the body when a listing has none", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue({ ...acme, location: [], content: "" });
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    expect(html).not.toContain("Locations");
    expect(html).not.toContain("prose");
  });

  it("shows when the listing was added and last updated", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    vi.mocked(getListingDates).mockResolvedValue({
      added: "2026-11-23T10:00:00Z",
      updated: "2026-12-01T09:00:00Z",
      addedBeforeHistory: false,
    });
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    expect(html).toContain('<time dateTime="2026-11-23T10:00:00Z">November 23, 2026</time>');
    expect(html).toContain("Last updated");
    expect(html).toContain("December 1, 2026");
  });

  it("says an older listing predates the history, and skips an update that is the same commit", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    vi.mocked(getListingDates).mockResolvedValue({
      added: "2026-02-27T18:00:00Z",
      updated: "2026-02-27T18:00:00Z",
      addedBeforeHistory: true,
    });
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    expect(html).toContain("February 2026 or earlier");
    expect(html).not.toContain("Last updated");
  });

  it("leaves dates out when GitHub has none", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(acme);
    const html = renderToStaticMarkup(await ApprenticeshipPage(params("acme")));
    expect(html).not.toContain("Added");
  });

  it("404s for an unknown listing", async () => {
    vi.mocked(getApprenticeshipBySlug).mockResolvedValue(null);
    await expect(ApprenticeshipPage(params("nope"))).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
