import { describe, expect, it } from "vitest";
import { formatRelativeDate, summarizeRecipient, truncateText } from "./letterSummary";

const t = (key: string, options?: Record<string, string>) =>
  key === "dates.today" ? `Heute, ${options?.time}` : "Gestern";

describe("summarizeRecipient", () => {
  it("combines the name with the town without postcode", () => {
    expect(summarizeRecipient("FitClub GmbH\nAm Park 1\n10115 Berlin")).toBe("FitClub GmbH · Berlin");
  });

  it("handles single lines, blank lines and empty input", () => {
    expect(summarizeRecipient("Nordlicht AG")).toBe("Nordlicht AG");
    expect(summarizeRecipient("\n  Max Muster \n\n D-80331 München \n")).toBe("Max Muster · München");
    expect(summarizeRecipient("")).toBe("");
  });
});

describe("truncateText", () => {
  it("cuts at a word boundary", () => {
    expect(truncateText("eins zwei drei vier", 12)).toBe("eins zwei…");
    expect(truncateText("kurz", 12)).toBe("kurz");
  });
});

describe("formatRelativeDate", () => {
  const now = new Date(2026, 11, 5, 18, 0);

  it("labels today and yesterday", () => {
    expect(formatRelativeDate(new Date(2026, 11, 5, 14, 20).getTime(), t, "de", now)).toBe("Heute, 14:20");
    expect(formatRelativeDate(new Date(2026, 11, 4, 9, 0).getTime(), t, "de", now)).toBe("Gestern");
  });

  it("uses the full date for older entries", () => {
    expect(formatRelativeDate(new Date(2026, 11, 1).getTime(), t, "de", now)).toBe("01.12.2026");
  });
});
