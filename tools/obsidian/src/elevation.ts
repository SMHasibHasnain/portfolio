// The elevation block: a hill profile with the peak measured in building
// floors, and a 45-floor building drawn to the same scale beside it.
// Pure parse/geometry/SVG so it can be unit-tested; blocks.ts wraps it for
// the preview and src/Blocks/WritingBlocks.cs mirrors it for the site.
// Keep the constants and formulas in step with the C#.

export interface ElevPoint { name: string; value: number; km?: number }

export type ElevUnit = "ft" | "m";

/** One floor: 10 ft, or 3 m. The reference building is 45 floors. */
export const BUILDING_FLOORS = 45;
export const floorsFor = (value: number, unit: ElevUnit) => Math.round(value / (unit === "ft" ? 10 : 3));
export const buildingUnits = (unit: ElevUnit) => BUILDING_FLOORS * (unit === "ft" ? 10 : 3);

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const western = (s: string) => s.replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d)));

/** Lines of "place | height" or "place | height | km-from-start".
 *  Distances are all-or-none: with km on every line the x positions scale
 *  by distance (so a short, big drop looks truly steep) and the steepest
 *  segment gets a real angle; without them places sit evenly spaced. */
export function parseElevation(content: string): { points: ElevPoint[] } | { error: string } {
  const points: ElevPoint[] = [];
  for (const raw of content.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split("|").map(p => p.trim());
    if ((parts.length !== 2 && parts.length !== 3) || !parts[0])
      return { error: `elevation line "${line}" should read "place | height" or "place | height | km", like "চূড়া | 1900 | 1.2".` };
    const value = Number(western(parts[1]).replace(/,/g, ""));
    if (!isFinite(value) || value <= 0)
      return { error: `elevation line "${line}": "${parts[1]}" is not a height above zero.` };
    let km: number | undefined;
    if (parts.length === 3) {
      km = Number(western(parts[2]).replace(/,/g, ""));
      if (!isFinite(km) || km < 0)
        return { error: `elevation line "${line}": "${parts[2]}" is not a distance in km from the start.` };
    }
    points.push({ name: parts[0], value, km });
  }
  if (points.length < 2) return { error: "elevation needs at least two places, one \"place | height\" a line." };
  const withKm = points.filter(p => p.km !== undefined).length;
  if (withKm > 0 && withKm < points.length)
    return { error: "elevation distances are all-or-none: give km from the start on every line, or on none." };
  for (let i = 1; i < points.length; i++)
    if (points[i].km !== undefined && points[i].km! <= points[i - 1].km!)
      return { error: `elevation distances must grow along the route: "${points[i].name}" is not further than "${points[i - 1].name}".` };
  return { points };
}


export interface ElevSteep {
  /** Segment points[index] -> points[index + 1]. */
  index: number;
  from: string; to: string;
  /** Signed height change (negative = descent). */
  change: number;
  /** Real angle in degrees when distances are given, else null. */
  angle: number | null;
  /** |change| as a share of the peak height. */
  share: number;
}

/** The steepest segment: by angle when km distances are given, else by the
 *  biggest rise/drop as a share of the peak. No words are generated for it —
 *  how risky it felt is the writer's note="...", not the block's guess. */
