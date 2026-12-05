import { Draft } from "../models/draft";

export interface RecipientSuggestion {
  /** Full multi-line recipient block as it goes into the recipient field. */
  text: string;
  source: "previous" | "address";
}

function normalize(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

/**
 * Distinct recipient blocks from saved drafts that contain the query (case-insensitive),
 * most recently used first.
 */
export function findPreviousRecipients(
  drafts: Draft[],
  query: string,
  options: { excludeDraftId?: string; limit?: number } = {},
): RecipientSuggestion[] {
  const { excludeDraftId, limit = 6 } = options;
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const seen = new Set<string>();
  const results: RecipientSuggestion[] = [];

  const sorted = [...drafts].sort((a, b) => b.updatedAt - a.updatedAt);
  for (const draft of sorted) {
    if (draft.id === excludeDraftId) continue;
    const text = normalize(draft.recipient ?? "");
    if (!text) continue;

    const key = text.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    if (!key.includes(needle)) continue;

    seen.add(key);
    results.push({ text, source: "previous" });
    if (results.length >= limit) break;
  }

  return results;
}
