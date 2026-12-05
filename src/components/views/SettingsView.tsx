import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { SelectButton } from "primereact/selectbutton";
import { LanguageSelector } from "../layout/LanguageSelector";
import { getAnthropicApiKey, setAnthropicApiKey } from "../../ai/aiSettings";
import { isAddressSearchEnabled, setAddressSearchEnabled } from "../../recipients/addressSearch";
import { useTheme } from "../../theme/ThemeContext";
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
  const [apiKey, setApiKey] = useState(() => getAnthropicApiKey());
  const [addressSearch, setAddressSearch] = useState(() => isAddressSearchEnabled());

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    setAnthropicApiKey(value);
  };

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
          <div className="settings-block">
            <label htmlFor="anthropic-api-key" className="settings-row-label">
              {t("apiKeyLabel")}
            </label>
            <div className="flex align-items-center gap-2">
              <Password
                inputId="anthropic-api-key"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder={t("apiKeyPlaceholder")}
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
            <span className="settings-hint">{t("apiKeyHint")}</span>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
}
