import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { FloatLabel } from "primereact/floatlabel";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Editor } from "primereact/editor";
import { LetterData } from "../../../models/letterData";
import { AiAssistantDialog, AssistantApplyPayload } from "./AiAssistantDialog";
import { RecipientSearch } from "./RecipientSearch";

interface LetterEditorFormProps {
  data: LetterData;
  draftId?: string;
  onUpdate: (field: keyof LetterData, value: any) => void;
  onFocusField: (field: string | null) => void;
  onApplyAssistant: (payload: AssistantApplyPayload) => void;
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
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className="flex flex-column h-full w-full overflow-y-auto pr-3">
      <div className="flex align-items-center justify-content-between gap-3 mb-5">
        <h2 className="m-0 text-900">{t("title")}</h2>
        <Button
          type="button"
          label={tAssistant("open")}
          icon="pi pi-sparkles"
          outlined
          size="small"
          onClick={() => setAssistantOpen(true)}
        />
      </div>
      <AiAssistantDialog
        visible={assistantOpen}
        data={data}
        onHide={() => setAssistantOpen(false)}
        onApply={onApplyAssistant}
      />
      
      <div className="grid formgrid">
        <div className="col-12 mb-4">
          <RecipientSearch
            draftId={draftId}
            onSelect={(recipient) => onUpdate("recipient", recipient)}
          />
        </div>
        <div className="col-12 md:col-6 mb-4">
          <FloatLabel>
            <InputTextarea 
              id="recipient" 
              rows={5} 
              className="w-full" 
              value={data.recipient}
              onChange={(e) => onUpdate("recipient", e.target.value)}
              onFocus={() => onFocusField("recipient")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="recipient">{t("recipient")}</label>
          </FloatLabel>
        </div>
        <div className="col-12 md:col-6 mb-4">
          <FloatLabel>
            <InputTextarea 
              id="sender" 
              rows={5} 
              className="w-full" 
              value={data.sender}
              onChange={(e) => onUpdate("sender", e.target.value)}
              onFocus={() => onFocusField("sender")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="sender">{t("sender")}</label>
          </FloatLabel>
        </div>

        <div className="col-12 md:col-6 mb-4">
          <FloatLabel>
            <InputTextarea 
              id="notes" 
              rows={4} 
              className="w-full" 
              value={data.notes}
              onChange={(e) => onUpdate("notes", e.target.value)}
              onFocus={() => onFocusField("notes")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="notes">{t("notes")}</label>
          </FloatLabel>
        </div>
        <div className="col-12 md:col-6 mb-4">
          <FloatLabel>
            <InputTextarea 
              id="info" 
              rows={4} 
              className="w-full" 
              value={data.info}
              onChange={(e) => onUpdate("info", e.target.value)}
              onFocus={() => onFocusField("info")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="info">{t("info")}</label>
          </FloatLabel>
        </div>

        <div className="col-12 md:col-6 mb-4">
          <FloatLabel>
            <Calendar 
              id="date" 
              className="w-full" 
              dateFormat={i18n.language.startsWith("de") ? "dd.mm.yy" : "mm/dd/yy"}
              showIcon 
              value={data.date}
              onChange={(e) => onUpdate("date", e.value)}
              onFocus={() => onFocusField("date")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="date">{t("date")}</label>
          </FloatLabel>
        </div>
        
        <div className="col-12 mb-4">
          <FloatLabel>
            <InputText 
              id="subject" 
              className="w-full" 
              value={data.subject}
              onChange={(e) => onUpdate("subject", e.target.value)}
              onFocus={() => onFocusField("subject")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="subject">{t("subject")}</label>
          </FloatLabel>
        </div>

        <div className="col-12 mb-4">
            <label className="text-sm text-600 block mb-2 font-medium">{t("content")}</label>
            <Editor 
              style={{ height: '320px' }} 
              value={data.content}
              onTextChange={(e) => onUpdate("content", e.htmlValue || "")}
              onFocus={() => onFocusField("content")}
              onBlur={() => onFocusField(null)}
            />
        </div>

        <div className="col-12 mb-4">
          <FloatLabel>
            <InputTextarea 
              id="footer" 
              rows={3} 
              className="w-full" 
              value={data.footer}
              onChange={(e) => onUpdate("footer", e.target.value)}
              onFocus={() => onFocusField("footer")}
              onBlur={() => onFocusField(null)}
            />
            <label htmlFor="footer">{t("footer")}</label>
          </FloatLabel>
        </div>
      </div>
    </div>
  );
}
