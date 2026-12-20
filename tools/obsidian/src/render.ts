// The post as the site would show it, for the preview pane.
// A port of the HTML the site writes (src/Photos/PhotoShortcodes.cs, Frames.cs, Moments.cs,
// src/Blocks/WritingBlocks.cs), so the site's own CSS dresses it. Blocks not ported here show as a
// labelled card. Keep in step when those files change.
import { marked } from "marked";
import { renderBlock } from "./blocks";
import { Arg, findAll, get, photoLines, sections, Shortcode, splitPipe, storySteps } from "./shortcodes";
import { formatFocus, parseFocus, parseFocusField } from "./focuscrop";
import { BUILDING_FLOORS, elevationSvg, floorsFor, grouped, parseElevation, parseUnit } from "./elevation";

export interface PhotoInfo { src: string; aspect: number; color: string }

export interface RenderInput {
  body: string;
  lang: "en" | "bn";
  /** The post's photo folder, for the frames' repeatable "random" details. */
  folder: string;
  /** Interface text from data/strings/<lang>.yml. */
  strings: Record<string, string>;
  photo: (file: string) => PhotoInfo | null;
  /** The site's author, for blocks that print a name (certificate, social). */
  author?: string;
  /** The post's address (its file name): picks the order the moments' looks take. */
  seed?: string;
}

const MOODS: Record<string, string> = {
  travel: "boarding-pass", arrival: "postcard", relax: "window", mission: "dossier", trouble: "caution", struggle: "stained",
  success: "gilded", milestone: "newspaper", everyday: "receipt", nostalgia: "deckle", family: "corners", rough: "torn",
  peaceful: "ambient", calm: "matted", cozy: "washi",
};

// ------------------------------------------------------------------ helpers
export const esc = (s: string | null | undefined) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const text = (s: string) => s.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s: string) => text(s).replace(/"/g, "&quot;");
/**
 * An explicit "## Chapter {#custom}" is still honoured: Markdig on the site
 * turns it into an id, marked leaves the {#…} as visible text. Strip it here
 * and set the id. Chapters without one get generated ids in page.ts.
 */
export function headingIds(html: string): string {
  return html.replace(/<h([1-6])([^>]*)>([\s\S]*?)\s*\{#([A-Za-z0-9_-]+)\}\s*<\/h\1>/g,
    (_m, level, attrs, inner, id) => `<h${level}${/\sid=/.test(attrs) ? attrs : `${attrs} id="${id}"`}>${inner.trim()}</h${level}>`);
}
const md = (s: string | null | undefined) => (s && s.trim() ? headingIds((marked.parse(dedent(s), { async: false, gfm: true }) as string).trim()) : "");
const inline = (s: string | null | undefined) => (s && s.trim() ? (marked.parseInline(s.trim(), { async: false, gfm: true }) as string) : "");
const num = (v: number, places: number) => String(Number(v.toFixed(places)));

function dedent(s: string): string {
  const lines = s.replace(/\r/g, "").split("\n");
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.length - l.trimStart().length), 99);
  return lines.map(l => l.slice(Math.min(indent, l.length - l.trimStart().length))).join("\n");
}

/** The same repeatable numbers as the site's Seeded (FNV-1a, then a linear congruential step). */
class Seeded {
  private h = 2166136261;
  constructor(seed: string) {
    for (let i = 0; i < seed.length; i++) this.h = Math.imul((this.h ^ seed.charCodeAt(i)) >>> 0, 16777619) >>> 0;
  }
  private step() { this.h = (Math.imul(this.h, 1664525) + 1013904223) >>> 0; return this.h; }
  int(min: number, max: number) { return min + ((this.step() >>> 8) % (max - min)); }
  real() { return (this.step() >>> 8) / 16777216; }
}

const deco = (cls: string, t: string) => `<span${cls ? ` class="${cls}"` : ""} data-t="${attr(t)}" aria-hidden="true"></span>`;
const small = (t: string) => `<small data-t="${attr(t)}" aria-hidden="true"></small>`;
const field = (name: string, value: string) => `<span>${small(name)}${value}</span>`;
const icon = (id: string) => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;

function whereSpan(place?: string, date?: string) {
  const w = [place, date].filter(s => s && s.trim()).map(s => text(s!)).join(" · ");
  return w ? `<span class="ph-where">${w}</span>` : "";
}
const plain = (place?: string, date?: string) => [place, date].filter(s => s && s.trim()).map(s => text(s!)).join(" · ");
const capWrap = (cap: string, where: string) => (!cap && !where ? "" : `<figcaption>${cap}${where}</figcaption>`);

function tornEdge(seed: string, depth = 7) {
  const r = new Seeded(seed);
  const n = 28;
  const top = Array.from({ length: n + 1 }, (_, i) => `${num(i * 100 / n, 2)}% ${num(r.real() * depth, 1)}px`);
  const bottom = Array.from({ length: n + 1 }, (_, i) => n - i).map(i => `${num(i * 100 / n, 2)}% calc(100% - ${num(r.real() * depth, 1)}px)`);
  return "clip-path:polygon(" + [...top, ...bottom].join(",") + ")";
}

