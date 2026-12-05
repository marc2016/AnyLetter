const BLOCK_END = /<\/(p|div|li|h[1-6]|blockquote|pre)>|<br\s*\/?>/gi;

/** Strip HTML markup and return normalized plain text (browser only). */
export function htmlToPlainText(html: string): string {
  const trimmed = html.trim();
  if (!trimmed) {
    return "";
  }

  // Keep a space where one block ends, so "<p>Hallo,</p><p>wie</p>" does not read "Hallo,wie".
  const spaced = trimmed.replace(BLOCK_END, "$& ");
  const doc = new DOMParser().parseFromString(`<div>${spaced}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) {
    return "";
  }

  const text = root.textContent ?? "";
  return text.replace(/\s+/g, " ").trim();
}
