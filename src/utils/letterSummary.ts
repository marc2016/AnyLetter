import { formatAppDate } from "./formatAppDate";

/**
 * Short one-line form of a recipient address: the first line (name) and the town
 * from the last line without its postcode, e.g. "FitClub GmbH · Berlin".
 */
export function summarizeRecipient(recipient: string): string {
  const lines = recipient
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return "";
  const name = lines[0];
  if (lines.length === 1) return name;
  const town = lines[lines.length - 1].replace(/^(?:[A-Z]{1,2}-)?\d{4,5}\s+/, "");
  return town && town !== name ? `${name} · ${town}` : name;
}

/** Shorten text to `max` characters at a word boundary, adding an ellipsis. */
export function truncateText(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

type Translate = (key: "dates.today" | "dates.yesterday", options?: Record<string, string>) => string;

/** "Heute, 14:20" / "Gestern" / "01.12.2026" (or the English equivalents). */
export function formatRelativeDate(
  timestamp: number,
  t: Translate,
  language?: string,
  now: Date = new Date(),
): string {
  const date = new Date(timestamp);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (timestamp >= startOfToday && timestamp < startOfToday + dayMs) {
    const time = date.toLocaleTimeString(language?.startsWith("de") ? "de-DE" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return t("dates.today", { time });
  }
  if (timestamp >= startOfToday - dayMs && timestamp < startOfToday) {
    return t("dates.yesterday");
  }
  return formatAppDate(date, { day: "2-digit", month: "2-digit", year: "numeric" }, language);
}
