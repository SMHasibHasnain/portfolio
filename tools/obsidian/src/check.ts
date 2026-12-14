// What to look at before a post goes out: things that would stop the site's build, and things
// that make the post worse (no alt text, no cover, photos nobody uses).
import { FRAMES, LAYOUTS, MOMENT_LOOKS } from "./catalog";
import { findAll, get, photoLines, storySteps } from "./shortcodes";

export interface Issue {
  /** error stops the build; warn is worth fixing. */
  level: "error" | "warn";
  text: string;
  /** A photo file the issue is about (for a delete button). */
  unused?: string;
  cover?: boolean;
}

const MOODS = Object.fromEntries(FRAMES.filter(f => f.mood).map(f => [f.mood, f.id]));
const COUNTS: Record<string, [number, number]> = { mosaic: [2, 99], stack: [2, 99], booth: [2, 99], collage: [2, 6] };

/** isPost: a tech or life post (projects in work/ describe themselves another way). */
export function check(fm: Record<string, unknown>, body: string, folderFiles: string[], known: Set<string> | null, isPost = true): Issue[] {
  const out: Issue[] = [];
  const err = (text: string) => out.push({ level: "error", text });
  const warn = (text: string) => out.push({ level: "warn", text });

  const title = String(fm.Title ?? "").trim();
  const desc = String(fm.Description ?? "").trim();
  if (!title) err("No Title.");
  if (!isPost) { /* no Description to check */ }
  else if (!desc) err("No Description: it shows in the lists and on Google.");
  else if (desc.length < 50) warn(`The description is short (${desc.length} characters). Around 100–160 reads best on Google.`);
  else if (desc.length > 170) warn(`The description is long (${desc.length} characters): Google cuts it after about 160.`);

  const have = new Set(folderFiles);
  const used = new Set<string>();
  const need = (file: string, where: string) => {
    if (!file) return;
    used.add(file);
    if (!have.has(file)) err(`${where}: "${file}" is not in the photo folder.`);
  };
  const alt = (a: string | undefined, file: string, where: string) => { if (!a || !a.trim()) err(`${where}: "${file}" has no alt text.`); };

  for (const s of findAll(body)) {
    const where = `<?! ${s.name} ?>`;
    if (known && !known.has(s.name)) { err(`${where}: the site has no shortcode called "${s.name}".`); continue; }
    const layout = LAYOUTS.find(l => l.id === s.name);
    if (s.name === "photo" || s.name === "wide") {
      const file = get(s.args, "src", 0) ?? "";
      if (!file) err(`${where}: no file name.`);
      need(file, where);
      alt(get(s.args, "alt", 1), file, where);
      const side = get(s.args, "side");
      if (side && !["left", "right"].includes(side)) err(`${where}: side="${side}" should be left or right.`);
      const size = get(s.args, "size");
      if (size && !["s", "m", "l", "small", "medium", "large"].includes(size)) err(`${where}: size="${size}" should be s, m or l.`);
      if (s.name === "wide" && (size || side)) err(`${where}: wide is always full width; size= and side= are for photo.`);
      if (side && ["boarding-pass", "postcard", "travel", "arrival"].includes(get(s.args, "frame") ?? "")) err(`${where}: a ${get(s.args, "frame")} is too wide to sit beside the text.`);
    } else if (s.name === "moment") {
      if (!get(s.args, "title", 0)) err(`${where}: a moment needs a heading.`);
      const file = get(s.args, "photo", 4);
      if (file) { need(file, where); alt(get(s.args, "alt", 5), file, where); }
      const look = get(s.args, "look", 6);
      if (look && !MOMENT_LOOKS.some(([id]) => id === look)) err(`${where}: look="${look}" should be polaroid, split, full or taped.`);
    } else if (s.name === "story") {
      const steps = storySteps(s.content);
      if (!steps.length) err(`${where}: no steps. Start each with "@ file | alt".`);
      for (const st of steps) { need(st.file, where); alt(st.alt, st.file, where); }
    } else if (layout) {
      const lines = photoLines(s.content);
      if (!lines.length) err(`${where}: no photos. One "file | alt" a line.`);
      for (const l of lines) { need(l.file, where); alt(l.alt, l.file, where); }
      const [min, max] = COUNTS[s.name] ?? [1, 99];
      if (lines.length && (lines.length < min || lines.length > max)) err(`${where}: takes ${min}${max < 99 ? ` to ${max}` : " or more"} photos, not ${lines.length}.`);
    }
    if (layout) {
      const asked = get(s.args, "frame");
      if (asked) {
        const frame = MOODS[asked] ?? asked;
        if (!layout.frames.includes(frame)) err(`${where}: can't use frame="${asked}". It takes: ${layout.frames.filter(Boolean).join(", ") || "no frame"}.`);
      }
    }
  }

  const cover = String(fm.CoverPhoto ?? "");
  if (cover) need(cover, "CoverPhoto");
  for (const p of Array.isArray(fm.PilePhotos) ? fm.PilePhotos.map(String) : []) need(p, "PilePhotos");
  if (!cover && folderFiles.length) out.push({ level: "warn", text: "No cover photo: the lists and share card will use the first photo in the post.", cover: true });

  for (const f of folderFiles) if (!used.has(f)) out.push({ level: "warn", text: `"${f}" is in the folder but not in the post. It still goes into the repo.`, unused: f });
  return out;
}
