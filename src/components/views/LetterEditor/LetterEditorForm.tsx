import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Editor } from "primereact/editor";
import { LetterData } from "../../../models/letterData";
import { useDrafts } from "../../../context/DraftContext";
import { htmlToPlainText } from "../../../utils/htmlToPlainText";
import { AiAssistantDialog, AssistantApplyPayload } from "./AiAssistantDialog";
import { RecipientSearch } from "./RecipientSearch";

interface LetterEditorFormProps {
  data: LetterData;
  draftId?: string;
  onUpdate: (field: keyof LetterData, value: any) => void;
  onFocusField: (field: string | null) => void;
  onApplyAssistant: (payload: AssistantApplyPayload) => void;
}

function Field({
  id,
  label,
  className = "",
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`letter-field ${className}`}>
      <label htmlFor={id} className="letter-field-label">
        {label}
      </label>
      {children}
    </div>
  );
}

function countWords(html: string): number {
  const text = htmlToPlainText(html);
  return text ? text.split(" ").length : 0;
}

export function LetterEditorForm({
  data,
  draftId,
  onUpdate,
  onFocusField,
  onApplyAssistant,
}: LetterEditorFormProps) {
  const { t, i18n } = useTranslation("editor");
  const { t: tAssistant } = useTranslation("assistant");
  const { saveStates } = useDrafts();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const hasExtras = Boolean(data.notes.trim() || data.info.trim() || data.footer.trim());
  const [extrasOpen, setExtrasOpen] = useState(hasExtras);
  const showExtras = extrasOpen || hasExtras;
  const saveState = (draftId && saveStates[draftId]) || "saved";

  const focusProps = (field: keyof LetterData) => ({
    onFocus: () => onFocusField(field),
    onBlur: () => onFocusField(null),
  });

  const textarea = (field: "recipient" | "sender" | "notes" | "info" | "footer", rows: number) => (
    <InputTextarea
      id={field}
      rows={rows}
      autoResize={false}
      className="w-full letter-textarea"
      value={data[field]}
      onChange={(e) => onUpdate(field, e.target.value)}
      {...focusProps(field)}
    />
  );

  const toolbar = (
    <>
      <span className="ql-formats">
        <button type="button" className="ql-bold" aria-label={t("format.bold")} />
        <button type="button" className="ql-italic" aria-label={t("format.italic")} />
        <button type="button" className="ql-underline" aria-label={t("format.underline")} />
      </span>
      <span className="ql-formats">
        <button type="button" className="ql-list" value="bullet" aria-label={t("format.bulletList")} />
        <button type="button" className="ql-list" value="ordered" aria-label={t("format.orderedList")} />
      </span>
      <span className="ql-formats">
        <button type="button" className="ql-clean" aria-label={t("format.clear")} />
      </span>
    </>
  );

  return (
    <div className="letter-form">
      <div className="letter-form-header">
        <div className="flex align-items-center gap-3 min-w-0">
          <h1 className="letter-form-title">{t("title")}</h1>
          <span className={`letter-save-state is-${saveState}`} role="status">
            <i
              className={`pi ${
                saveState === "pending"
                  ? "pi-circle-fill"
                  : saveState === "error"
                    ? "pi-exclamation-triangle"
                    : "pi-check"
              }`}
              aria-hidden
            />
            {t(`saveState.${saveState}`)}
          </span>
        </div>
        <Button
          type="button"
          label={tAssistant("open")}
          icon="pi pi-sparkles"
          className="ai-assistant-button"
          onClick={() => setAssistantOpen(true)}
        />
      </div>
      <AiAssistantDialog
        visible={assistantOpen}
        data={data}
        onHide={() => setAssistantOpen(false)}
        onApply={onApplyAssistant}
      />

      <div className="letter-form-body">
        <section className="letter-section" aria-labelledby="section-addresses">
          <h2 id="section-addresses" className="letter-section-title">
            {t("sections.addresses")}
          </h2>
          <RecipientSearch draftId={draftId} onSelect={(recipient) => onUpdate("recipient", recipient)} />
          <div className="letter-field-grid">
            <Field id="recipient" label={t("recipient")}>
              {textarea("recipient", 4)}
            </Field>
            <Field id="sender" label={t("sender")}>
              {textarea("sender", 4)}
            </Field>
          </div>
        </section>

        <section className="letter-section" aria-labelledby="section-header">
          <h2 id="section-header" className="letter-section-title">
            {t("sections.header")}
          </h2>
          <div className="letter-header-row">
            <Field id="date" label={t("date")} className="letter-date-field">
              <Calendar
                inputId="date"
                className="w-full"
                dateFormat={i18n.language.startsWith("de") ? "dd.mm.yy" : "mm/dd/yy"}
                showIcon
                iconPos="right"
                icon="pi pi-calendar"
                value={data.date}
                onChange={(e) => onUpdate("date", e.value)}
                {...focusProps("date")}
              />
            </Field>
            {!showExtras && (
              <button type="button" className="letter-add-extras" onClick={() => setExtrasOpen(true)}>
                <i className="pi pi-plus" aria-hidden />
                {t("addExtras")}
              </button>
            )}
          </div>
          {showExtras && (
            <div className="letter-field-grid">
              <Field id="notes" label={t("notes")}>
                {textarea("notes", 3)}
              </Field>
              <Field id="info" label={t("info")}>
                {textarea("info", 3)}
              </Field>
              <Field id="footer" label={t("footer")} className="letter-field-wide">
                {textarea("footer", 2)}
              </Field>
            </div>
          )}
        </section>

        <section className="letter-section" aria-labelledby="section-content">
          <h2 id="section-content" className="letter-section-title">
            {t("sections.content")}
          </h2>
          <Field id="subject" label={t("subject")}>
            <InputText
              id="subject"
              className="w-full letter-subject"
              value={data.subject}
              onChange={(e) => onUpdate("subject", e.target.value)}
              {...focusProps("subject")}
            />
          </Field>
          <div className="letter-field">
            <span className="letter-field-label" id="content-label">
              {t("content")}
            </span>
            <Editor
              className="letter-body-editor"
              headerTemplate={toolbar}
              style={{ minHeight: "280px" }}
              value={data.content}
              onTextChange={(e) => onUpdate("content", e.htmlValue || "")}
              onFocus={() => onFocusField("content")}
              onBlur={() => onFocusField(null)}
              aria-labelledby="content-label"
            />
            <span className="letter-word-count">{t("wordCount", { count: countWords(data.content) })}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
