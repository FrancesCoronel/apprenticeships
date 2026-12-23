import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDate, getListingDates } from "./listing-dates";

const commit = (date: string | null) => ({ commit: { committer: date ? { date } : null } });

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("getListingDates", () => {
  it("reads the first and latest commit to the listing's file", async () => {
    vi.stubEnv("GITHUB_TOKEN", "secret");
    const fetchMock = mockFetch(
      Response.json([commit("2026-12-01T09:00:00Z"), commit(null), commit("2026-11-23T10:00:00Z")]),
    );
    expect(await getListingDates("acme")).toEqual({
      added: "2026-11-23T10:00:00Z",
      updated: "2026-12-01T09:00:00Z",
      addedBeforeHistory: false,
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("commits?path=content%2Fapprenticeships%2Facme.md");
    expect(init.headers).toMatchObject({ Authorization: "Bearer secret" });
  });

  it("flags listings that came over with the old history", async () => {
    vi.stubEnv("GITHUB_TOKEN", "");
    const fetchMock = mockFetch(Response.json([commit("2026-02-28T07:00:14Z")]));
    expect(await getListingDates("old-co")).toMatchObject({ addedBeforeHistory: true });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).not.toHaveProperty("Authorization");
  });

  it("gives no dates when GitHub fails, errors or has no history", async () => {
    mockFetch(new Response("nope", { status: 403 }));
    expect(await getListingDates("acme")).toBeNull();
    mockFetch(new Error("offline"));
    expect(await getListingDates("acme")).toBeNull();
    mockFetch(Response.json([]));
    expect(await getListingDates("acme")).toBeNull();
  });
});

describe("formatDate", () => {
  it("writes the date out in full, in UTC", () => {
    expect(formatDate("2026-11-23T23:30:00Z")).toBe("November 23, 2026");
  });
});