function route(place: string | undefined, home: string): [string, string] {
  if (!place || !place.trim()) return [home, "—"];
  for (const sep of ["→", "->", " to ", " থেকে "]) {
    const i = place.toLowerCase().indexOf(sep);
    if (i > 0) return [text(place.slice(0, i)), text(place.slice(i + sep.length))];
  }
  return [home, text(place)];
}

function cracks(rnd: Seeded) {
  const cx = rnd.int(55, 75), cy = rnd.int(25, 45);
  let d = "";
  const inner: [number, number][] = [], ring: [number, number][] = [];
  const spokes = 11;
  for (let k = 0; k < spokes; k++) {
    let a = (k * 360 / spokes + rnd.int(-12, 12)) * Math.PI / 180, x = cx, y = cy;
    d += `M${num(x, 1)} ${num(y, 1)}`;
    for (let s = 0; s < 24 && x > -2 && x < 102 && y > -2 && y < 102; s++) {
      const len = rnd.int(5, 13);
      a += rnd.int(-16, 16) * Math.PI / 180;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      d += `L${num(x, 1)} ${num(y, 1)}`;
      if (s === 0) inner.push([x, y]);
      if (s === 1) ring.push([x, y]);
    }
  }
  for (let k = 0; k < inner.length; k++) {
    const [x1, y1] = inner[k], [x2, y2] = inner[(k + 1) % inner.length];
    d += `M${num(x1, 1)} ${num(y1, 1)}L${num(x2, 1)} ${num(y2, 1)}`;
    if (k < ring.length && rnd.int(0, 3) > 0) {
      const [a1, b1] = ring[k], [a2, b2] = ring[(k + 1) % ring.length];
      d += `M${num(a1, 1)} ${num(b1, 1)}L${num(a2, 1)} ${num(b2, 1)}`;
    }
  }
  return `<svg class="ck" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ck-s" d="${d}"/><path class="ck-l" d="${d}"/></svg>`
    + `<span class="ck-hit" style="left:${cx}%;top:${cy}%" aria-hidden="true"></span>`;
}

// ------------------------------------------------------------------ the renderer
export class Renderer {
  constructor(private input: RenderInput) {}

  T(key: string) { return this.input.strings[key] ?? key; }

  private style(p: PhotoInfo) { return `--ar:${num(p.aspect, 4)};--ph:${p.color}`; }

  /** focus="30% 20%" (or a photo line's focus field) as --focus, like the site. */
  private focus(raw: string | undefined) {
    const f = formatFocus(parseFocus(raw) ?? parseFocusField(raw));
    return f ? `;--focus:${f}` : "";
  }

  private zoom(p: PhotoInfo, alt: string) {
    return `<a class="ph-zoom" href="${p.src}"><img src="${p.src}" alt="${attr(alt)}" decoding="async"></a>`;
  }

  private missing(file: string) {
    return `<div class="hs-missing">${esc(file || "?")}: ${this.input.lang === "bn" ? "ছবিটা ফোল্ডারে নেই" : "not in the photo folder"}</div>`;
  }

  private item(p: PhotoInfo, alt: string, note: string | null, extra = "") {
    return `<div class="ph-item" style="${this.style(p)}${extra}">${this.zoom(p, alt)}` + (note && note.trim() ? `<span class="ph-note">${text(note)}</span>` : "") + "</div>";
  }

  private credit(credit?: string) {
    return credit?.trim() ? `<span class="ph-credit">${text(this.T("photo.credit"))}: ${text(credit)}</span>` : "";
  }

  private caption(caption?: string, place?: string, date?: string, credit?: string) {
    const where = plain(place, date);
    if (!caption?.trim() && !where && !credit?.trim()) return "";
    return "<figcaption>" + (caption?.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "") + (where ? `<span class="ph-where">${where}</span>` : "") + this.credit(credit) + "</figcaption>";
  }

  private frame(args: Arg[], fallback: string) {
    const asked = (get(args, "frame") ?? fallback).toLowerCase();
    return MOODS[asked] ?? asked;
  }

