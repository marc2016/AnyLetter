import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { LanguageSelector } from "../layout/LanguageSelector";
import { getAnthropicApiKey, setAnthropicApiKey } from "../../ai/aiSettings";
import { isAddressSearchEnabled, setAddressSearchEnabled } from "../../recipients/addressSearch";

export function SettingsView() {
  const { t } = useTranslation("settings");
  const [apiKey, setApiKey] = useState(() => getAnthropicApiKey());
  const [addressSearch, setAddressSearch] = useState(() => isAddressSearchEnabled());

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    setAnthropicApiKey(value);
  };

  return (
    <div className="app-settings-page">
      <div className="app-settings-panel">
        <h1 className="app-settings-title">{t("title")}</h1>
        <div className="app-settings-field">
          <span className="app-settings-label">{t("languageLabel")}</span>
          <LanguageSelector className="app-language-selector--settings" />
        </div>

        <div className="app-settings-field mt-5">
          <div className="flex align-items-center gap-3">
            <InputSwitch
              inputId="address-search"
              checked={addressSearch}
              onChange={(e) => {
                const enabled = Boolean(e.value);
                setAddressSearch(enabled);
                setAddressSearchEnabled(enabled);
              }}
            />
            <label htmlFor="address-search" className="app-settings-label">
              {t("addressSearchLabel")}
            </label>
          </div>
          <small className="app-settings-hint">{t("addressSearchHint")}</small>
        </div>

        <h2 className="app-settings-section-title">{t("aiSection")}</h2>
        <div className="app-settings-field">
          <label htmlFor="anthropic-api-key" className="app-settings-label">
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
              className="app-settings-api-key"
              inputClassName="w-full"
            />
            {apiKey.trim() && (
              <Button
                type="button"
                label={t("apiKeyRemove")}
                icon="pi pi-trash"
                severity="secondary"
                text
                onClick={() => handleApiKeyChange("")}
              />
            )}
          </div>
          {apiKey.trim() && (
            <small className="app-settings-saved">
              <i className="pi pi-check" aria-hidden /> {t("apiKeySaved")}
            </small>
          )}
          <small className="app-settings-hint">{t("apiKeyHint")}</small>
        </div>
      </div>
    </div>
  );
}
