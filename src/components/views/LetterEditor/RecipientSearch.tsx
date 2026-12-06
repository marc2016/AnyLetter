import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AutoComplete, AutoCompleteCompleteEvent } from "primereact/autocomplete";
import { useDrafts } from "../../../context/DraftContext";
import {
  findPreviousRecipients,
  RecipientSuggestion,
} from "../../../recipients/previousRecipients";
import {
  ADDRESS_SEARCH_MIN_LENGTH,
  isAddressSearchEnabled,
  searchAddresses,
} from "../../../recipients/addressSearch";

interface SuggestionGroup {
  label: string;
  source: RecipientSuggestion["source"];
  items: RecipientSuggestion[];
}

interface RecipientSearchProps {
  draftId?: string;
  onSelect: (recipient: string) => void;
}

export function RecipientSearch({ draftId, onSelect }: RecipientSearchProps) {
  const { t, i18n } = useTranslation("editor");
  const { drafts } = useDrafts();
  const [query, setQuery] = useState<string | RecipientSuggestion>("");
  const [groups, setGroups] = useState<SuggestionGroup[]>([]);
  const [onlineEnabled] = useState(() => isAddressSearchEnabled());
  const [onlineError, setOnlineError] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const language = i18n.language.startsWith("de") ? "de" : "en";

  const buildGroups = (
    previous: RecipientSuggestion[],
    addresses: RecipientSuggestion[],
  ): SuggestionGroup[] => {
    const next: SuggestionGroup[] = [];
    if (previous.length) {
      next.push({ label: t("recipientSearch.previous"), source: "previous", items: previous });
    }
    if (addresses.length) {
      next.push({ label: t("recipientSearch.addresses"), source: "address", items: addresses });
    }
    return next;
  };

  const handleComplete = async (event: AutoCompleteCompleteEvent) => {
    const q = event.query;
    const previous = findPreviousRecipients(drafts, q, { excludeDraftId: draftId });
    const searchOnline = onlineEnabled && q.trim().length >= ADDRESS_SEARCH_MIN_LENGTH;
    abortRef.current?.abort();

    // AutoComplete opens its panel only on the first suggestions update after a search.
    // An empty offline result would close it before the online results arrive, so only
    // show offline results now if there are any (an open panel then updates in place).
    if (!searchOnline || previous.length > 0) {
      setGroups(buildGroups(previous, []));
    }
    if (!searchOnline) return;

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const addresses = await searchAddresses(q, language, controller.signal);
      if (!controller.signal.aborted) {
        setGroups(buildGroups(previous, addresses));
        setOnlineError(false);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        console.warn("Address search failed", error);
        setOnlineError(true);
        setGroups(buildGroups(previous, []));
      }
    }
  };

  const itemTemplate = (item: RecipientSuggestion) => {
    const [first, ...rest] = item.text.split("\n");
    return (
      <div className="recipient-search-item">
        <i
          className={`pi ${item.source === "previous" ? "pi-history" : "pi-map-marker"} text-500`}
          aria-hidden
        />
        <div className="recipient-search-item-text">
          <div className="font-medium">{first}</div>
          {rest.length > 0 && <div className="text-sm text-600">{rest.join(", ")}</div>}
        </div>
      </div>
    );
  };

  const groupTemplate = (group: SuggestionGroup) => (
    <div className="recipient-search-group">
      <span>{group.label}</span>
      {group.source === "address" && (
        <span className="recipient-search-attribution">© OpenStreetMap</span>
      )}
    </div>
  );

  return (
    <>
    <div className="recipient-search-wrapper">
      <i className="pi pi-search" aria-hidden />
      <AutoComplete
      inputId="recipient-search"
      value={query}
      // Grouped suggestions: PrimeReact types `suggestions` as the item type, not the group type.
      suggestions={groups as unknown as RecipientSuggestion[]}
      completeMethod={(e) => void handleComplete(e)}
      field="text"
      optionGroupLabel="label"
      optionGroupChildren="items"
      optionGroupTemplate={(group) => groupTemplate(group as unknown as SuggestionGroup)}
      itemTemplate={itemTemplate}
      onChange={(e) => setQuery(e.value)}
      onSelect={(e) => {
        onSelect((e.value as RecipientSuggestion).text);
        setQuery("");
        setGroups([]);
      }}
      delay={onlineEnabled ? 400 : 150}
      minLength={2}
      placeholder={
        onlineEnabled ? t("recipientSearch.placeholderOnline") : t("recipientSearch.placeholder")
      }
      aria-label={t("recipientSearch.label")}
      className="recipient-search w-full"
      scrollHeight="20rem"
      inputClassName="w-full p-inputtext-sm"
      panelClassName="recipient-search-panel"
      />
    </div>
    {onlineError && (
      <small className="recipient-search-error" role="status">
        <i className="pi pi-exclamation-circle" aria-hidden />
        {t("recipientSearch.onlineError")}
      </small>
    )}
    </>
  );
}