  private inside(frame: string, p: PhotoInfo, file: string, zoom: string, caption?: string, place?: string, date?: string, label?: string, credit?: string) {
    const T = (k: string) => this.T(k);
    const cap = (caption && caption.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "") + this.credit(credit);
    const where = whereSpan(place, date);
    const rnd = new Seeded(this.input.folder + "/" + file);
    const over = (html: string) => zoom.slice(0, zoom.lastIndexOf("</a>")) + html + "</a>";
    switch (frame) {
      case "boarding-pass": {
        const [from, to] = route(place, T("frame.home"));
        const row = field(T("frame.date"), date?.trim() ? text(date) : "—")
          + field(T("frame.seat"), deco("", `${rnd.int(2, 30)}${"ABCD"[rnd.int(0, 4)]}`))
          + field(T("frame.gate"), deco("", String(rnd.int(1, 12)).padStart(2, "0")));
        return zoom + "<figcaption>" + deco("bp-head", label ?? T("frame.boarding-pass"))
          + `<span class="bp-route"><span>${small(T("frame.from"))}${from}</span><i aria-hidden="true">✈</i><span>${small(T("frame.to"))}${to}</span></span>`
          + `<span class="bp-row">${row}</span>` + cap + `<span class="bp-code" aria-hidden="true"></span></figcaption>`;
      }
      case "dossier":
        return deco("ds-tab", `${T("frame.file")} ${String(rnd.int(1, 99)).padStart(2, "0")}`) + `<span class="ds-clip" aria-hidden="true"></span>`
          + zoom + deco("ds-stamp", label ?? T("frame.mission")) + capWrap(cap, where);
      case "caution": {
        const word = (label ?? T("frame.caution")).trim().toUpperCase();
        const tape = Array(10).fill(word).join("  ▲  ");
        return deco("ct-tape ct-tape--a", tape) + deco("ct-tape ct-tape--b", tape) + zoom + capWrap(cap, where);
      }
      case "stained":
        return `<span class="sn-ring" aria-hidden="true"></span>` + zoom + capWrap(cap, where);
      case "newspaper": {
        const dateline = where || deco("ph-where", T("frame.late-edition"));
        return "<figcaption>" + deco("np-mast", label ?? T("frame.the-notebook-times")) + cap + dateline + "</figcaption>" + zoom + `<span class="np-lines" aria-hidden="true"></span>`;
      }
      case "receipt": {
        const head = place?.trim() ? text(place) : deco("", T("frame.receipt"));
        const when = date?.trim() ? `<span>${text(date)}</span>` : "";
        return `<span class="rc-head"><b>${head}</b>${when}${deco("", `#${rnd.int(1000, 9999)}`)}</span>` + zoom + "<figcaption>" + cap
          + `<span class="rc-total">${deco("", T("frame.total"))}${label === undefined ? deco("", T("frame.worth-it")) : `<span>${text(label)}</span>`}</span>`
          + deco("rc-foot", T("frame.thank-you-come-again")) + `<span class="bp-code" aria-hidden="true"></span></figcaption>`;
      }
      case "evidence": {
        const tag = label ?? `${T("frame.exhibit")} ${"ABCDEFGH"[rnd.int(0, 8)]}`;
        return `<span class="ev-pin" aria-hidden="true"></span><span class="ev-string" aria-hidden="true"></span>` + zoom + `<figcaption>${deco("ev-tag", tag)}${cap}${where}</figcaption>`;
      }
      case "classified": {
        const head = label ?? T("frame.top-secret-eyes-only");
        let bars = "";
        for (let i = 0; i < 5; i++) bars += `<i style="width:${rnd.int(14, 44)}%"></i>`;
        return deco("cl-head", head) + zoom + "<figcaption>" + cap + `<span class="cl-bars" aria-hidden="true">${bars}</span>`
          + `<span class="ph-where">${deco("", `${T("frame.case-no")} ${rnd.int(10, 99)}-${rnd.int(100, 999)}` + (where ? " · " : ""))}${plain(place, date)}</span></figcaption>`;
      }
      case "surveillance": {
        const pad = (n: number) => String(n).padStart(2, "0");
        const stamp = date?.trim() ? `<span>${text(date)}</span>` : deco("", `${pad(rnd.int(0, 24))}:${pad(rnd.int(0, 60))}:${pad(rnd.int(0, 60))}`);
        const spot = place?.trim() ? `<span>${text(place)}</span>` : "<span></span>";
        return over(`<span class="sv-hud"><b data-t="REC" aria-hidden="true"></b>${deco("", `CAM ${pad(rnd.int(1, 16))}`)}${stamp}${spot}</span>`) + capWrap(cap, "");
      }
      case "cracked":
        return over(cracks(rnd)) + capWrap(cap, where);
      case "glitch":
        return over(`<span class="gl gl-c" aria-hidden="true"></span><span class="gl gl-r" aria-hidden="true"></span><span class="gl gl-s" aria-hidden="true"></span>` + deco("gl-tag", label ?? T("frame.no-signal"))) + capWrap(cap, where);
      case "magazine": {
        const issue = `${T("frame.no")} ${rnd.int(1, 60)}` + (date?.trim() ? " · " + date.trim() : "");
        return over(deco("mg-mast", label ?? T("frame.notebook")) + deco("mg-issue", issue) + `<span class="mg-code" aria-hidden="true"><span class="bp-code"></span></span>`)
          + (!cap && !place?.trim() ? "" : `<figcaption>${cap}${place?.trim() ? `<span class="ph-where">${text(place)}</span>` : ""}</figcaption>`);
      }
      case "gazette": {
        const line = `${T("frame.extra")} · ` + (date?.trim() ? date.trim() + " · " : "") + T("frame.price-one-taka");
        return "<figcaption>" + deco("gz-mast", label ?? T("frame.the-daily-notebook")) + deco("gz-line", line) + cap
          + (place?.trim() ? `<span class="ph-where">${text(place)}</span>` : "") + "</figcaption>" + zoom + `<span class="np-lines gz-lines" aria-hidden="true"></span>`;
      }
      case "washi":
        return `<span class="wa wa-a" aria-hidden="true"></span><span class="wa wa-b" aria-hidden="true"></span>` + zoom + capWrap(cap, where);
      default:
        return zoom + capWrap(cap, where);
    }
  }