export function steepestSegment(points: ElevPoint[], unit: ElevUnit): ElevSteep {
  const peak = Math.max(...points.map(p => p.value));
  const perKm = unit === "ft" ? 3280.84 : 1000;
  let best: ElevSteep | null = null;
  for (let i = 0; i + 1 < points.length; i++) {
    const change = points[i + 1].value - points[i].value;
    const runKm = points[i].km !== undefined ? points[i + 1].km! - points[i].km! : null;
    const angle = runKm !== null && runKm > 0
      ? Math.atan(Math.abs(change) / (runKm * perKm)) * 180 / Math.PI : null;
    const share = Math.abs(change) / peak;
    const seg: ElevSteep = { index: i, from: points[i].name, to: points[i + 1].name, change, angle, share };
    if (!best || (angle !== null && best.angle !== null ? angle > best.angle : share > best.share)) best = seg;
  }
  return best!;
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
  const km0 = points[0].km, km1 = points[points.length - 1].km;
  const byKm = km0 !== undefined && km1 !== undefined && km1 > km0;
  const pts = points.map((p, i) => ({
    x: ELEV.x0 + (byKm ? (p.km! - km0) / (km1 - km0) : i / (points.length - 1)) * (ELEV.x1 - ELEV.x0),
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
  /** The writer's short note, set small inside the graph immediately
   *  right of the steepest segment, e.g. "প্রায় খাড়া নামা ↓". */
  note?: string;
  digits?: (s: string) => string;
}

/** Rough text width at the note's 14px, for wrapping inside the graph.
 *  Combining marks (Bangla vowel signs) add no width. Mirrored in C#. */
const noteWidth = (s: string) => [...s].reduce((w, ch) =>
  w + (/\p{M}/u.test(ch) ? 0 : ch === " " ? 4 : ch.charCodeAt(0) < 128 ? 7.5 : 9.5), 0);

/** Wrap the writer's note to at most two small lines fitting maxW px;
 *  anything longer is cut with an ellipsis. Returns lines + font size. */
export function noteLines(note: string, maxW: number): { lines: string[]; size: number } {
  const words = note.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && noteWidth(next) > maxW && lines.length < 1) { lines.push(cur); cur = word; }
    else cur = next;
  }
  if (cur) lines.push(cur);
  // Still too wide on a line (one long word, or the overflow line):
  // shrink the font a little rather than spill out of the card.
  const widest = Math.max(...lines.map(noteWidth), 1);
  const size = widest > maxW ? Math.max(11, Math.floor(14 * maxW / widest)) : 14;
  if (lines.length && noteWidth(lines[lines.length - 1]) * size / 14 > maxW) {
    let last = lines[lines.length - 1];
    while (last && noteWidth(last + "…") * size / 14 > maxW) last = last.slice(0, -1).trimEnd();
    lines[lines.length - 1] = last + "…";
  }
  return { lines, size };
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
  // The steepest segment, redrawn thick in margin red. The writer's short
  // note sits small inside the graph, immediately right of its midpoint —
  // no angle number, no column, nothing generated.
  const steep = steepestSegment(points, unit);
  const sa = pts[steep.index], sb = pts[steep.index + 1];
  const mx = (sa.x + sb.x) / 2, my = (sa.y + sb.y) / 2;
  let noteSvg = "";
  if (labels.note?.trim()) {
    const nx = Math.min(mx + 18, ELEV.w - 108); // clamp inside the card
    const { lines, size } = noteLines(labels.note, ELEV.w - 8 - nx);
    const y0 = lines.length > 1 ? my - 2 : my + 5;
    noteSvg = `<text class="elev-note" x="${n2(nx)}" y="${n2(y0)}" font-size="${size}">`
      + lines.map((l, i) => i === 0 ? esc(l) : `<tspan x="${n2(nx)}" dy="17">${esc(l)}</tspan>`).join("")
      + `</text>`;
  }
  const steepSvg = `<line class="elev-steep" x1="${n2(sa.x)}" y1="${n2(sa.y)}" x2="${n2(sb.x)}" y2="${n2(sb.y)}"/>` + noteSvg;
  return `<svg class="elev-svg" viewBox="0 0 ${ELEV.w} ${ELEV.h}" role="img" aria-label="${esc(labels.height)} — ${esc(labels.floors)}">`
    + `<rect class="elev-building" x="${ELEV.bx}" y="${n2(buildingTop)}" width="${ELEV.bw}" height="${n2(ELEV.ground - buildingTop)}"/>${windows}`
    + `<text class="elev-building-label" x="${ELEV.bx + ELEV.bw / 2}" y="${n2(buildingTop - 8)}" text-anchor="middle">${esc(labels.building)}</text>`
    + `<polygon class="elev-area" points="${area}"/><polyline class="elev-line" points="${line}"/>${steepSvg}${dots}`
    + `<line class="elev-ground" x1="8" y1="${ELEV.ground}" x2="632" y2="${ELEV.ground}"/>`
    + `<circle class="elev-peak" cx="${n2(pk.x)}" cy="${n2(pk.y)}" r="5"/>`
    + `<text class="elev-height" x="${n2(lx)}" y="${n2(pk.y - 4)}" text-anchor="${anchor}">${esc(labels.height)}</text>`
    + `<text class="elev-floors" x="${n2(lx)}" y="${n2(pk.y + 16)}" text-anchor="${anchor}">${esc(labels.floors)}</text>`
    + places + `</svg>`;
}
