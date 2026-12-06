import oak from "../assets/desk/oak.jpg";
import oakSwatch from "../assets/desk/oak-swatch.jpg";
import walnut from "../assets/desk/walnut.jpg";
import walnutSwatch from "../assets/desk/walnut-swatch.jpg";
import felt from "../assets/desk/felt.jpg";
import feltSwatch from "../assets/desk/felt-swatch.jpg";
import linen from "../assets/desk/linen.jpg";
import linenSwatch from "../assets/desk/linen-swatch.jpg";
import slate from "../assets/desk/slate.jpg";
import slateSwatch from "../assets/desk/slate-swatch.jpg";
import marble from "../assets/desk/marble.jpg";
import marbleSwatch from "../assets/desk/marble-swatch.jpg";

/** Surface shown behind the A4 page in the letter preview. */
export type DeskBackground = "neutral" | "oak" | "walnut" | "felt" | "linen" | "slate" | "marble";

export const DESK_BACKGROUND_STORAGE_KEY = "app.deskBackground";
export const DEFAULT_DESK_BACKGROUND: DeskBackground = "oak";

interface DeskTexture {
  image: string;
  swatch: string;
  /** Average colour, shown while the image loads. */
  color: string;
  /** Tile instead of cover; for textures without a fixed scale. */
  tile?: boolean;
}

export const DESK_TEXTURES: Record<Exclude<DeskBackground, "neutral">, DeskTexture> = {
  oak: { image: oak, swatch: oakSwatch, color: "#8a5f3a" },
  walnut: { image: walnut, swatch: walnutSwatch, color: "#4a3326" },
  felt: { image: felt, swatch: feltSwatch, color: "#22463a", tile: true },
  linen: { image: linen, swatch: linenSwatch, color: "#d6ccb8", tile: true },
  slate: { image: slate, swatch: slateSwatch, color: "#3c4146", tile: true },
  marble: { image: marble, swatch: marbleSwatch, color: "#ecebe8" },
};

export const DESK_BACKGROUNDS: readonly DeskBackground[] = [
  "neutral",
  "oak",
  "walnut",
  "felt",
  "linen",
  "slate",
  "marble",
];

function isDeskBackground(value: string | null): value is DeskBackground {
  return value !== null && (DESK_BACKGROUNDS as readonly string[]).includes(value);
}

export function getDeskBackground(): DeskBackground {
  const stored = localStorage.getItem(DESK_BACKGROUND_STORAGE_KEY);
  return isDeskBackground(stored) ? stored : DEFAULT_DESK_BACKGROUND;
}

export function setDeskBackground(value: DeskBackground): void {
  localStorage.setItem(DESK_BACKGROUND_STORAGE_KEY, value);
}

/** Inline style for the preview canvas; neutral uses the theme's surface colour from CSS. */
export function deskBackgroundStyle(value: DeskBackground): Record<string, string> {
  if (value === "neutral") return {};
  const texture = DESK_TEXTURES[value];
  return {
    backgroundColor: texture.color,
    backgroundImage: `url(${texture.image})`,
    backgroundSize: texture.tile ? "960px auto" : "cover",
    backgroundPosition: "center",
    backgroundRepeat: texture.tile ? "repeat" : "no-repeat",
  };
}
