// A novel's chapters: the ## headings in the body, outside code fences.
// One parser for check, dashboard and preview, so they never disagree about
// how many chapters a post has. Pure — no Obsidian API — so tests can use it.

export interface Chapter {
  /** Heading words, without any {#id}. */
  title: string;
  /** The chapter's link id: an explicit {#id} if written, else generated. */
  id: string;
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
  const found: { title: string; explicit?: string; at: number }[] = [];
  for (const m of prose.matchAll(/^\s{0,3}##\s+(.+?)\s*$/gm)) {
    const raw = m[1].trim();
    const explicit = /\{#([A-Za-z0-9_-]+)\}\s*$/.exec(raw)?.[1];
    const title = raw.replace(/\s*\{#[^}]*\}\s*$/, "").trim();
    if (title) found.push({ title, explicit, at: m.index ?? 0 });
  }
  const ids = resolveChapterIds(found);
  return found.map((c, i) => ({ title: c.title, id: ids[i], at: c.at }));
}

/** A prologue chapter: its title starts with ভূমিকা or Prologue. */
export function isPrologue(title: string): boolean {
  return /^ভূমিকা/.test(title.trim()) || /^prologue\b/i.test(title.trim());
}

/**
 * The link id of every chapter, in order — the same rule the site uses
 * (Writing.NovelChapters), so preview pills jump where the site's do.
 * The author writes only `## অধ্যায় ১ — …`: a ভূমিকা/Prologue chapter is
 * `prologue`, the rest are `chapter-1`, `chapter-2`, … counting only
 * non-prologue chapters. An explicit {#custom} is honoured as written,
 * and generated ids step around every explicit id already in use.
 */
export function resolveChapterIds(chapters: { title: string; explicit?: string }[]): string[] {
  const taken = new Set(chapters.map(c => c.explicit).filter(Boolean) as string[]);
  const used = new Set<string>();
  let n = 0;
  return chapters.map(c => {
    if (c.explicit) { used.add(c.explicit); return c.explicit; }
    let id: string;
    if (isPrologue(c.title)) {
      id = "prologue";
      for (let k = 2; taken.has(id) || used.has(id); k++) id = `prologue-${k}`;
    } else {
      do { id = `chapter-${++n}`; } while (taken.has(id) || used.has(id));
    }
    used.add(id);
    return id;
  });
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
