// Responsive image helper.
// Every photo in /public ships as -400 / -800 / -1200 / -1600 WebP variants, so a
// phone downloads only what it can display. The manifest lists the widths that
// actually exist per file, so no srcset candidate can 404.
import manifest from "./image-manifest.json";

type Manifest = Record<string, number[]>;
const WIDTHS: Manifest = manifest as Manifest;

export function srcSet(src?: string): string | undefined {
  if (!src || !src.endsWith(".webp")) return undefined;
  const widths = WIDTHS[src];
  if (!widths || widths.length === 0) return undefined;
  const base = src.replace(/\.webp$/, "");
  return widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");
}

// Card covers are roughly half the artboard on desktop, near-full width on phones.
export const COVER_SIZES = "(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 560px";
// Timeline event photos and gallery thumbs.
export const TIMELINE_SIZES = "(max-width: 640px) 88vw, 520px";
