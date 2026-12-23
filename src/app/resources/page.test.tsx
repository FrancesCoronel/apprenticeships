import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { resourceGroups } from "@/data/resources";
import ResourcesPage, { metadata } from "./page";

describe("resources page", () => {
  it("lists every resource as a link that opens in a new tab", () => {
    const html = renderToStaticMarkup(<ResourcesPage />);
    expect(html).toContain("Get ready to apply</h1>");
    for (const group of resourceGroups) {
      expect(html).toContain(`id="${group.id}"`);
      for (const resource of group.resources) {
        expect(html).toContain(`href="${resource.href}" target="_blank" rel="noopener noreferrer"`);
      }
    }
    expect(metadata.alternates?.canonical).toBe("https://apprenticeships.me/resources");
  });

  it("only links to https pages, each once", () => {
    const hrefs = resourceGroups.flatMap((group) => group.resources.map((resource) => resource.href));
    expect(hrefs.every((href) => href.startsWith("https://"))).toBe(true);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
