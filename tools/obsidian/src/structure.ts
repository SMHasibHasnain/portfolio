// Post structure: a post cut into top-level pieces (heading, paragraph,
// photo, block, moment …) so they can be reordered by dragging cards.
// Pure and testable — main.ts holds the modal; this only cuts and rejoins.
//
// Lossless by construction: every segment keeps its exact source text,
// including the blank lines after it, and the front matter (plus the blank
// lines before the first piece) is a fixed head. Joining in the original
// order gives the file back byte for byte. Only when the order changes are
// the joins tidied to one blank line between pieces, so a piece that used
// to sit at the end doesn't glue itself to its new neighbour.
//
// A moment segment is the moment shortcode plus everything under it up to
// the next moment or the next ## chapter heading — the site's own model
// (each moment wraps what follows, but a novel chapter ends the leg).
// So paragraphs, photos and blocks written under a moment travel with it,
// and dragging a moment never drags the following chapter with it.
//
// In a novel (Story: novel) a ## chapter is itself a segment: the heading
// plus everything under it up to the next ##. Dragging a chapter card moves
// the whole chapter — a heading can never be torn from its prose, and a
// moment can never be dragged into another chapter by accident. The price
// is that pieces inside a chapter aren't reordered here; they move by hand
// in the editor, where the chapter around them is visible.

export type SegmentKind =
  | "heading" | "chapter" | "paragraph" | "list" | "code" | "table" | "quote"
  | "divider" | "photo" | "block" | "moment" | "html";

export interface Segment {
  /** Stable within one parse; the modal reorders by these. */
  id: number;
  kind: SegmentKind;
  /** Card title: heading words, moment title + date, block name … */
  label: string;
  /** First readable words, for the card's second line. */
  snippet: string;
  /** Photo file name for a thumbnail, when the piece has one. */
  photo?: string;
  /** Heading level (1–6) for heading segments; 2 is a novel chapter. */
  level?: number;
  /** Exact source, trailing blank lines included. */
  text: string;
}

export interface Structure {
  /** Front matter and leading blank lines; never moves. */
  head: string;
  segments: Segment[];
}

const PHOTO_LAYOUTS = new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);

interface Line { text: string; from: number; to: number } // to: after the \n

function linesOf(body: string): Line[] {
  const out: Line[] = [];
  let pos = 0;
  for (const part of body.split("\n")) {
    const to = Math.min(body.length, pos + part.length + 1);
    out.push({ text: part, from: pos, to });
    pos = to;
  }
  if (body.endsWith("\n") || body === "") out.pop();
  return out;
}

