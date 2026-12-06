import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { LetterData } from "../../../models/letterData";
import { formatAppDate } from "../../../utils/formatAppDate";
import { exportLetterPdf } from "../../../utils/exportLetterPdf";
import { deskBackgroundStyle, getDeskBackground } from "../../../theme/deskBackground";
import {
  DIN_LAYOUT,
  FOLD_MARKS_MM,
  layoutFontSizeToCqw,
  layoutToPreviewPercent,
  mmToTopPercent,
  PAGE_MM,
} from "../../../pdf/dinLayout";
import { LineBox, PageSlice, paginateLines } from "../../../pdf/pagination";

const PREVIEW_PADDING_PX = 24;
const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const MM_TO_PX = 96 / 25.4;
const FIRST_PAGE_BODY_PX = DIN_LAYOUT.content.height * MM_TO_PX;
const NEXT_PAGE_BODY_PX = DIN_LAYOUT.continuationContent.height * MM_TO_PX;
const BODY_STYLE = { fontSize: "1.6cqw", lineHeight: "1.6" } as const;

/** Line boxes of the rendered body, in px relative to its top. */
function measureLines(element: HTMLElement): LineBox[] {
  const range = document.createRange();
  if (typeof range.getClientRects !== "function") return [];
  const base = element.getBoundingClientRect();
  const lines: LineBox[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.height > 0) {
        lines.push({ top: rect.top - base.top, bottom: rect.bottom - base.top });
      }
    }
  }
  return lines;
}

function sameSlices(a: PageSlice[], b: PageSlice[]): boolean {
  return (
    a.length === b.length &&
    a.every((slice, i) => Math.abs(slice.start - b[i].start) < 0.5 && Math.abs(slice.end - b[i].end) < 0.5)
  );
}

/**
 * Split the body into pages the way the PDF does: measure the rendered lines in a
 * hidden, unscaled copy and break between lines.
 */
function useBodyPages(measureRef: RefObject<HTMLDivElement | null>, contentKey: string) {
  const [pages, setPages] = useState<PageSlice[]>([{ start: 0, end: FIRST_PAGE_BODY_PX }]);

  useLayoutEffect(() => {
    const element = measureRef.current;
    if (!element) return;
    let active = true;
    const update = () => {
      if (!active) return;
      const next = paginateLines(measureLines(element), FIRST_PAGE_BODY_PX, NEXT_PAGE_BODY_PX);
      setPages((previous) => (sameSlices(previous, next) ? previous : next));
    };
    update();
    // Re-measure once web fonts are ready and whenever the text reflows.
    void document.fonts?.ready.then(update);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [measureRef, contentKey]);

  return pages;
}

function useFitToContainerScale(
  containerRef: RefObject<HTMLDivElement | null>,
  measureRef: RefObject<HTMLDivElement | null>,
) {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) {
      return;
    }

    const updateScale = () => {
      const pageWidth = measure.offsetWidth;
      const pageHeight = measure.offsetHeight;
      if (pageWidth === 0 || pageHeight === 0) {
        return;
      }

      const availableWidth = container.clientWidth - PREVIEW_PADDING_PX * 2;
      const availableHeight = container.clientHeight - PREVIEW_PADDING_PX * 2;
      const fitScale = Math.min(
        availableWidth / pageWidth,
        availableHeight / pageHeight,
      );
      setScale(fitScale > 0 ? fitScale : 1);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [containerRef, measureRef]);

  return scale;
}

interface LetterPreviewProps {
  data: LetterData;
  focusedField: string | null;
}

function previewHighlight(field: string, focusedField: string | null): string {
  return focusedField === field ? "active-highlight" : "";
}

