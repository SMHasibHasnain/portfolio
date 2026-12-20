// What to look at before a post goes out: things that would stop the site's build, and things
// that make the post worse (no alt text, no cover, photos nobody uses).
import { FRAMES, LAYOUTS, MOMENT_LOOKS } from "./catalog";
import { MOMENT_FRAMES, MOMENT_WIDE } from "./render";
import { findAll, get, photoLines, storySteps } from "./shortcodes";
import { parseFocus } from "./focuscrop";
import { parseElevation, parseUnit } from "./elevation";

export interface Issue {
  /** error stops the build; warn is worth fixing. */
  level: "error" | "warn";
  text: string;
  /** A photo file the issue is about (for a delete button). */
  unused?: string;
  cover?: boolean;
  /** A short word for the list of posts: "no cover", "links" … */
  tag?: string;
  /** The photo it's about (missing, no alt), for the photo library. */
  photo?: string;
  /** An Obsidian embed (![[file]]) that can be turned into a photo: the file and where the embed is in the body. */
  embed?: { name: string; from: number; to: number };
  /** Open Post details focused on this field (no/short/long title or description). */
  fix?: "title" | "description";
  /** Offset into the body, for a "Go" button that jumps to the spot. */
  at?: number;
  /** The issue is in a shortcode at `at`: "Open" shows its ✎ form. */
  edit?: boolean;
  /** The named photo isn't in the folder: offer Add photos. */
  missingPhoto?: boolean;
}

/** What a link inside the site points at. */
export type LinkState = "ok" | "draft" | "missing";

export interface Links {
  /** A path on the site, without the host: /tech/some-post */
  site(path: string): LinkState;
}

const MOODS = Object.fromEntries(FRAMES.filter(f => f.mood).map(f => [f.mood, f.id]));
const COUNTS: Record<string, [number, number]> = { mosaic: [2, 99], stack: [2, 99], booth: [2, 99], collage: [2, 6] };