const blank = (l: Line) => !l.text.trim();
const fenceStart = (l: Line) => /^\s{0,3}(```+|~~~+)/.exec(l.text);
const heading = (l: Line) => /^\s{0,3}(#{1,6})\s+(.*)$/.exec(l.text);
const divider = (l: Line) => /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(l.text);
const listItem = (l: Line) => /^\s*(?:[-*+]|\d{1,9}[.)])\s+/.test(l.text);
const quoteLine = (l: Line) => /^\s{0,3}>/.test(l.text);
const tableRow = (l: Line) => /^\s*\|.*\|\s*$/.test(l.text) || /^\s*[^|]+\|[^|]+\s*$/.test(l.text);
const tableSep = (l: Line) => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(l.text) && l.text.includes("-");
const htmlStart = (l: Line) => /^\s{0,3}<\/?[A-Za-z][^>]*>?/.test(l.text) && !/^\s{0,3}<\?!/.test(l.text);
const indented = (l: Line) => /^(?: {4}|\t)/.test(l.text);

/** A shortcode tag starting this line (after indent): name, and whether it closes. */
function tagAt(l: Line): { name: string; close: boolean } | null {
  const m = /^\s{0,3}<\?!(\/?)\s*([a-z][a-z-]*)/.exec(l.text);
  return m ? { name: m[2], close: !!m[1] } : null;
}

/** Where a shortcode starting at line i ends (line index, exclusive), or -1
 *  when it doesn't stand alone (words before/after it on its lines). */
function shortcodeEnd(lines: Line[], i: number): number {
  const first = lines[i].text;
  const open = /<\?!/.exec(first);
  if (!open || first.slice(0, open.index).trim()) return -1;
  // Walk tags from here, tracking nesting of the same name, like shortcodes.ts.
  const name = tagAt(lines[i])!.name;
  let depth = 0;
  for (let j = i; j < lines.length; j++) {
    const tags = [...lines[j].text.matchAll(/<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g)];
    for (const t of tags) {
      if (t[2] !== name) continue;
      const self = /\/\s*$/.test(t[3]);
      if (t[1]) depth--;
      else if (!self) depth++;
      if (depth <= 0) {
        // Stands alone only if nothing but space follows the closing tag.
        const after = lines[j].text.slice((t.index ?? 0) + t[0].length);
        return after.trim() ? -1 : j + 1;
      }
    }
    // Opening tag not closed on this line and no tag at all: content lines.
    if (j === i && !tags.length) {
      // Opening tag spans lines; keep scanning for its ?>.
      continue;
    }
  }
  return lines.length; // never closed: the rest of the post is its content
}

/** Readable words from markdown, for card labels. */
function words(s: string, max = 80): string {
  const t = s
    .replace(/<\?![\s\S]*?\?>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`_~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

/** key="value" / first positional from a shortcode's opening tag. */
function argOf(text: string, key: string): string | undefined {
  const open = /<\?![^>]*?\?>/.exec(text)?.[0] ?? "";
  const m = new RegExp(`\\b${key}="([^"]*)"`).exec(open) ?? new RegExp(`\\b${key}=(\\S+)`).exec(open);
  return m?.[1];
}
function titleOf(text: string): string | undefined {
  const open = /<\?!\s*[a-z-]+\s+"([^"]+)"/.exec(text);
  return open?.[1];
}
/** First photo file named in a shortcode: photo=, a positional, or a content line. */
function photoOf(text: string): string | undefined {
  const named = argOf(text, "photo");
  if (named) return named;
  const line = text.split("\n").map(l => l.trim()).find(l => /\.(jpe?g|png|webp|gif|avif)\b/i.test(l) && !l.startsWith("<?!"));
  if (line) return line.split("|")[0].replace(/^@\s*/, "").trim().split(/\s+/)[0];
  const pos = /<\?!\s*[a-z-]+\s+([\w./-]+\.(?:jpe?g|png|webp|gif|avif))\b/i.exec(text);
  return pos?.[1];
}

