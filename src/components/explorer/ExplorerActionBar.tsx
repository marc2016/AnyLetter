import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";

export type ExplorerViewMode = "grid" | "list";

interface ExplorerActionBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortKey: string;
  onSortChange: (key: string) => void;
  viewMode: ExplorerViewMode;
  onViewModeChange: (mode: ExplorerViewMode) => void;
  onNewFolder: () => void;
  onNewLetter: () => void;
}

export function ExplorerActionBar({
  searchQuery,
  onSearchChange,
  sortKey,
  onSortChange,
  viewMode,
  onViewModeChange,
  onNewFolder,
  onNewLetter,
}: ExplorerActionBarProps) {
  const { t } = useTranslation("explorer");

  const sortOptions = useMemo(
    () => [
      { label: t("sortDate"), value: "updatedAt" },
      { label: t("sortName"), value: "name" },
    ],
    [t],
  );

  const viewButton = (mode: ExplorerViewMode, icon: string, label: string) => (
    <button
      type="button"
      className={`explorer-view-toggle-button${viewMode === mode ? " is-active" : ""}`}
      aria-label={label}
      aria-pressed={viewMode === mode}
      title={label}
      onClick={() => onViewModeChange(mode)}
    >
      <i className={`pi ${icon}`} aria-hidden />
    </button>
  );

  return (
    <div className="explorer-toolbar">
      <IconField iconPosition="left" className="explorer-search">
        <InputIcon className="pi pi-search" />
        <InputText
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="w-full"
        />
      </IconField>
      <Dropdown
        value={sortKey}
        options={sortOptions}
        onChange={(e) => onSortChange(e.value)}
        placeholder={t("sortBy")}
        aria-label={t("sortBy")}
        className="explorer-sort"
      />
      <div className="explorer-view-toggle" role="group" aria-label={t("viewLabel")}>
        {viewButton("grid", "pi-th-large", t("viewGrid"))}
        {viewButton("list", "pi-list", t("viewList"))}
      </div>
      <Button label={t("newFolder")} icon="pi pi-folder-plus" onClick={onNewFolder} outlined severity="secondary" />
      <Button label={t("newLetter")} icon="pi pi-plus" onClick={onNewLetter} />
    </div>
  );
}