  private single(layout: "photo" | "wide", a: Arg[]) {
    const file = get(a, "src", 0) ?? "";
    const p = this.input.photo(file);
    if (!p) return this.missing(file);
    const alt = get(a, "alt", 1) ?? "";
    const frame = this.frame(a, "none");
    let classes = "";
    if (layout === "photo") {
      const side = get(a, "side")?.toLowerCase();
      const size = { small: "s", medium: "m", large: "l" }[get(a, "size")?.toLowerCase() ?? ""] ?? get(a, "size")?.toLowerCase() ?? (side ? "s" : "m");
      classes = ` ph-${size}` + (side ? ` ph-side ph-${side}` : "");
    }
    const extra = frame === "torn" ? ";" + tornEdge(this.input.folder + "/" + file, 7) : frame === "newspaper" ? ";" + tornEdge(this.input.folder + "/" + file + "/np", 4) : "";
    const inside = this.inside(frame, p, file, this.zoom(p, alt), get(a, "caption", 2), get(a, "place"), get(a, "date"), get(a, "label"), get(a, "credit"));
    return `<figure class="ph ph--${layout} f-${frame}${classes}" style="${this.style(p)}${extra}${this.focus(get(a, "focus"))}">${inside}</figure>`;
  }

  private row(layout: string, a: Arg[], content: string | null, fallback: string, extra?: (i: number, n: number) => string, notes = true, after = "") {
    const frame = this.frame(a, fallback);
    const items = photoLines(content);
    if (!items.length) return this.missing("");
    const size = get(a, "size")?.[0] ?? "m";
    const photos = items.map(i => this.input.photo(i.file));
    const sum = photos.reduce((s, p) => s + (p?.aspect ?? 1.5), 0);
    let html = `<figure class="ph ph--${layout} f-${frame} ph-${size}"><div class="ph-row" style="--sum:${num(sum, 3)}">`;
    items.forEach((it, i) => {
      const p = photos[i];
      html += p ? this.item(p, it.alt, notes ? it.note : null, (extra?.(i, items.length) ?? "") + this.focus(it.focus)) : this.missing(it.file);
    });
    return html + after + "</div>" + this.caption(get(a, "caption", 0), get(a, "place"), get(a, "date"), get(a, "credit")) + "</figure>";
  }

  private story(a: Arg[], content: string | null) {
    const frame = this.frame(a, "none");
    let html = `<div class="ph ph--story f-${frame}">`;
    for (const s of storySteps(content)) {
      const p = this.input.photo(s.file);
      html += `<section class="st-step"><div class="st-media ph-item" style="${p ? this.style(p) + this.focus(s.focus) : ""}">${p ? this.zoom(p, s.alt) : this.missing(s.file)}${this.caption(undefined, undefined, undefined, get(a, "credit"))}</div><div class="st-text">${md(s.text)}</div></section>`;
    }
    return html + "</div>";
  }

  private booth(a: Arg[], content: string | null) {
    const size = get(a, "size")?.[0] ?? "m";
    const items = photoLines(content);
    const foot = plain(get(a, "place"), get(a, "date"));
    let html = `<figure class="ph ph--booth f-none ph-${size}"><div class="ph-row">`;
    for (let i = 0; i < items.length; i += 4) {
      html += `<div class="bt-strip">`;
      for (const it of items.slice(i, i + 4)) {
        const p = this.input.photo(it.file);
        html += p ? this.item(p, it.alt, null, this.focus(it.focus)) : this.missing(it.file);
      }
      html += `<span class="bt-foot">${foot}</span></div>`;
    }
    return html + "</div>" + this.caption(get(a, "caption", 0), undefined, undefined, get(a, "credit")) + "</figure>";
  }

