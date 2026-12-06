import { ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { SelectButton } from "primereact/selectbutton";
import { Dropdown } from "primereact/dropdown";
import { LanguageSelector } from "../layout/LanguageSelector";
import {
  AI_PROVIDER_NAMES,
  AI_PROVIDERS,
  AiProvider,
  DEFAULT_MODELS,
  getAiProvider,
  getApiKey,
  getModel,
  setAiProvider,
  setApiKey as storeApiKey,
  setModel as storeModel,
} from "../../ai/aiSettings";
import { listModels } from "../../ai/providers";
import { isAddressSearchEnabled, setAddressSearchEnabled } from "../../recipients/addressSearch";
import { useTheme } from "../../theme/ThemeContext";
import {
  DESK_BACKGROUNDS,
  DESK_TEXTURES,
  DeskBackground,
  getDeskBackground,
  setDeskBackground,
} from "../../theme/deskBackground";
import type { ThemePreference } from "../../theme/theme";

function SettingsCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="settings-card" aria-label={title}>
      <h2 className="settings-card-title">{title}</h2>
      {children}
    </section>
  );
}

function SettingsRow({
  label,
  labelFor,
  hint,
  children,
}: {
  label: string;
  labelFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-row">
      <div className="settings-row-text">
        {labelFor ? (
          <label htmlFor={labelFor} className="settings-row-label">
            {label}
          </label>
        ) : (
          <span className="settings-row-label">{label}</span>
        )}
        {hint && <span className="settings-hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const THEME_ICONS: Record<ThemePreference, string> = {
  light: "pi-sun",
  dark: "pi-moon",
  system: "pi-desktop",
};

export function SettingsView() {
  const { t } = useTranslation("settings");
  const { preference, setPreference } = useTheme();
  const [provider, setProvider] = useState<AiProvider>(() => getAiProvider());
  const [apiKey, setApiKey] = useState(() => getApiKey(getAiProvider()));
  const [model, setModel] = useState(() => getModel(getAiProvider()));
  const [models, setModels] = useState<string[]>([]);
  const [modelsState, setModelsState] = useState<"idle" | "loading" | "loaded" | "error">("idle");
  const modelsAbort = useRef<AbortController | null>(null);
  const [addressSearch, setAddressSearch] = useState(() => isAddressSearchEnabled());
  const [desk, setDesk] = useState<DeskBackground>(() => getDeskBackground());

  const handleDeskChange = (value: DeskBackground) => {
    setDesk(value);
    setDeskBackground(value);
  };

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    storeApiKey(provider, value);
    setModels([]);
    setModelsState("idle");
  };

  const handleProviderChange = (next: AiProvider) => {
    modelsAbort.current?.abort();
    setProvider(next);
    setAiProvider(next);
    setApiKey(getApiKey(next));
    setModel(getModel(next));
    setModels([]);
    setModelsState("idle");
  };

  const handleModelChange = (value: string) => {
    setModel(value);
    storeModel(provider, value);
  };

  const loadModels = async () => {
    modelsAbort.current?.abort();
    const controller = new AbortController();
    modelsAbort.current = controller;
    setModelsState("loading");
    try {
      const ids = await listModels(provider, apiKey.trim(), controller.signal);
      if (controller.signal.aborted) return;
      setModels(ids);
      setModelsState("loaded");
    } catch (error) {
      if (controller.signal.aborted) return;
      console.warn("Loading models failed", error);
      setModelsState("error");
    }
  };

  useEffect(() => () => modelsAbort.current?.abort(), []);

  const providerOptions = AI_PROVIDERS.map((value) => ({ value, label: AI_PROVIDER_NAMES[value] }));
  const modelOptions = [...new Set([model, DEFAULT_MODELS[provider], ...models].filter(Boolean))];

  const themeOptions = (["light", "dark", "system"] as const).map((value) => ({
    value,
    label: t(`theme.${value}`),
    icon: THEME_ICONS[value],
  }));

  return (
    <div className="settings-page">
      <div className="settings-panel">
        <h1 className="settings-title">{t("title")}</h1>

        <SettingsCard title={t("generalSection")}>
          <SettingsRow label={t("languageLabel")} hint={t("languageHint")}>
            <LanguageSelector className="app-language-selector--settings" />
          </SettingsRow>
          <SettingsRow label={t("themeLabel")} hint={t("themeHint")}>
            <SelectButton
              value={preference}
              options={themeOptions}
              optionLabel="label"
              optionValue="value"
              allowEmpty={false}
              aria-label={t("themeLabel")}
              className="settings-theme-select"
              itemTemplate={(option: (typeof themeOptions)[number]) => (
                <span className="flex align-items-center gap-2">
                  <i className={`pi ${option.icon}`} aria-hidden />
                  {option.label}
                </span>
              )}
              onChange={(e) => e.value && setPreference(e.value)}
            />
          </SettingsRow>
          <div className="settings-block">
            <span className="settings-row-label" id="desk-background-label">
              {t("deskLabel")}
            </span>
            <span className="settings-hint">{t("deskHint")}</span>
            <div className="desk-picker" role="radiogroup" aria-labelledby="desk-background-label">
              {DESK_BACKGROUNDS.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={desk === value}
                  className={`desk-option${desk === value ? " desk-option--active" : ""}`}
                  onClick={() => handleDeskChange(value)}
                >
                  <span
                    className={`desk-swatch${value === "neutral" ? " desk-swatch--neutral" : ""}`}
                    style={
                      value === "neutral"
                        ? undefined
                        : { backgroundImage: `url(${DESK_TEXTURES[value].swatch})` }
                    }
                    aria-hidden
                  >
                    {desk === value && <i className="pi pi-check" />}
                  </span>
                  <span className="desk-option-label">{t(`desk.${value}`)}</span>
                </button>
              ))}
            </div>
          </div>
        </SettingsCard>

        <SettingsCard title={t("addressSection")}>
          <SettingsRow label={t("addressSearchLabel")} labelFor="address-search" hint={t("addressSearchHint")}>
            <InputSwitch
              inputId="address-search"
              checked={addressSearch}
              onChange={(e) => {
                const enabled = Boolean(e.value);
                setAddressSearch(enabled);
                setAddressSearchEnabled(enabled);
              }}
            />
          </SettingsRow>
        </SettingsCard>

        <SettingsCard title={t("aiSection")}>
          <SettingsRow label={t("providerLabel")} labelFor="ai-provider" hint={t("providerHint")}>
            <Dropdown
              inputId="ai-provider"
              value={provider}
              options={providerOptions}
              onChange={(e) => handleProviderChange(e.value as AiProvider)}
              className="settings-provider"
            />
          </SettingsRow>
          <div className="settings-block">
            <label htmlFor="ai-api-key" className="settings-row-label">
              {t("apiKeyLabel", { provider: AI_PROVIDER_NAMES[provider] })}
            </label>
            <div className="flex align-items-center gap-2">
              <Password
                key={provider}
                inputId="ai-api-key"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder={t(`apiKeyPlaceholder.${provider}`)}
                feedback={false}
                toggleMask
                autoComplete="off"
                className="settings-api-key"
                inputClassName="w-full"
              />
              {apiKey.trim() && (
                <Button
                  type="button"
                  label={t("apiKeyRemove")}
                  icon="pi pi-trash"
                  severity="secondary"
                  outlined
                  onClick={() => handleApiKeyChange("")}
                />
              )}
            </div>
            {apiKey.trim() && (
              <span className="settings-saved">
                <i className="pi pi-check" aria-hidden /> {t("apiKeySaved")}
              </span>
            )}
            <span className="settings-hint">{t(`apiKeyHint.${provider}`)}</span>
          </div>
          <div className="settings-block">
            <label htmlFor="ai-model" className="settings-row-label">
              {t("modelLabel")}
            </label>
            <div className="flex align-items-center gap-2">
              <Dropdown
                inputId="ai-model"
                value={model}
                options={modelOptions}
                onChange={(e) => handleModelChange(String(e.value ?? ""))}
                editable
                placeholder={DEFAULT_MODELS[provider]}
                className="settings-model"
              />
              <Button
                type="button"
                label={t("modelLoad")}
                icon="pi pi-refresh"
                severity="secondary"
                outlined
                disabled={!apiKey.trim()}
                loading={modelsState === "loading"}
                onClick={() => void loadModels()}
              />
            </div>
            {modelsState === "loaded" && (
              <span className="settings-saved">
                <i className="pi pi-check" aria-hidden /> {t("modelsLoaded", { count: models.length })}
              </span>
            )}
            {modelsState === "error" && (
              <span className="settings-error">
                <i className="pi pi-exclamation-circle" aria-hidden /> {t("modelsError")}
              </span>
            )}
            <span className="settings-hint">{t("modelHint", { model: DEFAULT_MODELS[provider] })}</span>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
}
