import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "primereact/button";

export function SettingsButton() {
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const active = useLocation().pathname === "/settings";
  const label = t("openSettings");

  return (
    <Button
      type="button"
      icon="pi pi-cog"
      rounded
      text
      className={`app-shell-settings-button shrink-0${active ? " is-active" : ""}`}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      tooltip={label}
      tooltipOptions={{ position: "bottom" }}
      onClick={() => navigate("/settings")}
    />
  );
}