/** isPost: a tech or life post (projects in work/ describe themselves another way). */
export function check(fm: Record<string, unknown>, body: string, folderFiles: string[], known: Set<string> | null, isPost = true, links?: Links): Issue[] {
  const out: Issue[] = [];
  const err = (text: string, more: Partial<Issue> = {}) => out.push({ level: "error", text, ...more });
  const warn = (text: string, tag: string, more: Partial<Issue> = {}) => out.push({ level: "warn", text, tag, ...more });

  const title = String(fm.Title ?? "").trim();
  const desc = String(fm.Description ?? "").trim();
  if (!title) err("No Title.", { fix: "title" });
  if (!isPost) { /* no Description to check */ }
  else if (!desc) err("No Description: it shows in the lists and on Google.", { fix: "description" });
  else if (desc.length < 50) warn(`The description is short (${desc.length} characters). Around 100–160 reads best on Google.`, "description", { fix: "description" });
  else if (desc.length > 170) warn(`The description is long (${desc.length} characters): Google cuts it after about 160.`, "description", { fix: "description" });

  const have = new Set(folderFiles);
  const used = new Set<string>();
  const need = (file: string, where: string, more: Partial<Issue> = {}) => {
    if (!file) return;
    used.add(file);
    if (!have.has(file)) err(`${where}: "${file}" is not in the photo folder.`, { photo: file, missingPhoto: true, ...more });
  };
  const alt = (a: string | undefined, file: string, where: string, more: Partial<Issue> = {}) => { if (!a || !a.trim()) err(`${where}: "${file}" has no alt text.`, { photo: file, ...more }); };
  // Front matter Obsidian couldn't read: the file starts with YAML lines but no
  // opening ---, so fm arrived empty and the YAML is sitting in the body. The
  // site tolerates this; Obsidian Properties and this plugin don't.
  const yamlLines = body.split("\n").slice(0, 20)
    .filter(l => /^(Title|Description|Published|Topic|Tags|Photos|CoverPhoto|CoverAlt|PilePhotos|Place|When|Story|Draft):/.test(l)).length;
  if (!Object.keys(fm).length && yamlLines >= 2 && !body.startsWith("---"))
    err("Front matter not recognised: the file starts with Title:/Description: lines but no opening ---. Add --- as the very first line, or Obsidian and the plugin see no properties at all.");

  const story = String(fm.Story ?? "").trim().toLowerCase();
  if (story && story !== "novel") err(`Story: "${fm.Story}" — the only story kind is "novel" (chapters, index, reading time).`);
  if (story === "novel") {
    // Chapters are the ## headings, outside code fences.
    const prose = body.replace(/```[\s\S]*?```/g, m => " ".repeat(m.length));
    const chapters = [...prose.matchAll(/^##\s+(.+)$/gm)];
    if (chapters.length < 2)
      warn(`Story: novel, but ${chapters.length === 1 ? "only one chapter" : "no ## chapter headings"}: the chapter index needs at least two ## chapters.`, "chapters");
    const ids = new Set<string>();
    for (const c of chapters) {
      const title = c[1].trim();
      const id = /\{#([A-Za-z0-9_-]+)\}\s*$/.exec(title)?.[1];
      if (!id) warn(`Chapter "${title}" has no {#chapter-N} id: its index link will be #section. Add one, like ## ${title} {#chapter-1}.`, "chapters", { at: c.index });
      else if (ids.has(id)) warn(`Chapter id {#${id}} is used twice: index links will jump to the first.`, "chapters", { at: c.index });
      else ids.add(id);
    }
    if (!String(fm.Place ?? "").trim()) warn("Story: novel, but no Place: it shows under the title with the reading time.", "place");
    if (!String(fm.When ?? "").trim()) warn("Story: novel, but no When: it shows under the title with the reading time.", "when");
  }
  const depicts = (raw: string | undefined, where: string, spot: Partial<Issue>) => {
    if (raw !== undefined && raw.trim().toLowerCase() !== "hasib") err(`${where}: depicts="${raw}" — only depicts="hasib" works (you are in the photo).`, spot);
  };
  const focus = (raw: string | undefined, where: string, spot: Partial<Issue>) => {
    if (raw !== undefined && !parseFocus(raw)) err(`${where}: focus="${raw}" should be two percentages, like focus="30% 20%".`, spot);
  };

  for (const s of findAll(body)) {
    const where = `<?! ${s.name} ?>`;
    const spot: Partial<Issue> = { at: s.from, edit: true };
    if (known && !known.has(s.name)) { err(`${where}: the site has no shortcode called "${s.name}".`, spot); continue; }
    const layout = LAYOUTS.find(l => l.id === s.name);
    if (s.name === "photo" || s.name === "wide") {
      const file = get(s.args, "src", 0) ?? "";
      if (!file) err(`${where}: no file name.`, spot);
      need(file, where, spot);
      alt(get(s.args, "alt", 1), file, where, spot);
      const side = get(s.args, "side");
      if (side && !["left", "right"].includes(side)) err(`${where}: side="${side}" should be left or right.`, spot);
      const size = get(s.args, "size");
      if (size && !["s", "m", "l", "small", "medium", "large"].includes(size)) err(`${where}: size="${size}" should be s, m or l.`, spot);
      focus(get(s.args, "focus"), where, spot);
      depicts(get(s.args, "depicts"), where, spot);
      if (s.name === "wide" && (size || side)) err(`${where}: wide is always full width; size= and side= are for photo.`, spot);
      if (side && ["boarding-pass", "postcard", "travel", "arrival"].includes(get(s.args, "frame") ?? "")) err(`${where}: a ${get(s.args, "frame")} is too wide to sit beside the text.`, spot);
    } else if (s.name === "moment") {
      if (!get(s.args, "title", 0)) err(`${where}: a moment needs a heading.`, spot);
      const file = get(s.args, "photo", 4);
      if (file) { need(file, where, spot); alt(get(s.args, "alt", 5), file, where, spot); }
      focus(get(s.args, "focus", 9), where, spot);
      depicts(get(s.args, "depicts"), where, spot);
      if ((get(s.args, "caption") || get(s.args, "credit") || get(s.args, "depicts")) && !file) err(`${where}: caption/credit/depicts but no photo.`, spot);
      if (get(s.args, "focus", 9) && !file) err(`${where}: focus= but no photo.`, spot);
      const look = get(s.args, "look", 6);
      if (look && !MOMENT_LOOKS.some(([id]) => id === look)) err(`${where}: look="${look}" should be polaroid, split, full or taped.`, spot);
      const asked = get(s.args, "frame", 8);
      if (asked) {
        const frame = MOODS[asked] ?? asked;
        if (!MOMENT_FRAMES.includes(frame)) err(`${where}: a moment can't use frame="${asked}". It takes: ${MOMENT_FRAMES.join(", ")}.`, spot);
        else if (!file) err(`${where}: frame="${asked}" but no photo.`, spot);
        else if (MOMENT_WIDE.includes(frame) && (look === "split" || look === "taped")) err(`${where}: a ${frame} is too wide for look="${look}". Use polaroid or full, or leave look out.`, spot);
      }
    } else if (s.name === "story") {
      const steps = storySteps(s.content);
      if (!steps.length) err(`${where}: no steps. Start each with "@ file | alt".`, spot);
      if (get(s.args, "focus")) err(`${where}: each step carries its own focus: "@ file | alt | focus 30% 20%".`, spot);
      for (const st of steps) { need(st.file, where, spot); alt(st.alt, st.file, where, spot); }
    } else if (s.name === "elevation") {
      if (!parseUnit(get(s.args, "unit"))) err(`${where}: unit="${get(s.args, "unit")}" should be ft or m.`, spot);
      const parsed = parseElevation(s.content ?? "");
      if ("error" in parsed) err(`${where}: ${parsed.error}`, spot);
    } else if (layout) {
      if (get(s.args, "depicts") !== undefined)
        warn(`${where}: depicts= only works on photo, wide and moment; on a ${s.name} row the site ignores it.`, "depicts", spot);
      const lines = photoLines(s.content);
      if (!lines.length) err(`${where}: no photos. One "file | alt" a line.`, spot);
      if (get(s.args, "focus")) err(`${where}: each line carries its own focus: "file | alt | note | focus 30% 20%".`, spot);
      for (const l of lines) {
        need(l.file, where, spot); alt(l.alt, l.file, where, spot);
        if (/\|\s*focus\b/i.test(l.note)) err(`${where}: the line for "${l.file}" has a fourth field that isn't a focus. Write it like "| focus 30% 20%".`, spot);
      }
      const [min, max] = COUNTS[s.name] ?? [1, 99];
      if (lines.length && (lines.length < min || lines.length > max)) err(`${where}: takes ${min}${max < 99 ? ` to ${max}` : " or more"} photos, not ${lines.length}.`);
    }
    if (layout) {
      const asked = get(s.args, "frame");
      if (asked) {
        const frame = MOODS[asked] ?? asked;
        if (!layout.frames.includes(frame)) err(`${where}: can't use frame="${asked}". It takes: ${layout.frames.filter(Boolean).join(", ") || "no frame"}.`, spot);
      }
    }
  }

  const cover = String(fm.CoverPhoto ?? "");
  if (cover) {
    need(cover, "CoverPhoto", { cover: true });
    if (!String(fm.CoverAlt ?? "").trim())
      warn("CoverPhoto has no CoverAlt: name who is in it, so the cover photo can be found by name.", "cover alt", { cover: true });
  }
  const pile = Array.isArray(fm.PilePhotos) ? fm.PilePhotos.map(String) : [];
  if (pile.length > 3) warn(`PilePhotos has ${pile.length} photos: the pile shows at most three.`, "pile");
  for (const p of pile) need(p, "PilePhotos");
  if (!cover && folderFiles.length) warn("No cover photo: the lists and share card will use the first photo in the post.", "no cover", { cover: true });

  for (const f of folderFiles) if (!used.has(f)) warn(`"${f}" is in the folder but not in the post. It still goes into the repo.`, "unused photo", { unused: f });
  if (links) checkLinks(body, links, err, warn);
  return out;
}

const IMAGE = /\.(jpe?g|png|webp|gif|heic)$/i;

/** Links: Obsidian's own [[links]], .md files, addresses on the site that aren't there, empty links. */
function checkLinks(body: string, links: Links, err: (t: string, m?: Partial<Issue>) => void, warn: (t: string, tag: string, m?: Partial<Issue>) => void) {
  // Code isn't checked: a link in a code sample is an example.
  const text = body.replace(/```[\s\S]*?```|`[^`\n]*`/g, m => " ".repeat(m.length));
  for (const m of text.matchAll(/(!?)\[\[([^\]|#]+)[^\]]*\]\]/g)) {
    const name = m[2].trim();
    if (m[1] && IMAGE.test(name)) err(`![[${name}]] is how Obsidian shows a photo; the site won't. Fix turns it into a photo in the post's folder.`, { embed: { name, from: m.index!, to: m.index! + m[0].length } });
    else err(`[[${name}]] is an Obsidian link: the site shows it as plain text. Write [words](/section/address) instead.`, { at: m.index! });
  }
  const seen = new Set<string>();
  const one = (url: string, what: string, at: number) => {
    url = url.trim().replace(/^<|>$/g, "");
    if (!url) return err(`${what} with nothing in the ( ).`, { at });
    if (seen.has(url)) return;
    seen.add(url);
    if (/^(https?:)?\/\//i.test(url)) return;
    if (/^(mailto|tel|#)/i.test(url) || url.startsWith("#")) return;
    if (/\.md(#.*)?$/i.test(url)) return err(`(${url}) points at a note. On the site write the address: /tech/<name> or /bn/life/<name>.`, { at });
    if (!url.startsWith("/")) return;
    const state = links.site(url.replace(/[?#].*$/, ""));
    if (state === "missing") err(`(${url}): there's no such page on the site.`, { at });
    else if (state === "draft") warn(`(${url}) is still a draft: the link won't work until it's published.`, "links", { at });
  };
  for (const m of text.matchAll(/(!?)\[[^\]\n]*\]\(([^)\s]*)(?:\s+"[^"]*")?\)/g)) one(m[2], m[1] ? "An image" : "A link", m.index!);
  for (const m of text.matchAll(/\b(?:href|src)="([^"]*)"/g)) one(m[1], "A link", m.index!);
}

/** The outside addresses a post links to (http, https), for a check over the network. */
export function outsideLinks(body: string): string[] {
  const text = body.replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
  const found = new Set<string>();
  for (const m of text.matchAll(/\]\((https?:\/\/[^)\s]+)/g)) found.add(m[1]);
  for (const m of text.matchAll(/\b(?:href|url|link)="(https?:\/\/[^"]+)"/g)) found.add(m[1]);
  for (const m of text.matchAll(/<(https?:\/\/[^>\s]+)>/g)) found.add(m[1]);
  return [...found];
}