  private moment(a: Arg[]) {
    const title = get(a, "title", 0) ?? "";
    const date = get(a, "date", 1), time = get(a, "time", 2), place = get(a, "place", 3), file = get(a, "photo", 4), look = get(a, "look", 6)?.toLowerCase();
    const alt = get(a, "alt", 5) ?? "";
    const asked = get(a, "frame", 8)?.trim().toLowerCase();
    const frame = asked ? MOODS[asked] ?? asked : null;
    const wide = !!frame && MOMENT_WIDE.includes(frame);
    const when = [date, time].filter(Boolean).join(" · ");
    const p = file ? this.input.photo(file) : null;
    const placeSpan = (pl: string) => `<span class="moment-place">${icon("i-pin")}${text(pl)}</span>`;
    let html = `<div class="moment"${look ? ` data-look="${look}"` : ""}${wide ? " data-wide" : ""}><header class="moment-head">`;
    if (when) html += `<p class="moment-date">${text(when)}</p>`;
    html += `<h2 class="moment-h">${text(title)}</h2>`;
    if ((!file || (frame && !wide)) && place) html += placeSpan(place);
    html += "</header>";
    if (file && frame) {
      // In a frame: the frame dresses it, the look only places it (src/Photos/Moments.cs).
      if (!p) return html + `<figure class="moment-frame">${this.missing(file)}</figure></div>`;
      const extra = frame === "torn" ? ";" + tornEdge(this.input.folder + "/" + file, 7) : "";
      const inside = this.inside(frame, p, file, this.zoom(p, alt), get(a, "caption"), wide ? place : undefined, wide ? date : undefined, undefined, get(a, "credit"));
      html += `<figure class="moment-frame ph ph--photo f-${frame} ph-m" style="${this.style(p)}${extra}${this.focus(get(a, "focus", 9))}">${inside}</figure>`;
    } else if (file) {
      const cap = get(a, "caption")?.trim() ? `<span class="ph-cap">${text(get(a, "caption")!)}</span>` : "";
      const fig = cap || place || get(a, "credit")?.trim()
        ? `<figcaption>${cap}${place ? placeSpan(place) : ""}${this.credit(get(a, "credit"))}</figcaption>` : "";
      html += p
        ? `<figure class="moment-photo" style="${this.style(p)}${this.focus(get(a, "focus", 9))}">${this.zoom(p, alt)}${fig}</figure>`
        : `<figure class="moment-photo">${this.missing(file)}</figure>`;
    }
    return html + "</div>";
  }

