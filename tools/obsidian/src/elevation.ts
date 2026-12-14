// The elevation block: a hill profile with the peak measured in building
// floors, and a 45-floor building drawn to the same scale beside it.
// Pure parse/geometry/SVG so it can be unit-tested; blocks.ts wraps it for
// the preview and src/Blocks/WritingBlocks.cs mirrors it for the site.
// Keep the constants and formulas in step with the C#.

export interface ElevPoint { name: string; value: number }

export type ElevUnit = "ft" | "m";

/** One floor: 10 ft, or 3 m. The reference building is 45 floors. */
export const BUILDING_FLOORS = 45;
export const floorsFor = (value: number, unit: ElevUnit) => Math.round(value / (unit === "ft" ? 10 : 3));
export const buildingUnits = (unit: ElevUnit) => BUILDING_FLOORS * (unit === "ft" ? 10 : 3);

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const western = (s: string) => s.replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d)));

/** Lines of "place | height". Returns the points, or why not. */
export function parseElevation(content: string): { points: ElevPoint[] } | { error: string } {
  const points: ElevPoint[] = [];
  for (const raw of content.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split("|").map(p => p.trim());
    if (parts.length !== 2 || !parts[0])
      return { error: `elevation line "${line}" should read "place | height", like "চূড়া | 1900".` };
    const value = Number(western(parts[1]).replace(/,/g, ""));
    if (!isFinite(value) || value <= 0)
      return { error: `elevation line "${line}": "${parts[1]}" is not a height above zero.` };
    points.push({ name: parts[0], value });
  }
  if (points.length < 2) return { error: "elevation needs at least two places, one \"place | height\" a line." };
  return { points };
}

export function parseUnit(raw: string | undefined): ElevUnit | null {
  const u = (raw ?? "ft").trim().toLowerCase();
  return u === "ft" || u === "m" ? u : null;
}

// Geometry, shared with the C#: a 640×300 stage, the building standing at
// the left, the profile running from x=96 to x=624, ground at y=252.
export const ELEV = { w: 640, h: 300, ground: 252, top: 58, x0: 96, x1: 624, bx: 20, bw: 34 };

export interface ElevShape {
  pts: { x: number; y: number; name: string; value: number }[];
  peak: number; // index into pts
  buildingTop: number; // y of the reference building's roof
  scale: number; // px per unit — the same for hill and building
}

export function elevationShape(points: ElevPoint[], unit: ElevUnit): ElevShape {
  const peakValue = Math.max(...points.map(p => p.value));
  // One honest scale for both: whichever is taller (hill or building)
  // reaches the top line, the other is proportionally shorter.
  const scale = (ELEV.ground - ELEV.top) / Math.max(peakValue, buildingUnits(unit));
  const pts = points.map((p, i) => ({
    x: ELEV.x0 + i * (ELEV.x1 - ELEV.x0) / (points.length - 1),
    y: ELEV.ground - p.value * scale,
    name: p.name, value: p.value,
  }));
  return { pts, peak: points.findIndex(p => p.value === peakValue), buildingTop: ELEV.ground - buildingUnits(unit) * scale, scale };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const n2 = (v: number) => String(Number(v.toFixed(2)));

/** "1,900" — grouped, in the page's digits when a converter is given. */
export const grouped = (v: number, digits: (s: string) => string = s => s) =>
  digits(Math.round(v).toLocaleString("en-US"));

export interface ElevLabels {
  /** "≈ 190 floors up" / "≈ ১৯০ তলা ভবন", already in the page's digits. */
  floors: string;
  /** The reference building's caption, e.g. "45 floors" / "৪৫ তলা". */
  building: string;
  /** Height with unit, e.g. "1,900 ft" / "১,৯০০ ফুট". */
  height: string;
  digits?: (s: string) => string;
}

/** The SVG alone. Colours come from CSS vars (blocks.css), so dark mode flips. */
export function elevationSvg(points: ElevPoint[], unit: ElevUnit, labels: ElevLabels): string {
  const { pts, peak, buildingTop } = elevationShape(points, unit);
  const line = pts.map(p => `${n2(p.x)},${n2(p.y)}`).join(" ");
  const area = `${n2(pts[0].x)},${ELEV.ground} ${line} ${n2(pts[pts.length - 1].x)},${ELEV.ground}`;
  const pk = pts[peak];
  // Peak label beside the dot: to its right, unless the peak is far right.
  const right = pk.x < 430;
  const lx = right ? pk.x + 14 : pk.x - 14;
  const anchor = right ? "start" : "end";
  // Windows on the building: a simple grid, clipped by its own height.
  let windows = "";
  for (let wy = buildingTop + 10; wy < ELEV.ground - 8; wy += 13)
    for (let wx = ELEV.bx + 6; wx < ELEV.bx + ELEV.bw - 5; wx += 9)
      windows += `<rect class="elev-win" x="${wx}" y="${n2(wy)}" width="4" height="6"/>`;
  const places = pts.map(p =>
    `<text class="elev-place" x="${n2(Math.min(Math.max(p.x, 70), 610))}" y="${ELEV.ground + 22}" text-anchor="middle">${esc(p.name)}</text>`).join("");
  const dots = pts.map((p, i) => i === peak ? "" :
    `<circle class="elev-dot" cx="${n2(p.x)}" cy="${n2(p.y)}" r="3"/>`).join("");
  return `<svg class="elev-svg" viewBox="0 0 ${ELEV.w} ${ELEV.h}" role="img" aria-label="${esc(labels.height)} — ${esc(labels.floors)}">`
    + `<rect class="elev-building" x="${ELEV.bx}" y="${n2(buildingTop)}" width="${ELEV.bw}" height="${n2(ELEV.ground - buildingTop)}"/>${windows}`
    + `<text class="elev-building-label" x="${ELEV.bx + ELEV.bw / 2}" y="${n2(buildingTop - 8)}" text-anchor="middle">${esc(labels.building)}</text>`
    + `<polygon class="elev-area" points="${area}"/><polyline class="elev-line" points="${line}"/>${dots}`
    + `<line class="elev-ground" x1="8" y1="${ELEV.ground}" x2="632" y2="${ELEV.ground}"/>`
    + `<circle class="elev-peak" cx="${n2(pk.x)}" cy="${n2(pk.y)}" r="5"/>`
    + `<text class="elev-height" x="${n2(lx)}" y="${n2(pk.y - 4)}" text-anchor="${anchor}">${esc(labels.height)}</text>`
    + `<text class="elev-floors" x="${n2(lx)}" y="${n2(pk.y + 16)}" text-anchor="${anchor}">${esc(labels.floors)}</text>`
    + places + `</svg>`;
}
