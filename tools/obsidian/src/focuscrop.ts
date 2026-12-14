// Focus point and crop maths, kept pure so they can be tested without Obsidian.
//
// A focus point says which part of a photo must survive when a layout crops it
// (mosaic, booth, collage, the window/magazine frames). It is written in the
// post as focus="30% 20%" on photo/wide/moment, and as a fourth field on a
// photo line in the row layouts:  file | alt | note | focus 30% 20%
// The site turns it into --focus, and its CSS uses it as object-position.
// The photo file itself is never touched: that is what makes it lossless.

export interface Focus { x: number; y: number }

/** "30% 20%" (bare numbers work too) → {x:30,y:20}; anything else → null. */
export function parseFocus(raw: string | null | undefined): Focus | null {
  const m = /^\s*(\d{1,3})%?\s+(\d{1,3})%?\s*$/.exec(raw ?? "");
  if (!m) return null;
  const x = Number(m[1]), y = Number(m[2]);
  return x <= 100 && y <= 100 ? { x, y } : null;
}

/** The focus as written in a post. The centre is the site's default, so it writes as nothing. */
export function formatFocus(f: Focus | null | undefined): string {
  if (!f || (f.x === 50 && f.y === 50)) return "";
  return `${Math.round(f.x)}% ${Math.round(f.y)}%`;
}

/** A photo line's focus field: "focus 30% 20%". Returns the focus, or null. */
export function parseFocusField(raw: string | null | undefined): Focus | null {
  const m = /^\s*focus\s+(.+?)\s*$/i.exec(raw ?? "");
  return m ? parseFocus(m[1]) : null;
}

/** A focus field: "focus 30% 20%", not a note that happens to start with the word focus. */
export const isFocusField = (raw: string | null | undefined): boolean =>
  /^\s*focus\s+\d{1,3}%?\s+\d{1,3}%?\s*$/i.test(raw ?? "");

/** Tap position inside the photo, as percentages, kept inside the photo. */
export function focusAt(px: number, py: number, width: number, height: number): Focus {
  const pct = (v: number, total: number) => Math.min(100, Math.max(0, Math.round(total > 0 ? v / total * 100 : 50)));
  return { x: pct(px, width), y: pct(py, height) };
}

// ------------------------------------------------------------------ crop
// A crop rectangle in fractions of the photo (0..1), so it survives any
// display size. Pixels only appear at the end, when the file is written.

export interface Rect { x: number; y: number; w: number; h: number }

export const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
const MIN = 0.05; // a crop smaller than 5% of the photo is a slip of the finger

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The rectangle kept inside the photo, at least MIN across. */
export function clampRect(r: Rect): Rect {
  const w = clamp(r.w, MIN, 1), h = clamp(r.h, MIN, 1);
  return { x: clamp(r.x, 0, 1 - w), y: clamp(r.y, 0, 1 - h), w, h };
}

/** Move the whole rectangle by a fraction of the photo. */
export function moveRect(r: Rect, dx: number, dy: number): Rect {
  return clampRect({ ...r, x: r.x + dx, y: r.y + dy });
}

export type Handle = "nw" | "ne" | "sw" | "se";

/**
 * Drag one corner by (dx, dy) fractions. With an aspect (width/height in
 * pixels, e.g. 4/5) the other side follows, using the photo's own shape
 * (imgW/imgH) to translate between fractions and pixels. The opposite
 * corner stays put; the rectangle never leaves the photo.
 */
export function resizeRect(r: Rect, handle: Handle, dx: number, dy: number,
  aspect: number | null, imgW: number, imgH: number): Rect {
  const east = handle === "ne" || handle === "se";
  const south = handle === "sw" || handle === "se";
  const fixedX = east ? r.x : r.x + r.w;
  const fixedY = south ? r.y : r.y + r.h;
  let w = clamp(r.w + (east ? dx : -dx), MIN, east ? 1 - fixedX : fixedX);
  let h = clamp(r.h + (south ? dy : -dy), MIN, south ? 1 - fixedY : fixedY);
  if (aspect && imgW > 0 && imgH > 0) {
    // In pixels w/h must be the aspect; in fractions that is w = h * aspect * imgH/imgW.
    const k = aspect * imgH / imgW;
    // Follow whichever side the finger moved most, then fit inside the room left.
    if (Math.abs(dx) >= Math.abs(dy)) h = w / k; else w = h * k;
    const maxW = east ? 1 - fixedX : fixedX, maxH = south ? 1 - fixedY : fixedY;
    if (w > maxW) { w = maxW; h = w / k; }
    if (h > maxH) { h = maxH; w = h * k; }
    if (w < MIN) { w = MIN; h = w / k; }
    if (h < MIN) { h = MIN; w = h * k; }
  }
  return clampRect({
    x: east ? fixedX : fixedX - w,
    y: south ? fixedY : fixedY - h,
    w, h,
  });
}

/** The largest rectangle of this aspect that fits the photo, centred. */
export function fitAspect(aspect: number, imgW: number, imgH: number): Rect {
  if (!(aspect > 0) || imgW <= 0 || imgH <= 0) return { ...FULL };
  const k = aspect * imgH / imgW; // w = h * k, in fractions
  const h = Math.min(1, 1 / k), w = h * k;
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

/** The rectangle in whole pixels of the real photo, at least 1×1, inside it. */
export function rectToPixels(r: Rect, imgW: number, imgH: number): { sx: number; sy: number; sw: number; sh: number } {
  const c = clampRect(r);
  const sx = clamp(Math.round(c.x * imgW), 0, Math.max(0, imgW - 1));
  const sy = clamp(Math.round(c.y * imgH), 0, Math.max(0, imgH - 1));
  return {
    sx, sy,
    sw: clamp(Math.round(c.w * imgW), 1, imgW - sx),
    sh: clamp(Math.round(c.h * imgH), 1, imgH - sy),
  };
}

/** "boat.jpg" cropped → "boat-crop.jpg", then "boat-crop-2.jpg" … while the name is taken. */
export function cropName(name: string, taken: (candidate: string) => boolean): string {
  const base = name.replace(/\.[^.]+$/, "") || "photo";
  let candidate = `${base}-crop.jpg`;
  for (let n = 2; taken(candidate); n++) candidate = `${base}-crop-${n}.jpg`;
  return candidate;
}
