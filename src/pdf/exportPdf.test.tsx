import { describe, it, expect } from "vitest";
import { pdf } from "@react-pdf/renderer";
import { LetterPdfDocument } from "./LetterPdfDocument";
import { parseQuillHtmlToParagraphs } from "./quillHtmlToPdf";

describe("LetterPdfDocument", () => {
  it(
    "renders to blob within reasonable time",
    async () => {
      const data = {
        sender: "Test GmbH",
        recipient: "Max Mustermann\nMusterstraße 1",
        notes: "",
        info: "",
        date: new Date("2026-05-17"),
        subject: "Angebot",
        content: "<p>Hello <strong>world</strong></p>",
        footer: "Footer line",
      };

      const blob = await pdf(
        <LetterPdfDocument
          data={data}
          displayDate="17.5.2026"
          dateLabel="Datum: "
          formatPageOf={(page, total) => `Seite ${page} von ${total}`}
          contentParagraphs={parseQuillHtmlToParagraphs(data.content)}
        />,
      ).toBlob();

      expect(blob.size).toBeGreaterThan(500);
    },
    15_000,
  );

  it(
    "continues a long body on further pages with page numbers on every page",
    async () => {
      const paragraph =
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.";
      const content = Array.from({ length: 40 }, (_, i) => `<p>${i + 1}. ${paragraph}</p>`).join("");
      const data = {
        sender: "Test GmbH",
        recipient: "Max Mustermann\nMusterstraße 1",
        notes: "",
        info: "",
        date: new Date("2026-05-17"),
        subject: "Langer Brief",
        content,
        footer: "Footer line",
      };
      const labels: string[] = [];

      const blob = await pdf(
        <LetterPdfDocument
          data={data}
          displayDate="17.5.2026"
          dateLabel="Datum: "
          formatPageOf={(page, total) => {
            const label = `Seite ${page} von ${total}`;
            labels.push(label);
            return label;
          }}
          contentParagraphs={parseQuillHtmlToParagraphs(data.content)}
        />,
      ).toBlob();

      const text = await blob.text();
      const pageCount = (text.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      expect(pageCount).toBeGreaterThanOrEqual(3);
      expect(labels).toContain(`Seite ${pageCount} von ${pageCount}`);
    },
    30_000,
  );
});
