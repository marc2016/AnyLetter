import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findPreviousRecipients } from "./previousRecipients";
import {
  clearAddressSearchCache,
  formatPhotonAddress,
  isAddressSearchEnabled,
  searchAddresses,
  setAddressSearchEnabled,
} from "./addressSearch";
import { createEmptyDraft, Draft } from "../models/draft";

function draft(id: string, recipient: string, updatedAt: number): Draft {
  return { ...createEmptyDraft(id), recipient, updatedAt };
}

describe("findPreviousRecipients", () => {
  const drafts = [
    draft("a", "FitClub GmbH\nAm Park 1\n10115 Berlin", 100),
    draft("b", "Finanzamt Köln-Mitte\nBlaubach 7\n50676 Köln", 300),
    draft("c", "FitClub  GmbH\nAm Park 1\n10115 Berlin", 200),
    draft("d", "", 400),
    draft("e", "Stadtwerke Bonn\nSandkaule 2\n53111 Bonn", 50),
  ];

  it("matches case-insensitively anywhere, newest first, without duplicates", () => {
    const result = findPreviousRecipients(drafts, "fi");
    expect(result.map((r) => r.text.split("\n")[0])).toEqual(["Finanzamt Köln-Mitte", "FitClub  GmbH"]);
  });

  it("matches on later lines such as the city", () => {
    expect(findPreviousRecipients(drafts, "bonn")).toHaveLength(1);
  });

  it("excludes the current draft and empty queries", () => {
    expect(findPreviousRecipients(drafts, "köln", { excludeDraftId: "b" })).toEqual([]);
    expect(findPreviousRecipients(drafts, "  ")).toEqual([]);
  });

  it("respects the limit", () => {
    expect(findPreviousRecipients(drafts, "n", { limit: 2 })).toHaveLength(2);
  });
});

describe("formatPhotonAddress", () => {
  it("formats a named place with street and city", () => {
    expect(
      formatPhotonAddress({ name: "FitClub", street: "Am Park", housenumber: "1", postcode: "10115", city: "Berlin", countrycode: "DE", country: "Deutschland" }),
    ).toBe("FitClub\nAm Park 1\n10115 Berlin");
  });

  it("skips the name when it repeats the street", () => {
    expect(formatPhotonAddress({ name: "Am Park", street: "Am Park", postcode: "10115", city: "Berlin" })).toBe(
      "Am Park\n10115 Berlin",
    );
  });

  it("adds the country in capitals for foreign addresses", () => {
    expect(
      formatPhotonAddress({ street: "Bahnhofstrasse", housenumber: "10", postcode: "8001", city: "Zürich", countrycode: "CH", country: "Schweiz" }),
    ).toBe("Bahnhofstrasse 10\n8001 Zürich\nSCHWEIZ");
  });

  it("rejects results without postcode or city", () => {
    expect(formatPhotonAddress({ name: "Berlin", city: "Berlin" })).toBeNull();
    expect(formatPhotonAddress({ postcode: "10115", city: "Berlin" })).toBeNull();
  });
});

describe("address search setting", () => {
  it("is off by default and can be toggled", () => {
    setAddressSearchEnabled(false);
    expect(isAddressSearchEnabled()).toBe(false);
    setAddressSearchEnabled(true);
    expect(isAddressSearchEnabled()).toBe(true);
    setAddressSearchEnabled(false);
  });
});

describe("searchAddresses", () => {
  beforeEach(() => clearAddressSearchCache());
  afterEach(() => vi.unstubAllGlobals());

  const photonResponse = {
    type: "FeatureCollection",
    features: [
      { properties: { name: "FitClub", street: "Am Park", housenumber: "1", postcode: "10115", city: "Berlin", countrycode: "DE" } },
      { properties: { name: "FitClub", street: "Am Park", housenumber: "1", postcode: "10115", city: "Berlin", countrycode: "DE" } },
      { properties: { name: "Berlin", city: "Berlin", type: "city" } },
    ],
  };

  it("queries Photon, formats and de-duplicates results, and caches them", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify(photonResponse), { status: 200, headers: { "content-type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const first = await searchAddresses("FitClub Berlin", "de");
    expect(first).toEqual([{ text: "FitClub\nAm Park 1\n10115 Berlin", source: "address" }]);

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe("https://photon.komoot.io/api/");
    expect(url.searchParams.get("q")).toBe("FitClub Berlin");
    expect(url.searchParams.get("lang")).toBe("de");
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)["User-Agent"]).toMatch(/^AnyLetter/);

    await searchAddresses("fitclub berlin ", "de");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not query for short input and throws on HTTP errors", async () => {
    const fetchMock = vi.fn(async () => new Response("", { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await searchAddresses("ab", "de")).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(searchAddresses("Berlin", "de")).rejects.toThrow();
  });
});
