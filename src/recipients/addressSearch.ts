import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import { RecipientSuggestion } from "./previousRecipients";

export const ADDRESS_SEARCH_STORAGE_KEY = "app.addressSearchEnabled";
export const PHOTON_ENDPOINT = "https://photon.komoot.io/api/";
export const ADDRESS_SEARCH_MIN_LENGTH = 3;
/** Photon's public instance rejects requests that do not identify the application. */
export const ADDRESS_SEARCH_USER_AGENT = "AnyLetter (https://github.com/marc2016/AnyLetter)";

/**
 * In the app, requests go through the Tauri HTTP plugin (Rust side): no CORS checks
 * in the webview, and the User-Agent can be set. In tests and a plain browser, use fetch.
 */
function httpFetch(input: string, init: RequestInit): Promise<Response> {
  if (typeof window !== "undefined" && "__TAURI_INTERNALS__" in window) {
    return tauriFetch(input, init);
  }
  return fetch(input, init);
}

export function isAddressSearchEnabled(): boolean {
  return localStorage.getItem(ADDRESS_SEARCH_STORAGE_KEY) === "true";
}

export function setAddressSearchEnabled(enabled: boolean): void {
  if (enabled) {
    localStorage.setItem(ADDRESS_SEARCH_STORAGE_KEY, "true");
  } else {
    localStorage.removeItem(ADDRESS_SEARCH_STORAGE_KEY);
  }
}

/** The subset of Photon's GeoJSON feature properties used here. */
export interface PhotonProperties {
  name?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  city?: string;
  district?: string;
  locality?: string;
  country?: string;
  countrycode?: string;
  type?: string;
}

interface PhotonResponse {
  features?: { properties?: PhotonProperties }[];
}

/**
 * Format a Photon result as a DIN 5008 style address block, or null if it is not a
 * deliverable postal address (needs at least a postcode and a city or a street).
 */
export function formatPhotonAddress(props: PhotonProperties): string | null {
  const city = props.city ?? props.locality ?? props.district;
  if (!props.postcode || !city) return null;

  const lines: string[] = [];
  const streetLine = [props.street, props.housenumber].filter(Boolean).join(" ");

  // Photon puts the street name into `name` for street results; skip that duplicate.
  if (props.name && props.name !== props.street && props.name !== city) {
    lines.push(props.name);
  }
  if (streetLine) {
    lines.push(streetLine);
  } else if (!props.name) {
    return null;
  }
  lines.push(`${props.postcode} ${city}`);

  // DIN 5008: destination country in capitals on the last line for mail abroad.
  if (props.countrycode && props.countrycode.toUpperCase() !== "DE" && props.country) {
    lines.push(props.country.toUpperCase());
  }

  return lines.join("\n");
}

const cache = new Map<string, RecipientSuggestion[]>();

export function clearAddressSearchCache(): void {
  cache.clear();
}

/** Search postal addresses and named places via the public Photon geocoder (OpenStreetMap data). */
export async function searchAddresses(
  query: string,
  language: "de" | "en",
  signal?: AbortSignal,
): Promise<RecipientSuggestion[]> {
  const q = query.trim();
  if (q.length < ADDRESS_SEARCH_MIN_LENGTH) return [];

  const cacheKey = `${language}:${q.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const url = new URL(PHOTON_ENDPOINT);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "8");
  url.searchParams.set("lang", language);

  const response = await httpFetch(url.toString(), {
    signal,
    headers: { "User-Agent": ADDRESS_SEARCH_USER_AGENT, Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Address search failed with status ${response.status}`);
  }
  const data = (await response.json()) as PhotonResponse;

  const seen = new Set<string>();
  const results: RecipientSuggestion[] = [];
  for (const feature of data.features ?? []) {
    const text = feature.properties ? formatPhotonAddress(feature.properties) : null;
    if (!text || seen.has(text)) continue;
    seen.add(text);
    results.push({ text, source: "address" });
  }

  cache.set(cacheKey, results);
  return results;
}
