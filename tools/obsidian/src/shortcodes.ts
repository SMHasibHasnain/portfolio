// Reading <?! ... ?> shortcodes out of a post, the way Statiq does:
//   <?! name positional key="value" /?>             closes itself
//   <?! name ... ?> content <?!/ name ?>             wraps content
import { formatFocus, isFocusField, parseFocusField } from "./focuscrop.ts";

export interface Arg { key: string; value: string }

export interface Shortcode {
  name: string;
  args: Arg[];
  /** What sits between the opening and closing tags; null for one that closes itself. */
  content: string | null;
  /** The whole thing, opening tag to closing tag, as offsets into the text. */
  from: number;
  to: number;
  /** Where the opening tag ends. */
  openTo: number;
}

export const TAG = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
const ARG = /\s*(?:([A-Za-z][\w-]*)=)?(?:"([^"]*)"|([^\s"]+))/g;

export function parseArgs(raw: string): Arg[] {
  const s = raw.replace(/\/\s*$/, "");
  const out: Arg[] = [];
  ARG.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ARG.exec(s))) {
    if (!m[0].trim()) break;
    out.push({ key: (m[1] ?? "").toLowerCase(), value: m[2] ?? m[3] ?? "" });
  }
  return out;
}

/** The shortcodes in a text; nested: also the ones inside another (a photo in a block). */
export function findAll(text: string, nested = false): Shortcode[] {
  const tags: { close: boolean; name: string; raw: string; from: number; to: number }[] = [];
  TAG.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TAG.exec(text))) tags.push({ close: !!m[1], name: m[2], raw: m[3], from: m.index, to: m.index + m[0].length });

  const out: Shortcode[] = [];
  const used = new Set<number>();
  for (let i = 0; i < tags.length; i++) {
    const t = tags[i];
    if (t.close || used.has(i)) continue;
    const self = /\/\s*$/.test(t.raw);
    let close = -1;
    if (!self) {
      for (let j = i + 1; j < tags.length; j++) {
        if (tags[j].close && tags[j].name === t.name && !used.has(j)) { close = j; break; }
        if (!tags[j].close && tags[j].name === t.name) break; // another one opens first: this one has no content
      }
    }
    if (close >= 0) {
      used.add(close);
      const c = tags[close];
      out.push({ name: t.name, args: parseArgs(t.raw), content: text.slice(t.to, c.from).replace(/^\r?\n/, "").replace(/\r?\n$/, ""), from: t.from, to: c.to, openTo: t.to });
    } else {
      out.push({ name: t.name, args: parseArgs(t.raw), content: null, from: t.from, to: t.to, openTo: t.to });
    }
  }
  // Skip anything inside another shortcode (a photo line inside a block is the block's).
  out.sort((a, b) => a.from - b.from);
  if (nested) return out;
  const top: Shortcode[] = [];
  for (const s of out) if (!top.length || s.from >= top[top.length - 1].to) top.push(s);
  return top;
}

/** A keyed value, else the n-th value without a key. */
export function get(args: Arg[], key: string, position = -1): string | undefined {
  const k = args.find(a => a.key === key.toLowerCase());
  if (k && k.value.trim()) return k.value.trim();
  if (position < 0) return undefined;
  const v = args.filter(a => !a.key)[position]?.value;
  return v && v.trim() ? v.trim() : undefined;
}

/**
 * "file | alt | note | focus 30% 20%" lines. The focus field is optional and
 * comes last; a broken one is kept as written so Check the post can flag it.
 */
export function photoLines(content: string | null): { file: string; alt: string; note: string; focus: string }[] {
  return (content ?? "").split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    const [file, alt = "", note = "", field = ""] = splitPipe(l, 4);
    const focus = isFocusField(field) ? formatFocus(parseFocusField(field)) || field : "";
    return { file, alt, note: isFocusField(field) ? note : [note, field].filter(Boolean).join(" | "), focus };
  });
}

export function splitPipe(s: string, max: number): string[] {
  const parts = s.split("|");
  const head = parts.slice(0, max - 1);
  const rest = parts.slice(max - 1);
  return [...head, ...(rest.length ? [rest.join("|")] : [])].map(p => p.trim());
}

/** Story steps: "@ file | alt | focus 30% 20%" then the text. */
export function storySteps(content: string | null): { file: string; alt: string; focus: string; text: string }[] {
  const steps: { file: string; alt: string; focus: string; text: string }[] = [];
  for (const line of (content ?? "").replace(/\r/g, "").split("\n")) {
    if (line.trimStart().startsWith("@")) {
      const [file, alt = "", field = ""] = splitPipe(line.trimStart().slice(1).trim(), 3);
      const focus = isFocusField(field) ? formatFocus(parseFocusField(field)) || field : "";
      steps.push({ file, alt, focus, text: "" });
    } else if (steps.length) steps[steps.length - 1].text += line + "\n";
  }
  return steps;
}

/** Sections that start with "@ head". Text before the first is a section with no head. */
export function sections(content: string | null): { head: string | null; body: string }[] {
  const out: { head: string | null; body: string }[] = [];
  let head: string | null = null, body: string[] = [], started = false;
  for (const line of (content ?? "").replace(/\r/g, "").split("\n")) {
    if (line.startsWith("@ ") || line === "@") {
      if (started || body.join("\n").trim()) out.push({ head, body: body.join("\n").trim() });
      head = line.length > 1 ? line.slice(2).trim() : "";
      body = [];
      started = true;
    } else body.push(line);
  }
  if (started || body.join("\n").trim()) out.push({ head, body: body.join("\n").trim() });
  return out;
}

/** Writes an argument back, quoted. */
export const quote = (s: string) => `"${s.replace(/"/g, "”")}"`;
