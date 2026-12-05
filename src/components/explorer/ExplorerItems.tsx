import React from "react";
import { useTranslation } from "react-i18next";

const FOLDER_TINTS = 4;

/** Stable colour slot per folder, so a folder keeps its colour between sessions. */
export function folderTint(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(hash) % FOLDER_TINTS;
}

type ItemHandlers = {
  onOpen: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
};

interface FolderItemProps extends ItemHandlers {
  id: string;
  name: string;
  itemCount: number;
}

interface LetterItemProps extends ItemHandlers {
  title: string;
  untitled: boolean;
  recipient: string;
  snippet: string;
  dateLabel: string;
  subject: string;
}

export function FolderTile({ id, name, itemCount, onOpen, onContextMenu }: FolderItemProps) {
  const { t } = useTranslation("explorer");
  return (
    <button type="button" className="folder-tile" onClick={onOpen} onContextMenu={onContextMenu}>
      <span className={`folder-icon folder-tint-${folderTint(id)}`} aria-hidden>
        <i className="pi pi-folder" />
      </span>
      <span className="folder-tile-text">
        <span className="folder-tile-name" title={name}>
          {name}
        </span>
        <span className="folder-tile-count">{t("grid.itemCount", { count: itemCount })}</span>
      </span>
    </button>
  );
}

export function LetterCard({
  title,
  untitled,
  recipient,
  snippet,
  dateLabel,
  subject,
  onOpen,
  onContextMenu,
}: LetterItemProps) {
  return (
    <button type="button" className="letter-card" onClick={onOpen} onContextMenu={onContextMenu}>
      <span className="letter-thumb" aria-hidden>
        <span className="letter-thumb-paper">
          <span className="letter-thumb-line is-sender" />
          <span className="letter-thumb-line is-address" style={{ width: "46%", marginTop: 6 }} />
          <span className="letter-thumb-line is-address" style={{ width: "54%" }} />
          <span className="letter-thumb-line is-address" style={{ width: "38%" }} />
          <span className="letter-thumb-subject">{subject}</span>
          {snippet ? (
            <span className="letter-thumb-body">{snippet}</span>
          ) : (
            <>
              <span className="letter-thumb-line" style={{ width: "100%", marginTop: 6 }} />
              <span className="letter-thumb-line" style={{ width: "94%" }} />
              <span className="letter-thumb-line" style={{ width: "68%" }} />
            </>
          )}
        </span>
      </span>
      <span className="letter-card-text">
        <span className={`letter-card-title${untitled ? " is-untitled" : ""}`} title={title}>
          {title}
        </span>
        <span className="letter-card-meta" title={recipient}>
          {recipient}
        </span>
        <span className="letter-card-date">{dateLabel}</span>
      </span>
    </button>
  );
}

export function FolderRow({ id, name, itemCount, onOpen, onContextMenu }: FolderItemProps) {
  const { t } = useTranslation("explorer");
  return (
    <button type="button" className="explorer-row" onClick={onOpen} onContextMenu={onContextMenu}>
      <span className={`folder-icon is-small folder-tint-${folderTint(id)}`} aria-hidden>
        <i className="pi pi-folder" />
      </span>
      <span className="explorer-row-title">{name}</span>
      <span className="explorer-row-meta">{t("grid.itemCount", { count: itemCount })}</span>
      <span className="explorer-row-date" />
    </button>
  );
}

export function LetterRow({ title, untitled, recipient, dateLabel, onOpen, onContextMenu }: LetterItemProps) {
  return (
    <button type="button" className="explorer-row" onClick={onOpen} onContextMenu={onContextMenu}>
      <span className="explorer-row-icon" aria-hidden>
        <i className="pi pi-file" />
      </span>
      <span className={`explorer-row-title${untitled ? " is-untitled" : ""}`}>{title}</span>
      <span className="explorer-row-meta">{recipient}</span>
      <span className="explorer-row-date">{dateLabel}</span>
    </button>
  );
}
