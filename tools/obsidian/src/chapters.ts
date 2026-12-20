// A novel's chapters: the ## headings in the body, outside code fences.
// One parser for check, dashboard and preview, so they never disagree about
// how many chapters a post has. Pure — no Obsidian API — so tests can use it.

export interface Chapter {
  /** Heading words, without the {#id}. */
  title: string;
  /** The {#chapter-1} id, when the heading carries one at its end. */
  id?: string;
  /** Offset of the heading line in the body. */
  at: number;
}

/** Blank out fenced code (``` or ~~~), keeping offsets and line breaks. */
export function withoutFences(body: string): string {
  const lines = body.split("\n");
  let fence: string | null = null;
  return lines.map(line => {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (m) {
      if (fence === null) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
      return " ".repeat(line.length);
    }
    return fence ? " ".repeat(line.length) : line;
  }).join("\n");
}

/** Every ## chapter heading in a post body, in order. */
export function chaptersOf(body: string): Chapter[] {
  const prose = withoutFences(body);
  const out: Chapter[] = [];
  for (const m of prose.matchAll(/^\s{0,3}##\s+(.+?)\s*$/gm)) {
    const raw = m[1].trim();
    const id = /\{#([A-Za-z0-9_-]+)\}\s*$/.exec(raw)?.[1];
    const title = raw.replace(/\s*\{#[^}]*\}\s*$/, "").trim();
    if (title) out.push({ title, id, at: m.index ?? 0 });
  }
  return out;
}

/** Is this front matter a novel? (Story: novel, any case.) */
export function isNovel(fm: Record<string, unknown>): boolean {
  return String(fm.Story ?? "").trim().toLowerCase() === "novel";
}

/**
 * Front matter Obsidian couldn't read: the file starts with YAML lines but
 * no opening ---, so fm arrived empty and the YAML is sitting in the body.
 * Every post in the repo opens with ---; the site and Obsidian both parse
 * that form. Writing properties into such a file would add a second block
 * and leave the old lines as body text, so callers must refuse.
 */
export function unrecognisedFrontMatter(fm: Record<string, unknown>, body: string): boolean {
  if (Object.keys(fm).length || body.startsWith("---")) return false;
  const yamlLines = body.split("\n").slice(0, 20)
    .filter(l => /^(Title|Description|Published|Topic|Tags|Photos|CoverPhoto|CoverAlt|CoverCredit|CoverDepicts|PilePhotos|Place|When|Story|Draft):/.test(l)).length;
  return yamlLines >= 2;
}