export function LetterPreview({ data, focusedField }: LetterPreviewProps) {
  const { t, i18n } = useTranslation("preview");
  const [isExporting, setIsExporting] = useState(false);
  const toastRef = useRef<Toast>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageMeasureRef = useRef<HTMLDivElement>(null);
  const fitScale = useFitToContainerScale(containerRef, pageMeasureRef);
  // null = fit the page into the panel; otherwise a fixed zoom (1 = real size).
  const [zoom, setZoom] = useState<number | null>(null);
  // Read once per editor visit; the setting is changed on the settings page.
  const [desk] = useState(() => getDeskBackground());
  const pageScale = zoom ?? fitScale;
  const zoomPercent = Math.round(pageScale * 100);
  const zoomBy = (direction: 1 | -1) => {
    const next =
      direction > 0
        ? ZOOM_STEPS.find((step) => step > pageScale + 0.01)
        : [...ZOOM_STEPS].reverse().find((step) => step < pageScale - 0.01);
    if (next !== undefined) setZoom(next);
  };
  const displayDate = data.date ? formatAppDate(data.date) : formatAppDate(new Date());

  const handleExport = useCallback(async () => {
    if (isExporting) {
      return;
    }

    setIsExporting(true);
    try {
      await exportLetterPdf(data, i18n.language);
    } catch (error) {
      console.error("PDF export failed", error);
      toastRef.current?.show({
        severity: "error",
        summary: t("exportPdfErrorSummary"),
        detail: t("exportPdfErrorDetail"),
        life: 5000,
      });
    } finally {
      setIsExporting(false);
    }
  }, [data, i18n.language, isExporting, t]);

  const senderDisplay = data.sender
    ? data.sender.replace(/\n/g, " • ")
    : t("senderPlaceholder");

  const bodyMeasureRef = useRef<HTMLDivElement>(null);
  const bodyContent: ReactNode = data.content ? (
    <div dangerouslySetInnerHTML={{ __html: data.content }} />
  ) : (
    <div>
      <p>{t("sampleGreeting")}</p>
      <p>{t("sampleBody")}</p>
      <p>{t("sampleClosing")}</p>
      <p>{t("sampleSignature")}</p>
    </div>
  );
  const pages = useBodyPages(bodyMeasureRef, `${i18n.language}:${data.content}`);

  // Letterhead, address field and subject: first page only (DIN 5008).
  const firstPageFields = (
    <>
          <div
            className="absolute left-0"
            style={{
              top: mmToTopPercent(FOLD_MARKS_MM.foldMark1),
              width: "15px",
              height: "1px",
              backgroundColor: "#a0aec0",
            }}
            title={t("foldMark1")}
          />
          <div
            className="absolute left-0"
            style={{
              top: mmToTopPercent(FOLD_MARKS_MM.punchMark),
              width: "10px",
              height: "1px",
              backgroundColor: "#a0aec0",
            }}
            title={t("punchMark")}
          />
          <div
            className="absolute left-0"
            style={{
              top: mmToTopPercent(FOLD_MARKS_MM.foldMark2),
              width: "15px",
              height: "1px",
              backgroundColor: "#a0aec0",
            }}
            title={t("foldMark2")}
          />

          <div
            className={`absolute preview-field ${previewHighlight("sender", focusedField)}`}
            style={{
              top: "10.1%",
              left: "9.5%",
              width: "40%",
              fontSize: "1.1cqw",
              borderBottom: "0.5px solid #dcdde1",
              paddingBottom: "2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {senderDisplay}
          </div>

          <div
            className={`absolute preview-field ${previewHighlight("notes", focusedField)}`}
            style={{
              top: "13.2%",
              left: "9.5%",
              width: "40%",
              fontSize: "1.3cqw",
              fontStyle: "italic",
            }}
          >
            {data.notes || t("notesPlaceholder")}
          </div>

          <div
            className={`absolute preview-field ${previewHighlight("recipient", focusedField)}`}
            style={{
              top: "17.2%",
              left: "9.5%",
              width: "40%",
              fontSize: "1.5cqw",
              lineHeight: "1.4",
              whiteSpace: "pre-line",
            }}
          >
            {data.recipient || t("recipientPlaceholder")}
          </div>

          <div
            className={`absolute preview-field ${previewHighlight("date", focusedField)}`}
            style={{
              ...layoutToPreviewPercent(DIN_LAYOUT.date),
              fontSize: layoutFontSizeToCqw(DIN_LAYOUT.date.fontSize),
            }}
          >
            {t("dateLabel")}
            {displayDate}
          </div>

          <div
            className={`absolute preview-field ${previewHighlight("info", focusedField)}`}
            style={{
              ...layoutToPreviewPercent(DIN_LAYOUT.info),
              fontSize: layoutFontSizeToCqw(DIN_LAYOUT.info.fontSize),
              lineHeight: "1.4",
              whiteSpace: "pre-line",
            }}
          >
            {data.info || t("infoPlaceholder")}
          </div>

          <div
            className={`absolute preview-field font-bold ${previewHighlight("subject", focusedField)}`}
            style={{
              top: "35.0%",
              left: "12.0%",
              width: "76.0%",
              fontSize: "2.0cqw",
            }}
          >
            {data.subject || t("subjectPlaceholder")}
          </div>
    </>
  );

  const renderFooter = () => (
    <div
            className={`absolute preview-field text-center ${previewHighlight("footer", focusedField)}`}
            style={{
              ...layoutToPreviewPercent(DIN_LAYOUT.footer),
              fontSize: layoutFontSizeToCqw(DIN_LAYOUT.footer.fontSize),
              borderTop: "0.5px solid #dcdde1",
              paddingTop: "6px",
              whiteSpace: "pre-line",
            }}
          >
            {data.footer || t("footerPlaceholder")}
          </div>
  );

  return (
    <div className="letter-preview">
      <Toast ref={toastRef} />
      <div className="letter-preview-toolbar">
        <span className="letter-preview-info">
          {t("pageInfo")}
          {pages.length > 1 && ` · ${t("pageCount", { count: pages.length })}`}
        </span>
        <div className="flex align-items-center gap-2">
          <div className="letter-zoom" role="group" aria-label={t("zoom")}>
            <button
              type="button"
              aria-label={t("zoomOut")}
              title={t("zoomOut")}
              disabled={pageScale <= ZOOM_STEPS[0] + 0.01}
              onClick={() => zoomBy(-1)}
            >
              <i className="pi pi-minus" aria-hidden />
            </button>
            <button
              type="button"
              className="letter-zoom-value"
              title={t("zoomFit")}
              aria-label={`${t("zoomFit")} (${zoomPercent} %)`}
              aria-pressed={zoom === null}
              onClick={() => setZoom(null)}
            >
              {zoomPercent} %
            </button>
            <button
              type="button"
              aria-label={t("zoomIn")}
              title={t("zoomIn")}
              disabled={pageScale >= ZOOM_STEPS[ZOOM_STEPS.length - 1] - 0.01}
              onClick={() => zoomBy(1)}
            >
              <i className="pi pi-plus" aria-hidden />
            </button>
          </div>
          <Button
            type="button"
            icon="pi pi-download"
            label={t("exportPdf")}
            size="small"
            loading={isExporting}
            disabled={isExporting}
            onClick={() => void handleExport()}
          />
        </div>
      </div>
      <div
        ref={containerRef}
        className={`letter-preview-canvas letter-preview-canvas--${desk}`}
        style={deskBackgroundStyle(desk)}
      >
        <div
          ref={pageMeasureRef}
          aria-hidden
          className="absolute pointer-events-none"
          style={{
            width: `${PAGE_MM.width}mm`,
            height: `${PAGE_MM.height}mm`,
            visibility: "hidden",
          }}
        />
        <style>{`
        .preview-field {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          outline: 1px dashed transparent;
          outline-offset: 4px;
          border-radius: 3px;
        }
        .preview-field.active-highlight {
          outline: 1.5px solid rgba(14, 117, 128, 0.45);
          outline-offset: 4px;
          background-color: rgba(14, 117, 128, 0.08);
        }
        .preview-rich-content ul, .preview-rich-content ol {
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        .preview-rich-content p {
          margin: 0 0 0.5rem 0;
        }
        .preview-rich-content,
        .preview-rich-content * {
          color: #000000;
        }
      `}</style>

        {/* Unscaled copy of the body at real page width, used to find page breaks. */}
        <div aria-hidden className="letter-preview-measure" style={{ width: `${PAGE_MM.width}mm` }}>
          <div ref={bodyMeasureRef} className="preview-rich-content" style={{ width: "76%", ...BODY_STYLE }}>
            {bodyContent}
          </div>
        </div>

        <div className="letter-preview-pages">
          {pages.map((slice, index) => (
            <div
              key={index}
              style={{
                width: `calc(${PAGE_MM.width}mm * ${pageScale})`,
                height: `calc(${PAGE_MM.height}mm * ${pageScale})`,
                flexShrink: 0,
              }}
            >
              <div
                className="letter-preview-page relative overflow-hidden select-none"
                aria-label={t("pageOf", { page: index + 1, total: pages.length })}
                style={{
                  width: `${PAGE_MM.width}mm`,
                  height: `${PAGE_MM.height}mm`,
                  transform: `scale(${pageScale})`,
                  transformOrigin: "top left",
                  containerType: "inline-size",
                  color: "#000000",
                }}
              >
                {index === 0 && firstPageFields}

                <div
                  className={`absolute preview-field preview-rich-content ${previewHighlight("content", focusedField)}`}
                  style={{
                    top: index === 0 ? "42.0%" : mmToTopPercent(DIN_LAYOUT.continuationContent.top),
                    left: "12.0%",
                    width: "76.0%",
                    height: `${slice.end - slice.start}px`,
                    ...BODY_STYLE,
                    overflow: "hidden",
                  }}
                >
                  <div style={{ transform: `translateY(${-slice.start}px)` }}>{bodyContent}</div>
                </div>

                <div
                  className="absolute preview-field"
                  style={{
                    ...layoutToPreviewPercent(DIN_LAYOUT.pageNumber),
                    fontSize: layoutFontSizeToCqw(DIN_LAYOUT.pageNumber.fontSize),
                    textAlign: "right",
                  }}
                >
                  {t("pageOf", { page: index + 1, total: pages.length })}
                </div>

                {(index === 0 || data.footer) && renderFooter()}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
