import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { AppProviders } from "./components/providers/AppProviders";
import { RecipientSearch } from "./components/views/LetterEditor/RecipientSearch";
import { createEmptyDraft } from "./models/draft";
import { ADDRESS_SEARCH_STORAGE_KEY, clearAddressSearchCache } from "./recipients/addressSearch";

vi.mock("./context/DraftContext", () => ({
  useDrafts: () => ({
    drafts: [
      { ...createEmptyDraft("old"), recipient: "FitClub GmbH\nAm Park 1\n10115 Berlin", updatedAt: 1 },
      { ...createEmptyDraft("current"), recipient: "Finanzamt Köln", updatedAt: 2 },
    ],
  }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.removeItem(ADDRESS_SEARCH_STORAGE_KEY);
  clearAddressSearchCache();
});

function renderSearch(onSelect = vi.fn()) {
  render(
    <AppProviders>
      <RecipientSearch draftId="current" onSelect={onSelect} />
    </AppProviders>,
  );
  return onSelect;
}

describe("RecipientSearch", () => {
  it("suggests previous recipients offline and fills the field on selection", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const onSelect = renderSearch();

    const input = screen.getByRole("combobox", { name: "Search recipient" });
    fireEvent.change(input, { target: { value: "fit" } });

    const option = await screen.findByText("FitClub GmbH");
    expect(screen.getByText("Previous recipients")).toBeDefined();
    expect(screen.queryByText("Finanzamt Köln")).toBeNull();

    fireEvent.click(option);
    expect(onSelect).toHaveBeenCalledWith("FitClub GmbH\nAm Park 1\n10115 Berlin");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("adds online address results when enabled", async () => {
    localStorage.setItem(ADDRESS_SEARCH_STORAGE_KEY, "true");
    vi.stubGlobal(
      "fetch",
      // Answer like a real network: after the offline suggestions were already shown.
      vi.fn(async () => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return new Response(
          JSON.stringify({
            features: [{ properties: { name: "Rathaus Bonn", street: "Bottlerplatz", housenumber: "1", postcode: "53111", city: "Bonn", countrycode: "DE" } }],
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }),
    );
    const onSelect = renderSearch();

    fireEvent.change(screen.getByRole("combobox", { name: "Search recipient" }), {
      target: { value: "Rathaus Bonn" },
    });

    const option = await screen.findByText("Rathaus Bonn", {}, { timeout: 3000 });
    expect(screen.getByText("Addresses")).toBeDefined();
    expect(screen.getByText("© OpenStreetMap")).toBeDefined();
    fireEvent.click(option);
    await waitFor(() => expect(onSelect).toHaveBeenCalledWith("Rathaus Bonn\nBottlerplatz 1\n53111 Bonn"));
  });
});