function describe(kind: SegmentKind, text: string): { label: string; snippet: string; photo?: string; level?: number } {
  const body = text.replace(/\n+$/, "");
  switch (kind) {
    case "heading": {
      const m = /^\s{0,3}(#{1,6})\s+(.*)$/m.exec(body);
      const setext = m ? null : /^(.*)\n(=+|-+)\s*$/.exec(body);
      const level = m ? m[1].length : setext ? (setext[2].startsWith("=") ? 1 : 2) : undefined;
      // A chapter's {#chapter-1} id is for the site's links, not the card.
      const title = words((m?.[2] ?? setext?.[1] ?? body).replace(/\{#[^}]*\}/g, " ")) || "Heading";
      return level === 2
        ? { label: `Chapter — ${title}`, snippet: "", level }
        : { label: title, snippet: "", level };
    }
    case "chapter": {
      const first = body.split("\n")[0] ?? "";
      const title = words(first.replace(/^\s{0,3}##\s+/, "").replace(/\{#[^}]*\}/g, " ")) || "Chapter";
      const rest = body.slice(first.length);
      const count = rest.split(/\s+/).filter(Boolean).length;
      return { label: `Chapter — ${title}`, snippet: count ? `${count} words under it — they travel with the heading` : "", level: 2, photo: photoOf(body) };
    }
    case "moment": {
      const title = titleOf(body) ?? "Moment";
      const date = argOf(body, "date");
      const rest = body.slice(body.indexOf("?>") + 2);
      return {
        label: date ? `${title} · ${date}` : title,
        snippet: words(rest),
        photo: photoOf(body),
      };
    }
    case "photo":
      return { label: "Photo", snippet: words(argOf(body, "alt") ?? body), photo: photoOf(body) };
    case "block": {
      const name = /<\?!\s*([a-z][a-z-]*)/.exec(body)?.[1] ?? "block";
      const title = titleOf(body) ?? argOf(body, "title");
      return { label: title ? `${name} — ${words(title, 50)}` : name, snippet: words(body), photo: photoOf(body) };
    }
    case "code": {
      const lang = /^\s{0,3}(?:```+|~~~+)\s*(\S*)/.exec(body)?.[1];
      return { label: lang ? `Code (${lang})` : "Code", snippet: words(body.split("\n").slice(1).join(" ")) };
    }
    case "list": return { label: "List", snippet: words(body) };
    case "table": return { label: "Table", snippet: words(body.split("\n")[0] ?? "") };
    case "quote": return { label: "Quote", snippet: words(body) };
    case "divider": return { label: "Divider", snippet: "" };
    case "html": return { label: "HTML", snippet: words(body) };
    default: return { label: words(body, 60) || "Paragraph", snippet: words(body) };
  }
}

/** Cut a whole post file into its fixed head and movable segments. */
export function parseStructure(text: string): Structure {
  const fm = /^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/.exec(text);
  let head = fm ? fm[0] : "";
  const body = text.slice(head.length);
  const lines = linesOf(body);

  // Leading blank lines stay with the head, so the first card is real content.
  let start = 0;
  while (start < lines.length && blank(lines[start])) start++;
  if (start) head += body.slice(0, lines[start].from);

  const novel = /^Story:\s*["']?novel["']?\s*$/im.test(head);
  const raw: { kind: SegmentKind; from: number; to: number }[] = [];
  let i = start;
  const push = (kind: SegmentKind, fromLine: number, toLine: number) => {
    // Trailing blank lines belong to the segment before them.
    let end = toLine;
    while (end < lines.length && blank(lines[end])) end++;
    raw.push({ kind, from: lines[fromLine].from, to: end < lines.length ? lines[end].from : body.length });
    return end;
  };

  while (i < lines.length) {
    const l = lines[i];
    const tag = tagAt(l);
    if (tag && !tag.close) {
      const end = shortcodeEnd(lines, i);
      if (end > i) {
        if (tag.name === "moment") {
          // Everything until the next standalone moment or ## chapter is this moment's.
          let j = end;
          while (j < lines.length) {
            const t = tagAt(lines[j]);
            if (t && !t.close && t.name === "moment" && shortcodeEnd(lines, j) > j) break;
            const h = heading(lines[j]);
            if (h && h[1].length === 2) break;
            // A fence may contain a moment being talked about, not used.
            const f = fenceStart(lines[j]);
            if (f) {
              j++;
              while (j < lines.length && !(fenceStart(lines[j])?.[1][0] === f[1][0])) j++;
            }
            j++;
          }
          i = push("moment", i, j);
        } else {
          i = push(PHOTO_LAYOUTS.has(tag.name) ? "photo" : tag.name === "divider" ? "divider" : "block", i, end);
        }
        continue;
      }
    }
    const fence = fenceStart(l);
    if (fence) {
      let j = i + 1;
      while (j < lines.length && fenceStart(lines[j])?.[1][0] !== fence[1][0]) j++;
      i = push("code", i, Math.min(j + 1, lines.length));
      continue;
    }
    const h = heading(l);
    if (h && novel && h[1].length === 2) {
      // The whole chapter: heading to the next ## (fences don't count).
      let j = i + 1;
      while (j < lines.length) {
        const f = fenceStart(lines[j]);
        if (f) {
          j++;
          while (j < lines.length && fenceStart(lines[j])?.[1][0] !== f[1][0]) j++;
          j++;
          continue;
        }
        const next = heading(lines[j]);
        if (next && next[1].length === 2) break;
        j++;
      }
      i = push("chapter", i, j);
      continue;
    }
    if (h) { i = push("heading", i, i + 1); continue; }
    if (divider(l)) { i = push("divider", i, i + 1); continue; }
    if (i + 1 < lines.length && tableRow(l) && tableSep(lines[i + 1])) {
      let j = i + 2;
      while (j < lines.length && tableRow(lines[j]) && !blank(lines[j])) j++;
      i = push("table", i, j);
      continue;
    }
    if (listItem(l)) {
      let j = i + 1;
      const cont = (l: Line) => /^(?: {2,}|\t)/.test(l.text); // wrapped/indented list text
      while (j < lines.length) {
        if (listItem(lines[j]) || cont(lines[j])) { j++; continue; }
        // A blank line inside the list, if more list follows.
        if (blank(lines[j])) {
          let k = j;
          while (k < lines.length && blank(lines[k])) k++;
          if (k < lines.length && (listItem(lines[k]) || cont(lines[k]))) { j = k; continue; }
        }
        break;
      }
      i = push("list", i, j);
      continue;
    }
    if (quoteLine(l)) {
      let j = i + 1;
      while (j < lines.length && (quoteLine(lines[j]) || (!blank(lines[j]) && !heading(lines[j]) && !fenceStart(lines[j])))) j++;
      i = push("quote", i, j);
      continue;
    }
    if (htmlStart(l)) {
      let j = i + 1;
      while (j < lines.length && !blank(lines[j])) j++;
      i = push("html", i, j);
      continue;
    }
    if (indented(l)) {
      let j = i + 1;
      while (j < lines.length && (indented(lines[j]) || blank(lines[j]))) j++;
      i = push("code", i, j);
      continue;
    }
    // Paragraph: until a blank line or a line that starts its own piece.
    // A ===/--- underline makes it a setext heading.
    let j = i + 1;
    let kind: SegmentKind = "paragraph";
    while (j < lines.length && !blank(lines[j])) {
      if (/^\s{0,3}(=+|-+)\s*$/.test(lines[j].text) && j === i + 1) { kind = "heading"; j++; break; }
      if (heading(lines[j]) || fenceStart(lines[j]) || divider(lines[j]) || listItem(lines[j]) || quoteLine(lines[j])) break;
      const t = tagAt(lines[j]);
      if (t && !t.close && shortcodeEnd(lines, j) > j) break;
      if (j + 1 < lines.length && tableRow(lines[j]) && tableSep(lines[j + 1])) break;
      j++;
    }
    i = push(kind, i, j);
  }

  const segments = raw.map((r, id) => {
    const segText = body.slice(r.from, r.to);
    return { id, kind: r.kind, ...describe(r.kind, segText), text: segText };
  });
  return { head, segments };
}

/** Join segments back under the head, in the given id order. Original order
 *  returns the file byte for byte; a new order gets one blank line between
 *  pieces and keeps the file's final newline (or lack of it). */
export function assemble(structure: Structure, order: number[]): string {
  const byId = new Map(structure.segments.map(s => [s.id, s]));
  const picked = order.map(id => byId.get(id)).filter((s): s is Segment => !!s);
  const original = structure.segments.every((s, n) => order[n] === s.id) && order.length === structure.segments.length;
  if (original) return structure.head + picked.map(s => s.text).join("");
  const last = structure.segments[structure.segments.length - 1];
  const finalNewline = !last || /\n$/.test(last.text) ? "\n" : "";
  const cores = picked.map(s => s.text.replace(/\s+$/, ""));
  return structure.head + cores.join("\n\n") + (cores.length ? finalNewline : "");
}

export interface MomentSpans {
  /** Just the moment shortcode itself (heading, date, photo), raw. */
  heading: { from: number; to: number };
  /** The moment segment: it and everything under it, up to the next moment or chapter. */
  whole: { from: number; to: number };
  /** Words written under the moment (0 when there are none). */
  bodyWords: number;
}

/** The two ways a moment can be deleted, by the site's model above: the
 *  heading alone (the words under it stay), or the whole segment. A moment
 *  that isn't a segment (inline, or inside something) has no body to take:
 *  both spans agree. Spans are raw; deletion.ts tidies them to whole lines. */
export function momentSpans(text: string, from: number, to: number): MomentSpans {
  const structure = parseStructure(text);
  let at = structure.head.length;
  for (const seg of structure.segments) {
    const segFrom = at;
    at += seg.text.length;
    if (seg.kind !== "moment" || from < segFrom || from >= at) continue;
    const body = text.slice(to, at).replace(/<\?![\s\S]*?\?>/g, " ");
    return {
      heading: { from, to },
      whole: { from: segFrom, to: at },
      bodyWords: body.split(/\s+/).filter(Boolean).length,
    };
  }
  return { heading: { from, to }, whole: { from, to }, bodyWords: 0 };
}
