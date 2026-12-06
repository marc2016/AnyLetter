import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { SelectButton } from "primereact/selectbutton";
import { InputTextarea } from "primereact/inputtextarea";
import { Message } from "primereact/message";
import { ProgressSpinner } from "primereact/progressspinner";
import { LetterData } from "../../../models/letterData";
import { AI_PROVIDER_SHORT_NAMES, AiConfig, getAiConfig } from "../../../ai/aiSettings";
import {
  AssistantAction,
  AssistantError,
  AssistantErrorCode,
  AssistantRequest,
  AssistantResult,
  LetterLanguage,
  RewriteStyle,
  paragraphsToQuillHtml,
  runAssistant,
} from "../../../ai/letterAssistant";
import { isEmptyQuillHtml } from "../../../pdf/quillHtmlToPdf";

export interface AssistantApplyPayload {
  subject?: string;
  content: string;
}

interface AiAssistantDialogProps {
  visible: boolean;
  data: LetterData;
  onHide: () => void;
  onApply: (payload: AssistantApplyPayload) => void;
}

const ACTIONS: AssistantAction[] = ["draft", "rewrite", "proofread", "translate"];
const STYLES: RewriteStyle[] = ["formal", "shorter", "friendlier"];
const LANGUAGES: LetterLanguage[] = ["de", "en"];

