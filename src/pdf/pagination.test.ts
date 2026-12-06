import { describe, expect, it } from "vitest";
import { paginateLines } from "./pagination";

const lines = (count: number, height = 10, gapEvery = 0, gap = 0) => {
  const result = [];
  let y = 0;
  for (let i = 0; i < count; i++) {
    if (gapEvery && i > 0 && i % gapEvery === 0) y += gap;
    result.push({ top: y, bottom: y + height });
    y += height;
  }
  return result;
};

describe("paginateLines", () => {
  it("keeps short content on one page", () => {
    expect(paginateLines(lines(5), 100, 200)).toEqual([{ start: 0, end: 50 }]);
  });

  it("breaks between lines and uses the larger capacity on continuation pages", () => {
    const pages = paginateLines(lines(30), 95, 200);
    expect(pages).toEqual([
      { start: 0, end: 90 },
      { start: 90, end: 290 },
      { start: 290, end: 300 },
    ]);
  });

  it("starts a new page at the next line, skipping paragraph spacing", () => {
    // Paragraphs of 3 lines with 8px spacing: lines at 0,10,20 | 38,48,58 | 76…
    const pages = paginateLines(lines(9, 10, 3, 8), 50, 100);
    expect(pages[0]).toEqual({ start: 0, end: 48 });
    expect(pages[1].start).toBe(48);
  });

  it("falls back to a single page without measured lines", () => {
    expect(paginateLines([], 120, 200)).toEqual([{ start: 0, end: 120 }]);
  });

  it("does not loop on a line taller than the page", () => {
    const pages = paginateLines([{ top: 0, bottom: 500 }, { top: 500, bottom: 510 }], 100, 100);
    expect(pages.length).toBeGreaterThanOrEqual(2);
    expect(pages[pages.length - 1].end).toBeGreaterThanOrEqual(510);
  });
});
