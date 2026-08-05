import type { ColorField } from "@/types";

/** Site defaults — an unthemed project renders exactly as it always has. */
const DEFAULT_BG = "#ffffff";
const DEFAULT_INK = "#000000";

/** #rgb / #rrggbb / #rrggbbaa, with or without the leading hash. */
const HEX = /^#?(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export interface PageTheme {
  /** Page background colour. */
  bg: string;
  /** Primary text colour. */
  ink: string;
}

/**
 * The `project.invert` preset: the site defaults swapped, i.e. a black page with
 * white text. It is a fixed pair rather than two CMS colours precisely so the
 * one-click switch can never produce an unreadable combination — which is why it
 * WINS over background_color / text_color wherever both are set.
 */
export const INVERTED_THEME: PageTheme = { bg: DEFAULT_INK, ink: DEFAULT_BG };

/**
 * Normalizes one CMS colour field. The `project` component's colour fields may
 * arrive as a plain hex string ("#000000", possibly padded with whitespace) or
 * as an object from a colour-picker plugin (`{ color }` or `{ value }`), and may
 * be absent entirely on stories saved before the fields existed. Anything that
 * is not a recognisable hex value resolves to undefined so the caller falls back
 * to the site default.
 */
function normalizeColor(field?: ColorField): string | undefined {
  const raw =
    typeof field === "string" ? field : (field?.color ?? field?.value);
  if (typeof raw !== "string") {
    return;
  }
  const trimmed = raw.trim().toLowerCase();
  if (!HEX.test(trimmed)) {
    return;
  }
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

/**
 * Resolves the optional per-project theme. Returns null when neither field
 * carries a usable colour, which is the signal to emit no inline style at all
 * (so unthemed pages keep byte-identical markup).
 */
export function pageTheme(
  background?: ColorField,
  text?: ColorField
): PageTheme | null {
  const bg = normalizeColor(background);
  const ink = normalizeColor(text);
  if (!(bg || ink)) {
    return null;
  }
  return { bg: bg ?? DEFAULT_BG, ink: ink ?? DEFAULT_INK };
}

/**
 * Builds the inline custom-property declaration for a theme (undefined when
 * unthemed, so `style={...}` renders no attribute).
 *
 * Only the two authored colours are CMS-supplied; the secondary tones are
 * derived so a themed page never needs a hand-picked grey:
 * - `--page-muted` — caption/description ink, the same 62% relationship the
 *   default #3d3d3d-on-white pair has.
 * - `--page-tint` — media placeholder fill, replacing the hard #f4f4f4 which
 *   would flash white-grey on a dark page.
 */
export function themeStyle(theme: PageTheme | null): string | undefined {
  if (!theme) {
    return;
  }
  return [
    `--page-bg:${theme.bg}`,
    `--page-ink:${theme.ink}`,
    "--page-muted:color-mix(in srgb, var(--page-ink) 62%, var(--page-bg))",
    "--page-tint:color-mix(in srgb, var(--page-ink) 5%, var(--page-bg))",
  ].join(";");
}