  private block(s: Shortcode): string {
    const a = s.args, c = s.content ?? "";
    const T = (k: string) => this.T(k);
    switch (s.name) {
      case "tldr":
        return `<div class="blk blk-tldr"><p class="tldr-h">${esc(get(a, "title", 0) ?? T("block.in-short"))}</p><div class="blk-prose">${md(c)}</div></div>`;
      case "timeline":
        return `<ol class="blk blk-timeline">` + sections(c).filter(x => x.head !== null).map(x => {
          const p = splitPipe(x.head!, 2);
          const [when, what] = p.length > 1 ? p : ["", p[0]];
          return `<li><span class="tl-when">${esc(when)}</span><p class="tl-what">${inline(what)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "steps":
        return `<ol class="blk blk-steps">` + sections(c).filter(x => x.head !== null).map(x => {
          let head = x.head!;
          const done = /^\[x\]/i.test(head);
          if (done) head = head.slice(3).trim();
          return `<li class="${done ? "is-done" : ""}"><p class="step-h">${inline(head)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "proscons": {
        const secs = sections(c).filter(x => x.head !== null);
        return `<div class="blk blk-pc" style="--cols:${Math.max(1, secs.length)}">` + secs.map((x, i) =>
          `<div class="${secs.length === 2 ? (i === 0 ? "pc-pro" : "pc-con") : "pc-col"}"><p class="pc-h">${inline(x.head)}</p><div class="blk-prose">${md(x.body)}</div></div>`).join("") + "</div>";
      }
      case "elevation": {
        const unit = parseUnit(get(a, "unit"));
        const parsed = parseElevation(c);
        if (!unit) return `<div class="hs-missing">elevation: unit="${esc(get(a, "unit") ?? "")}" should be ft or m.</div>`;
        if ("error" in parsed) return `<div class="hs-missing">${esc(parsed.error)}</div>`;
        const peak = Math.max(...parsed.points.map(p => p.value));
        const dig = (s: string) => this.input.lang === "bn" ? s.replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]) : s;
        // The writer's short note rides small inside the graph, right of
        // the red steep segment; no angle, nothing generated.
        const svg = elevationSvg(parsed.points, unit, {
          height: `${grouped(peak, dig)} ${T(unit === "ft" ? "block.elevation-ft" : "block.elevation-m")}`,
          floors: T("block.elevation-floors").replace("{floors}", dig(String(floorsFor(peak, unit)))),
          building: T("block.elevation-building").replace("{floors}", dig(String(BUILDING_FLOORS))),
          note: get(a, "note") ?? undefined,
        });
        const title = get(a, "title", 0);
        return `<div class="blk blk-elevation">${title ? `<p class="elev-title">${esc(title)}</p>` : ""}${svg}</div>`;
      }
      case "stats":
        return `<dl class="blk blk-stats">` + lines(c).map(l => {
          const p = splitPipe(l, 3);
          return `<div><dt>${inline(p[1] ?? "")}</dt><dd>${esc(p[0])}</dd>${p.length > 2 ? `<p class="stat-note">${inline(p[2])}</p>` : ""}</div>`;
        }).join("") + "</dl>";
      case "receipt": {
        let h = `<div class="blk blk-receipt"><div class="rc-paper"><p class="rc-shop">${esc(get(a, "title", 0) ?? T("block.what-it-cost"))}</p>`;
        const date = get(a, "date");
        if (date) h += `<p class="rc-date">${esc(date)}</p>`;
        h += `<dl class="rc-lines">` + facts(c).map(([k, v]) =>
          `<div${/^total$/i.test(k) || k === "মোট" ? ` class="rc-total"` : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("") + "</dl>";
        return h + `<p class="rc-foot">${esc(get(a, "footer") ?? T("block.thank-you-come-again"))}</p></div></div>`;
      }
      case "glossary":
        return `<div class="blk blk-gloss"><p class="gloss-h"><span class="hand">${esc(get(a, "title", 0) ?? T("block.words-in-this-post"))}</span></p><dl>`
          + facts(c).map(([k, v]) => `<div><dt lang="en">${esc(k)}</dt><dd>${inline(v)}</dd></div>`).join("") + "</dl></div>";
      case "flashcard":
        return `<details class="blk blk-flash"><summary><span class="flash-q">${inline(get(a, "q", 0) ?? "?")}</span><span class="flash-hint">${T("block.tap-for-the-answer")}</span></summary><div class="flash-a blk-prose">${md(c)}</div></details>`;
      case "ticket": {
        const sev = (get(a, "severity") ?? "medium").toLowerCase();
        const st = get(a, "status");
        return `<div class="blk blk-ticket sev--${esc(sev)}"><div class="tk-head"><span class="tk-id">${esc(get(a, "id") ?? "BUG")}</span><span class="tk-sev">${esc(sev)}</span>${st ? `<span class="tk-status">${esc(st)}</span>` : ""}</div>`
          + `<p class="tk-title">${inline(get(a, "title", 0) ?? "")}</p><dl class="tk-body">`
          + sections(c).filter(x => x.head !== null).map(x => `<div><dt>${esc(x.head)}</dt><dd>${md(x.body)}</dd></div>`).join("") + "</dl></div>";
      }
      case "messages": {
        const title = get(a, "title", 0) ?? "";
        return `<div class="blk blk-msgs"><p class="msgs-top"><span class="msgs-avatar" aria-hidden="true">${esc((title || "?")[0].toUpperCase())}</span>${esc(title)}</p><div class="msgs-list">`
          + sections(c).filter(x => x.head !== null).map(x => {
            const [who, ...rest] = x.head!.split(" ");
            const me = /^me$/i.test(who) || who === "আমি";
            return `<div class="msg ${me ? "is-me" : "is-them"}"><div class="msg-text">${inline(x.body)}</div><span class="msg-time">${esc(rest.join(" "))}${me ? " ✓✓" : ""}</span></div>`;
          }).join("") + "</div></div>";
      }
      case "keys": {
        const combo = get(a, "keys", 0) ?? c.trim();
        return `<span class="blk-keys">${combo.split("+").map(k => k.trim()).filter(Boolean).map(k => `<kbd>${esc(k)}</kbd>`).join(`<span aria-hidden="true">+</span>`)}</span>`;
      }
      case "quote": {
        const by = get(a, "by", 0) ?? "", src = get(a, "source") ?? "";
        return `<div class="blk blk-quote"><blockquote>${md(c)}</blockquote>` + (by ? `<p class="quote-by">— ${esc(by)}${src ? `, <cite>${esc(src)}</cite>` : ""}</p>` : "") + "</div>";
      }
      case "divider": {
        const looks = ["stars", "wave", "pen", "stitch", "scissors", "holes", "torn", "ledger", "fleuron", "trail", "label", "fade"];
        let look = (get(a, "look", 0) ?? "stars").toLowerCase();
        if (!looks.includes(look)) look = "stars";
        const t = get(a, "text", 1) ?? (c.trim() || undefined);
        if (look === "label" && !t) look = "fade";
        const mark = look === "stars" ? `<span class="rule-mark" aria-hidden="true">✻ ✻ ✻</span>`
          : look === "fleuron" ? `<span class="rule-mark" aria-hidden="true">❦</span>`
          : look === "scissors" ? `<span class="rule-mark" aria-hidden="true">✂</span>`
          : look === "trail" ? `<span class="rule-mark" aria-hidden="true">${icon("i-pin")}</span>`
          : look === "label" ? `<span class="rule-mark">${inline(t)}</span>` : "";
        return `<div class="blk blk-rule rule--${look}" role="separator">${mark}</div>`;
      }
      default: {
        const html = renderBlock(s.name, s.args, s.content, { T, author: this.input.author ?? "" });
        if (html !== null) return html;
        return `<div class="hs-other"><b>${esc(s.name)}</b> ${esc(s.args.map(x => (x.key ? `${x.key}=` : "") + x.value).join(" ")).slice(0, 120)}</div>`;
      }
    }
  }

  shortcode(s: Shortcode): string {
    const a = s.args;
    switch (s.name) {
      case "photo": return this.single("photo", a);
      case "wide": return this.single("wide", a);
      case "pair": case "grid": return this.row(s.name, a, s.content, "none");
      case "scatter": return this.row("scatter", a, s.content, "deckle");
      case "story": return this.story(a, s.content);
      case "booth": return this.booth(a, s.content);
      case "mosaic": {
        const cells: Record<number, [number, number][]> = {
          2: [[3, 2], [3, 2]], 3: [[4, 2], [2, 1], [2, 1]], 4: [[2, 2], [2, 2], [2, 1], [2, 1]],
          5: [[3, 2], [3, 1], [3, 1], [3, 1], [3, 1]], 6: [[4, 2], [2, 1], [2, 1], [2, 1], [2, 1], [2, 1]],
        };
        return this.row("mosaic", a, s.content, "none", (i, n) => {
          const [c, r] = cells[n]?.[i] ?? (i % 5 === 0 ? [4, 2] : [2, 1]);
          return `;--c:${c};--r:${r}`;
        }, false);
      }
      case "stack": {
        const n = photoLines(s.content).length;
        const str = this.input.strings;
        const label = ((n === 1 && str["photo.stack.count.one"]) || str["photo.stack.count"] || "{n}").replace("{n}", this.digits(n));
        return this.row("stack", a, s.content, "none", (i, n) => {
          const rest = i === 0 ? -1.5 : (i % 2 === 0 ? 1 : -1) * (3 + (i * 7 % 6));
          const spread = n === 1 ? 0 : (i - (n - 1) / 2) * Math.min(42, 150 / n);
          return `;--z:${n - i};--rot:${num(rest, 1)}deg;--tx:${(i % 3 - 1) * 6}px;--ty:${i * 3}px;--spread:${num(spread, 1)}%`;
        }, false, deco("ph-count", label));
      }
      case "collage": {
        const L: Record<number, number[][]> = {
          2: [[2, 6, 54, 86, -3], [44, 10, 54, 84, 2.5]],
          3: [[2, 8, 50, 80, -3], [48, 0, 48, 50, 3], [50, 48, 46, 50, -2]],
          4: [[2, 3, 46, 48, -3], [50, 0, 46, 46, 2.5], [4, 50, 44, 48, 2], [48, 48, 48, 50, -2]],
          5: [[1, 2, 38, 48, -3], [36, 0, 30, 40, 2], [64, 4, 35, 46, -2], [6, 50, 44, 48, 2], [46, 44, 50, 54, -1.5]],
          6: [[1, 2, 34, 46, -3], [33, 0, 34, 42, 2], [66, 4, 33, 44, -2], [2, 50, 32, 48, 2], [32, 46, 36, 52, -1], [66, 50, 33, 46, 3]],
        };
        return this.row("collage", a, s.content, "none", (i, n) => {
          const [x, y, w, h, r] = L[Math.min(6, Math.max(2, n))]?.[i] ?? [0, 0, 40, 40, 0];
          return `;--x:${x}%;--y:${y}%;--cw:${w}%;--ch:${h}%;--rot:${r}deg;--z:${i + 1}`;
        }, false);
      }
      case "moment": return this.moment(a);
      default: return this.block(s);
    }
  }

  digits(n: number) { return this.input.lang === "bn" ? String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]) : String(n); }

  /**
   * The post's body, Markdown and shortcodes, as the site's HTML. Each top-level element
   * carries data-line: the line of the body it came from, so the preview can follow the cursor.
   */
  body(): string {
    const src = this.input.body;
    const lineOf = (offset: number) => src.slice(0, offset).split("\n").length - 1;
    const codes = findAll(src);
    const html: string[] = [];
    // The text marked reads (shortcodes swapped for tokens), and for each of its lines the body line it came from.
    let out = "";
    const map: number[] = [0];
    /** Appends body text that starts on body line l: each new line of it maps one line further on. */
    const add = (text: string, l: number) => {
      for (const ch of text) if (ch === "\n") map.push(++l);
      out += text;
    };
    /** Appends glue whose new lines all map to body line l. */
    const glue = (text: string, l: number) => {
      for (const ch of text) if (ch === "\n") map.push(l);
      out += text;
    };
    let at = 0;
    for (const s of codes) {
      add(src.slice(at, s.from), lineOf(at));
      const lineStart = src.lastIndexOf("\n", s.from - 1) + 1;
      const lineEnd = src.indexOf("\n", s.to);
      const alone = !src.slice(lineStart, s.from).trim() && !src.slice(s.to, lineEnd < 0 ? undefined : lineEnd).trim();
      const token = `HSCODE${html.length}X`;
      html.push(this.safe(s));
      if (alone) {
        glue("\n\n", lineOf(s.from));
        out += token;
        glue("\n\n", lineOf(s.to));
      } else out += token;
      at = s.to;
    }
    add(src.slice(at), lineOf(at));

    const tokens = marked.lexer(out, { gfm: true });
    let line = 0, result = "";
    for (const t of tokens) {
      const startLine = line;
      line += (t.raw.match(/\n/g) ?? []).length;
      if (t.type === "space") continue;
      let chunk = headingIds(marked.parser(Object.assign([t], { links: tokens.links }) as typeof tokens, { gfm: true }));
      chunk = chunk.replace(/<p>HSCODE(\d+)X<\/p>/g, (_, i) => html[+i]).replace(/HSCODE(\d+)X/g, (_, i) => html[+i]);
      const n = map[Math.min(startLine, map.length - 1)] ?? 0;
      result += chunk.replace(/^(\s*<[a-zA-Z][^>]*?)(\s*\/?>)/, `$1 data-line="${n}"$2`);
    }
    return wrapMoments(result, this.input.seed ?? "");
  }

  private safe(s: Shortcode) {
    try { return this.shortcode(s); } catch (e) { return `<div class="hs-missing">${esc(s.name)}: ${esc(String(e))}</div>`; }
  }
}

function lines(c: string) { return c.replace(/\r/g, "").split("\n").map(l => l.trimEnd()).filter(l => l.trim()); }

function facts(c: string): [string, string][] {
  return lines(c).map(l => {
    const m = /^\s*([^:\n]{1,40}?)\s*:\s+(.*)$/.exec(l);
    return m ? [m[1].trim(), m[2].trim()] as [string, string] : ["", l.trim()] as [string, string];
  });
}

/**
 * Each moment and everything under it, up to the next moment or chapter heading,
 * in a <section class="leg leg--look"> (Moments.Wrap). A chapter (##, not a
 * moment's own heading) ends the leg: in a novel the next chapter must not be
 * swallowed into the moment, or it loses the chapter-opener style.
 */
const LOOKS = ["polaroid", "split", "full", "taped"];
/** The frames a moment's photo can take, and the ones too wide for split and taped (src/Photos/Moments.cs). */
export const MOMENT_FRAMES = ["boarding-pass", "postcard", "window", "deckle", "corners", "washi", "matted", "torn", "ambient"];
export const MOMENT_WIDE = ["boarding-pass", "postcard"];

/** The looks in the order this post takes them: shuffled by its address (Moments.Order). */
export function lookOrder(seed: string): string[] {
  const r = new Seeded(seed);
  const keys = LOOKS.map(() => r.real());
  return LOOKS.map((_, i) => i).sort((x, y) => keys[x] - keys[y]).map(i => LOOKS[i]);
}

/** Each moment's look: its own, or the next in the post's order that differs from the one before and fits its frame (Moments.LooksFor). */
export function looksFor(moments: { look: string | null; wide: boolean }[], seed: string): string[] {
  const order = lookOrder(seed);
  const out: string[] = [];
  let k = 0;
  let prev: string | null = null;
  for (const m of moments) {
    let look = m.look;
    for (let t = 0; !look && t < order.length; t++) {
      const c = order[(k + t) % order.length];
      if (c === prev || (m.wide && (c === "split" || c === "taped"))) continue;
      look = c;
      k += t + 1;
    }
    look ??= m.wide ? "polaroid" : order[k++ % order.length];
    out.push(look);
    prev = look;
  }
  return out;
}

export function wrapMoments(html: string, seed = ""): string {
  const re = /<div class="moment"(?: data-look="([a-z]+)")?( data-wide)?(?: data-line="\d+")?>/g;
  const starts = [...html.matchAll(re)];
  if (!starts.length) return html;
  const looks = looksFor(starts.map(m => ({ look: m[1] ?? null, wide: !!m[2] })), seed);
  let out = html.slice(0, starts[0].index);
  starts.forEach((m, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].index! : html.length;
    const look = looks[i];
    const part = html.slice(m.index, end);
    const head = part.indexOf("</header>") + "</header>".length;
    const split = part.startsWith(`<figure class="moment-`, head)
      ? part.indexOf("</figure></div>", head) + "</figure></div>".length
      : head + "</div>".length;
    const rest = part.slice(split);
    const chapter = rest.search(/<h2(?![^>]*class="[^"]*moment-h)[^>]*>/);
    const legBody = chapter >= 0 ? rest.slice(0, chapter) : rest;
    const after = chapter >= 0 ? rest.slice(chapter) : "";
    out += `<section class="leg leg--${look}">` + part.slice(0, split) + `<div class="leg-body">` + legBody + "</div></section>" + after;
  });
  return out;
}