export function AiAssistantDialog({ visible, data, onHide, onApply }: AiAssistantDialogProps) {
  const { t, i18n } = useTranslation("assistant");
  const navigate = useNavigate();
  const uiLanguage: LetterLanguage = i18n.language.startsWith("de") ? "de" : "en";

  const [config, setConfig] = useState<AiConfig>(() => getAiConfig());
  const apiKey = config.apiKey;
  const providerName = AI_PROVIDER_SHORT_NAMES[config.provider];
  const [action, setAction] = useState<AssistantAction>("draft");
  const [notes, setNotes] = useState("");
  const [draftLanguage, setDraftLanguage] = useState<LetterLanguage>(uiLanguage);
  const [style, setStyle] = useState<RewriteStyle>("formal");
  const [targetLanguage, setTargetLanguage] = useState<LetterLanguage>(
    uiLanguage === "de" ? "en" : "de",
  );
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<AssistantErrorCode | null>(null);
  const [result, setResult] = useState<AssistantResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const hasContent = !isEmptyQuillHtml(data.content);

  useEffect(() => {
    if (!visible) return;
    setConfig(getAiConfig());
    setResult(null);
    setErrorCode(null);
    setAction(hasContent ? "rewrite" : "draft");
    // Only reset when the dialog opens, not on every keystroke in the letter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const needsContent = action !== "draft";
  const canGenerate =
    !loading && (action === "draft" ? notes.trim().length > 0 : hasContent);

  const buildRequest = (): AssistantRequest => {
    switch (action) {
      case "draft":
        return { action, notes, language: draftLanguage };
      case "rewrite":
        return { action, style };
      case "proofread":
        return { action };
      case "translate":
        return { action, targetLanguage };
    }
  };

  const handleGenerate = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setErrorCode(null);
    setResult(null);
    try {
      setResult(await runAssistant(config, data, buildRequest(), controller.signal));
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error("AI assistant failed", error);
      setErrorCode(error instanceof AssistantError ? error.code : "unknown");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const handleHide = () => {
    handleCancel();
    onHide();
  };

  const handleApply = () => {
    if (!result) return;
    onApply({ subject: result.subject, content: paragraphsToQuillHtml(result.paragraphs) });
    onHide();
  };

  const optionsFor = <T extends string>(values: T[], prefix: string) =>
    values.map((value) => ({ value, label: t(`${prefix}.${value}` as never) as string }));

  const renderMissingKey = () => (
    <div className="flex flex-column gap-3">
      <Message severity="info" text={t("missingKeyTitle")} className="w-full justify-content-start" />
      <p className="m-0 line-height-3">{t("missingKeyText", { provider: providerName })}</p>
      <div>
        <Button
          label={t("openSettings")}
          icon="pi pi-cog"
          onClick={() => {
            handleHide();
            navigate("/settings");
          }}
        />
      </div>
    </div>
  );

  const renderForm = () => (
    <div className="flex flex-column gap-3">
      <SelectButton
        value={action}
        onChange={(e) => e.value && setAction(e.value)}
        options={optionsFor(ACTIONS, "actions")}
        allowEmpty={false}
        disabled={loading}
        aria-label={t("title")}
      />

      {action === "draft" && (
        <>
          <label htmlFor="ai-notes" className="text-sm font-medium text-700">
            {t("draftNotesLabel")}
          </label>
          <InputTextarea
            id="ai-notes"
            rows={5}
            className="w-full"
            value={notes}
            placeholder={t("draftNotesPlaceholder")}
            onChange={(e) => setNotes(e.target.value)}
            disabled={loading}
            autoFocus
          />
          <span className="text-sm font-medium text-700">{t("languageLabel")}</span>
          <SelectButton
            value={draftLanguage}
            onChange={(e) => e.value && setDraftLanguage(e.value)}
            options={optionsFor(LANGUAGES, "languages")}
            allowEmpty={false}
            disabled={loading}
          />
          <small className="text-600">{t("draftHint")}</small>
        </>
      )}

      {action === "rewrite" && (
        <>
          <span className="text-sm font-medium text-700">{t("styleLabel")}</span>
          <SelectButton
            value={style}
            onChange={(e) => e.value && setStyle(e.value)}
            options={optionsFor(STYLES, "styles")}
            allowEmpty={false}
            disabled={loading}
          />
          <small className="text-600">{t("rewriteHint")}</small>
        </>
      )}

      {action === "proofread" && <small className="text-600">{t("proofreadHint")}</small>}

      {action === "translate" && (
        <>
          <span className="text-sm font-medium text-700">{t("languageLabel")}</span>
          <SelectButton
            value={targetLanguage}
            onChange={(e) => e.value && setTargetLanguage(e.value)}
            options={optionsFor(LANGUAGES, "languages")}
            allowEmpty={false}
            disabled={loading}
          />
          <small className="text-600">{t("translateHint")}</small>
        </>
      )}

      {needsContent && !hasContent && (
        <Message severity="warn" text={t("emptyContent")} className="w-full justify-content-start" />
      )}
      {needsContent && hasContent && <small className="text-600">{t("formattingNote")}</small>}

      {errorCode && (
        <Message
          severity="error"
          text={t(`errors.${errorCode}`, { provider: providerName, model: config.model })}
          className="w-full justify-content-start"
        />
      )}

      {loading && (
        <div className="flex align-items-center gap-3 text-700">
          <ProgressSpinner style={{ width: "1.75rem", height: "1.75rem" }} strokeWidth="5" />
          <span>{t("generating", { provider: providerName })}</span>
        </div>
      )}

      <small className="text-500">{t("privacyNote", { provider: providerName, model: config.model })}</small>
    </div>
  );

  const renderResult = (res: AssistantResult) => (
    <div className="flex flex-column gap-3">
      {res.subject !== undefined && (
        <div>
          <div className="text-sm font-medium text-700 mb-1">{t("resultSubject")}</div>
          <div className="ai-assistant-result-box font-semibold">{res.subject}</div>
        </div>
      )}
      <div>
        <div className="text-sm font-medium text-700 mb-1">{t("resultBody")}</div>
        <div className="ai-assistant-result-box ai-assistant-result-body">
          {res.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
      {res.changes !== undefined && (
        <div>
          <div className="text-sm font-medium text-700 mb-1">{t("resultChanges")}</div>
          {res.changes.length === 0 ? (
            <small className="text-600">{t("noChanges")}</small>
          ) : (
            <ul className="m-0 pl-4 line-height-3">
              {res.changes.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );

  const footer = !apiKey ? null : result ? (
    <div className="flex justify-content-end gap-2">
      <Button label={t("back")} icon="pi pi-arrow-left" text onClick={() => setResult(null)} />
      <Button label={t("discard")} icon="pi pi-times" severity="secondary" outlined onClick={handleHide} />
      <Button label={t("apply")} icon="pi pi-check" onClick={handleApply} />
    </div>
  ) : (
    <div className="flex justify-content-end gap-2">
      {loading && <Button label={t("cancel")} icon="pi pi-stop" text onClick={handleCancel} />}
      <Button
        label={t("generate")}
        icon="pi pi-sparkles"
        onClick={() => void handleGenerate()}
        disabled={!canGenerate}
        loading={loading}
      />
    </div>
  );

  return (
    <Dialog
      header={t("title")}
      visible={visible}
      onHide={handleHide}
      footer={footer}
      style={{ width: "40rem" }}
      breakpoints={{ "768px": "95vw" }}
      dismissableMask={!loading}
      draggable={false}
    >
      {!apiKey ? renderMissingKey() : result ? renderResult(result) : renderForm()}
    </Dialog>
  );
}
