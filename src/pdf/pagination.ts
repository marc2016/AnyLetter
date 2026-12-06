/** A rendered line of the letter body, in px from the top of the body. */
export interface LineBox {
  top: number;
  bottom: number;
}

/** The part of the body shown on one page: from `start` (inclusive) to `end` (exclusive), in px. */
export interface PageSlice {
  start: number;
  end: number;
}

/**
 * Split the body into pages without cutting a line in half. The first page has
 * `firstCapacity` px for the body, continuation pages `nextCapacity`. A page starts at
 * the top of its first line, so paragraph spacing is not carried over to a new page.
 */
export function paginateLines(
  lines: LineBox[],
  firstCapacity: number,
  nextCapacity: number,
): PageSlice[] {
  const sorted = [...lines]
    .filter((line) => line.bottom > line.top)
    .sort((a, b) => a.top - b.top || a.bottom - b.bottom);
  if (sorted.length === 0 || firstCapacity <= 0 || nextCapacity <= 0) {
    return [{ start: 0, end: Math.max(firstCapacity, 0) }];
  }

  const pages: PageSlice[] = [];
  let start = 0;
  let index = 0;
  // Small tolerance for sub-pixel rounding of line boxes.
  const epsilon = 0.5;

  while (index < sorted.length) {
    const capacity = pages.length === 0 ? firstCapacity : nextCapacity;
    const limit = start + capacity + epsilon;
    let end = start;
    let next = index;
    while (next < sorted.length && sorted[next].bottom <= limit) {
      end = Math.max(end, sorted[next].bottom);
      next++;
    }
    if (next === index) {
      // A single line taller than the page: show what fits and move on.
      end = start + capacity;
      while (next < sorted.length && sorted[next].top < end) next++;
      if (next === index) next++;
    }
    pages.push({ start, end });
    index = next;
    if (index < sorted.length) {
      start = Math.max(sorted[index].top, end);
    }
  }
  return pages;
}
