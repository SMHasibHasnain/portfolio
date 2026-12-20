// The "Post details" form: every front-matter property a post can have, grouped,
// each with a one-line explanation and an example, so nothing has to be typed in
// YAML by hand or looked up in _directory.yml. Groups with nothing set start
// folded; unset properties also appear as "Add a property" chips that unfold
// their group and land on the field. Saving goes through processFrontMatter and
// touches only the form's keys (empty = the key is removed); anything else in
// the front matter is left as it is.
import { App, Modal, Notice, Setting } from "obsidian";
import type { Post } from "./main";

export interface TopicOption { key: string; name: string; nameBn?: string }

/** The finite choices the form can offer, gathered by the plugin. */
export interface DetailsExtras {
  projects: string[];  // input/work slugs
  series: string[];    // series names already used
  icons: string[];     // icon files and #d- doodle ids
  photos: string[];    // file names in the post's photo folder
}

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : str(v).split(",").map(s => s.trim()).filter(Boolean);
const date = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : str(v).slice(0, 10));

type Kind = "text" | "date" | "number" | "list" | "dropdown" | "toggle";
interface Field {
  key: string; label: string; desc: string; example?: string; kind?: Kind;
  options?: [string, string][];       // dropdown: value, label
  chips?: string[];                   // tap to set (or append, for lists)
  chipAppend?: boolean;
}
interface Group { name: string; fields: Field[] }

export class DetailsModal extends Modal {
  private v: Record<string, string> = {};
  private toggles: Record<string, boolean> = {};
  private inputs = new Map<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>();
  private bodies = new Map<string, HTMLElement>();
  private headers = new Map<string, HTMLElement>();
  private readonly fm: Record<string, unknown>;

  constructor(app: App, private post: Post, fm: Record<string, unknown>,
    private topics: TopicOption[], private allTags: string[],
    private focus?: "title" | "description" | "place" | "when" | "story",
    private extras: DetailsExtras = { projects: [], series: [], icons: [], photos: [] }) {
    super(app);
    this.fm = fm;
    for (const key of ["Title", "Description", "Topic", "Place", "When", "CoverPhoto", "CoverAlt", "CoverCredit", "CoverDepicts",
      "PhotoSize", "Image", "Icon", "Series", "Project", "PaperTitle", "PaperVenue", "PaperLink", "Story",
      "PaperCode", "Translation", "TranslatedFrom", "Photos"])
      this.v[key] = str(fm[key]);
    this.v.Published = date(fm.Published);
    this.v.Updated = date(fm.Updated);
    this.v.Tags = list(fm.Tags).join(", ");
    this.v.PaperAuthors = list(fm.PaperAuthors).join(", ");
    this.v.PilePhotos = list(fm.PilePhotos).join(", ");
    this.v.SeriesPart = fm.SeriesPart === undefined ? "" : str(fm.SeriesPart);
    this.v.PaperYear = fm.PaperYear === undefined ? "" : str(fm.PaperYear);
    if (this.v.Story.trim().toLowerCase() === "novel") this.v.Story = "novel";
    this.toggles.Draft = !!fm.Draft;
    this.toggles.Pinned = !!fm.Pinned;
    // Numbered: tech headings are numbered unless it says false.
    this.toggles.Numbered = fm.Numbered !== false;
    // Comments: on under every post unless it says false (data/comments.yml).
    this.toggles.Comments = fm.Comments !== false;
  }

  private isSet(key: string): boolean {
    if (key === "Numbered") return this.fm.Numbered === false;
    if (key === "Comments") return this.fm.Comments === false;
    if (key in this.toggles) return this.toggles[key];
    return !!str(this.fm[key]).trim() || (Array.isArray(this.fm[key]) && (this.fm[key] as unknown[]).length > 0);
  }

  private groups(): Group[] {
    const bn = this.post.lang === "bn";
    const ex = this.extras;
    const dropdown = (values: string[], current: string): [string, string][] => {
      const opts: [string, string][] = [["", "— none —"], ...values.map(v => [v, v] as [string, string])];
      if (current && !values.includes(current)) opts.push([current, current]);
      return opts;
    };
    return [
      { name: "Main", fields: [
        { key: "Title", label: "Title", desc: "The post's name. Required.", example: bn ? "পোস্টের নাম" : "The post's name" },
        { key: "Description", label: "Description", desc: "One or two sentences; used in the lists, on Google, the share card and RSS. Around 100–160 characters reads best." },
        { key: "Published", label: "Published", desc: "The date on the post. A future date keeps it hidden until then.", kind: "date" },
        { key: "Updated", label: "Updated", desc: "Only if you later change the post in a way readers should know about.", kind: "date" },
        { key: "Topic", label: "Topic", desc: "The category inside this section.", kind: "dropdown",
          options: [["", "— none —"],
            ...this.topics.map(t => [t.key, bn && t.nameBn ? t.nameBn : t.name] as [string, string]),
            ...(this.v.Topic && !this.topics.some(t => t.key === this.v.Topic) ? [[this.v.Topic, this.v.Topic] as [string, string]] : [])] },
        { key: "Tags", label: "Tags", desc: "Comma separated, in English. The first tag with a logo becomes the post's icon. Tap a tag below to add it.", example: "dotnet, css", kind: "list" },
        { key: "Story", label: "Story (Story)", desc: "Novel: a long story in chapters. The ## headings become chapters with an index and reading time; moments still work inside. Still an ordinary Life post.", kind: "dropdown",
          options: [["", "— ordinary post —"], ["novel", "Novel: chapters, index, reading time"],
            ...(this.v.Story && this.v.Story.trim().toLowerCase() !== "novel" ? [[this.v.Story, this.v.Story] as [string, string]] : [])] },
      ]},
      { name: "Photos and icon", fields: [
        { key: "Photos", label: "Photo folder (Photos)", desc: "The folder under photos/ this post's photos live in. Empty: the post's own name. Set it to share another post's folder (a translation, or a novel reusing a trip's photos).",
          example: "thanchi-november-2026" },
        { key: "CoverPhoto", label: "Cover photo (CoverPhoto)", desc: "Shown in the lists, the share card and Google; not on the page itself.",
          kind: ex.photos.length ? "dropdown" : "text", options: dropdown(ex.photos, this.v.CoverPhoto), example: "hills.jpg" },
        { key: "CoverAlt", label: "Cover alt text (CoverAlt)", desc: "What the cover photo shows, for screen readers and Google.", example: "Clouds over the hills at dawn" },
        { key: "CoverCredit", label: "Cover credit (CoverCredit)", desc: "Who took the cover photo, if not you. Goes to Google Images with the cover.", example: "Munjurul Islam" },
        { key: "CoverDepicts", label: "Cover depicts (CoverDepicts)", desc: "Write hasib if you are in the cover photo, so Google Images ties it to you. Empty otherwise.", example: "hasib" },
        { key: "PilePhotos", label: "Photo pile (PilePhotos)", desc: "Up to three photos dropped in a pile in the lists and on the share card. Empty: the cover and the post's first photos are used. Tap a photo to add it.",
          example: "a.jpg, b.jpg, c.jpg", kind: "list", chips: ex.photos, chipAppend: true },
        { key: "PhotoSize", label: "Photo size (PhotoSize)", desc: "How big this post's photos are by default; a photo can still say its own size.",
          kind: "dropdown", options: [["", "— default (medium) —"], ["s", "Small"], ["m", "Medium"], ["l", "Large"],
            ...(this.v.PhotoSize && !["s", "m", "l"].includes(this.v.PhotoSize) ? [[this.v.PhotoSize, this.v.PhotoSize] as [string, string]] : [])] },
        { key: "Image", label: "Share image (Image)", desc: "A ready-made picture for Facebook/WhatsApp instead of the generated card.", example: "/assets/posts/cover.png" },
        { key: "Icon", label: "Icon", desc: "Overrides the icon the tags/topic would give. A file in /assets/icons, or a doodle id. Tap one to use it.",
          example: "postgresql.svg or #d-coffee", chips: ex.icons },
      ]},
      { name: "Series and project", fields: [
        { key: "Series", label: "Series", desc: "Posts with the same series name are linked together, in part order. Tap an existing one to join it.",
          example: "Building ServiceHub BD", chips: ex.series },
        { key: "SeriesPart", label: "Series part (SeriesPart)", desc: "This post's number in the series.", example: "1", kind: "number" },
        { key: "Project", label: "Project", desc: "Puts the post in that project's build log on the work page.",
          kind: "dropdown", options: dropdown(ex.projects, this.v.Project) },
      ]},
      { name: "Paper", fields: [
        { key: "PaperTitle", label: "Paper title (PaperTitle)", desc: "If the post is about a paper, this shows a paper card under the title.", example: "Attention Is All You Need" },
        { key: "PaperAuthors", label: "Paper authors (PaperAuthors)", desc: "Comma separated; more than three become “A, B and 6 others”.", example: "Vaswani, Shazeer, Parmar", kind: "list" },
        { key: "PaperVenue", label: "Paper venue (PaperVenue)", desc: "Where the paper appeared.", example: "NeurIPS" },
        { key: "PaperYear", label: "Paper year (PaperYear)", desc: "The year it appeared.", example: "2017", kind: "number" },
        { key: "PaperLink", label: "Paper link (PaperLink)", desc: "An arXiv id, a DOI, or any link.", example: "1706.03762" },
        { key: "PaperCode", label: "Paper code (PaperCode)", desc: "The paper's code, if there is any.", example: "https://github.com/…" },
      ]},
      { name: "Place and time", fields: [
        { key: "Place", label: "Place", desc: "Where it happened.", example: bn ? "বান্দরবান, বাংলাদেশ" : "Bandarban, Bangladesh" },
        { key: "When", label: "When", desc: "When it happened, in words — shown with the place.", example: bn ? "১২–১৫ আগস্ট ২০২৬" : "12–15 August 2026" },
      ]},
      { name: "Other", fields: [
        ...(this.post.section === "tech" || this.fm.Numbered !== undefined
          ? [{ key: "Numbered", label: "Numbered headings", desc: "Tech posts number their headings (1, 1.1, 2 …). Turn off for a post where that looks wrong.", kind: "toggle" as Kind }]
          : []),
        { key: "Comments", label: "Comments", desc: "Readers can comment under this post (GitHub sign-in). Turn off for a post that should have no comments.", kind: "toggle" },
        { key: "Pinned", label: "Pinned", desc: "Shows on the film strip at the top of the section's page.", kind: "toggle" },
        { key: "Draft", label: "Draft", desc: "Drafts stay off the site until published.", kind: "toggle" },
        { key: "Translation", label: "Translation key", desc: "Links the English and Bangla versions; both must carry the same key. The translation command sets this — edit only to fix a mismatch.", example: "stop-mocking-db" },
        { key: "TranslatedFrom", label: "Translated from", desc: "Only on the translated version: which language it was translated from.",
          kind: "dropdown", options: [["", "— none —"], ["en", "English"], ["bn", "Bangla"],
            ...(this.v.TranslatedFrom && !["en", "bn"].includes(this.v.TranslatedFrom) ? [[this.v.TranslatedFrom, this.v.TranslatedFrom] as [string, string]] : [])] },
      ]},
    ];
  }

  onOpen() {
    this.setTitle("Post details");
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    const groups = this.groups();

    // Idea 2: every unset property as a chip; tapping unfolds its group and
    // lands on the field, so nothing is hidden inside a folded group.
    const unset = groups.flatMap(g => g.fields
      .filter(f => f.key !== "Title" && f.kind !== "toggle" && !this.isSet(f.key))
      .map(f => ({ group: g.name, field: f })));
    if (unset.length) {
      el.createDiv({ cls: "hs-prop-add-label", text: "Add a property — tap one to fill it in:" });
      const chips = el.createDiv("hs-tag-chips");
      for (const { group, field } of unset) {
        const chip = chips.createEl("button", {
          cls: "hs-tag-chip", attr: { type: "button", title: field.desc },
          text: field.example ? `${field.label.split(" (")[0]} — ${field.example}` : field.label.split(" (")[0],
        });
        chip.onclick = () => { chip.remove(); this.openGroup(group); this.land(field.key); };
      }
    }

    for (const group of groups) {
      const open = group.name === "Main" || group.fields.some(f => this.isSet(f.key));
      const header = el.createEl("button", { cls: "hs-prop-group", attr: { type: "button" } });
      const body = el.createDiv("hs-prop-body");
      this.headers.set(group.name, header);
      this.bodies.set(group.name, body);
      const setKeys = group.fields.filter(f => this.isSet(f.key)).map(f => f.label.split(" (")[0]);
      header.dataset.summary = setKeys.length ? setKeys.join(", ") : "nothing set";
      header.onclick = () => this.toggleGroup(group.name);
      body.toggle(open);
      this.paintHeader(group.name, open);
      for (const field of group.fields) this.drawField(body, field);
    }

    if (this.fm.Sample)
      new Setting(el).setName("Sample").setDesc("This is dummy content (Sample: true). Delete sample posts before the real ones go up.");

    // Opened from the checklist's Fix button: land on the field that needs work.
    if (this.focus) {
      const key = { title: "Title", description: "Description", place: "Place", when: "When", story: "Story" }[this.focus];
      const group = groups.find(g => g.fields.some(f => f.key === key));
      if (group) this.openGroup(group.name);
      this.land(key);
    }

    const actions = new Setting(el)
      .addButton(b => b.setButtonText("Cancel").onClick(() => this.close()))
      .addButton(b => b.setButtonText("Save").setCta().onClick(() => void this.save()));
    actions.settingEl.addClass("hs-details-actions");
  }

  private paintHeader(name: string, open: boolean) {
    const header = this.headers.get(name);
    if (header) header.setText(`${open ? "▾" : "▸"} ${name} — ${header.dataset.summary ?? ""}`);
  }
  private toggleGroup(name: string) {
    const body = this.bodies.get(name);
    if (!body) return;
    const open = body.style.display === "none";
    body.toggle(open);
    this.paintHeader(name, open);
  }
  private openGroup(name: string) {
    this.bodies.get(name)?.toggle(true);
    this.paintHeader(name, true);
  }
  private land(key: string) {
    const input = this.inputs.get(key);
    setTimeout(() => {
      input?.scrollIntoView({ block: "center" });
      input?.focus();
      if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.select();
    }, 80);
  }

  private drawField(el: HTMLElement, f: Field) {
    const setting = new Setting(el).setName(f.label).setDesc(f.desc);
    if (f.kind === "toggle") {
      setting.addToggle(t => t.setValue(this.toggles[f.key]).onChange(v => (this.toggles[f.key] = v)));
      return;
    }
    if (f.kind === "dropdown") {
      setting.addDropdown(d => {
        for (const [value, label] of f.options ?? []) d.addOption(value, label);
        d.setValue(this.v[f.key] ?? "").onChange(v => (this.v[f.key] = v));
        this.inputs.set(f.key, d.selectEl);
      });
      return;
    }
    if (f.key === "Description") {
      const count = el.createDiv("hs-desc-count");
      const meter = () => {
        const n = (this.v.Description ?? "").trim().length;
        count.setText(`${n} characters${n < 50 ? " — a bit short" : n > 170 ? " — Google will cut it" : n >= 100 && n <= 160 ? " — good length" : ""}`);
        count.toggleClass("is-warn", n < 50 || n > 170);
        count.toggleClass("is-good", n >= 100 && n <= 160);
      };
      setting.addTextArea(t => {
        t.setValue(this.v.Description).setPlaceholder("One or two sentences about the post.")
          .onChange(v => { this.v.Description = v; meter(); });
        t.inputEl.rows = 3;
        t.inputEl.addClass("hs-desc-input");
        this.inputs.set(f.key, t.inputEl);
      });
      el.appendChild(count); // under the field, wherever Setting put things
      meter();
      return;
    }
    let input: HTMLInputElement | null = null;
    setting.addText(t => {
      input = t.inputEl;
      t.setValue(this.v[f.key] ?? "").setPlaceholder(f.example ?? "").onChange(v => (this.v[f.key] = v));
      if (f.kind === "date") t.inputEl.type = "date";
      if (f.kind === "number") { t.inputEl.type = "number"; t.inputEl.inputMode = "numeric"; }
      this.inputs.set(f.key, t.inputEl);
    });

    // Chips: tags already used, existing series, icons, the post's photos.
    const chipValues = f.key === "Tags" ? this.allTags : f.chips ?? [];
    if (!chipValues.length) return;
    const chips = el.createDiv("hs-tag-chips" + (chipValues.length > 24 ? " hs-chips-scroll" : ""));
    const draw = () => {
      chips.empty();
      const have = new Set(list(this.v[f.key]).map(s => s.toLowerCase()));
      const shown = chipValues.filter(c => f.chipAppend || f.key === "Tags" ? !have.has(c.toLowerCase()) : c !== this.v[f.key]);
      for (const value of (f.key === "Tags" ? shown.slice(0, 24) : shown)) {
        const chip = chips.createEl("button", { cls: "hs-tag-chip", text: value, attr: { type: "button" } });
        chip.onclick = () => {
          this.v[f.key] = f.chipAppend || f.key === "Tags" ? [...list(this.v[f.key]), value].join(", ") : value;
          if (input) input.value = this.v[f.key];
          draw();
        };
      }
    };
    draw();
  }

  private async save() {
    if (!this.v.Title.trim()) return new Notice("The post needs a title.");
    const coverChanged = this.v.CoverPhoto.trim() !== str(this.fm.CoverPhoto).trim()
      || this.v.CoverAlt.trim() !== str(this.fm.CoverAlt).trim();
    if (coverChanged && this.v.CoverPhoto.trim() && !this.v.CoverAlt.trim()) {
      this.openGroup("Photos and icon");
      this.land("CoverAlt");
      return new Notice("The cover photo needs alt text — what it shows, for screen readers and Google.");
    }
    const pile = [...new Set(list(this.v.PilePhotos))];
    if (pile.length > 3) {
      this.v.PilePhotos = pile.slice(0, 3).join(", ");
      new Notice(`Photo pile keeps three — dropped ${pile.slice(3).join(", ")}.`);
    }
    const v = this.v;
    const text = (fm: Record<string, unknown>, key: string) => {
      if (v[key]?.trim()) fm[key] = v[key].trim(); else delete fm[key];
    };
    const num = (fm: Record<string, unknown>, key: string) => {
      const n = parseInt(v[key], 10);
      if (v[key].trim() && !Number.isNaN(n)) fm[key] = n; else delete fm[key];
    };
    const names = (fm: Record<string, unknown>, key: string, lower = false) => {
      const items = [...new Set(list(v[key]).map(s => (lower ? s.toLowerCase() : s)))];
      if (items.length) fm[key] = items; else delete fm[key];
    };
    await this.app.fileManager.processFrontMatter(this.post.file, fm => {
      fm.Title = v.Title.trim();
      for (const key of ["Description", "Published", "Updated", "Topic", "CoverPhoto", "CoverAlt",
        "PhotoSize", "Image", "Icon", "Series", "Project", "PaperTitle", "PaperVenue", "PaperLink",
        "PaperCode", "Place", "When", "Translation", "TranslatedFrom", "Story", "Photos", "CoverCredit"])
        text(fm, key);
      if (v.CoverDepicts.trim().toLowerCase() === "hasib") fm.CoverDepicts = "hasib";
      else if (v.CoverDepicts.trim()) fm.CoverDepicts = v.CoverDepicts.trim();
      else delete fm.CoverDepicts;
      names(fm, "Tags", true);
      names(fm, "PaperAuthors");
      names(fm, "PilePhotos");
      num(fm, "SeriesPart");
      num(fm, "PaperYear");
      if (this.post.section === "tech" || this.fm.Numbered !== undefined) {
        if (this.toggles.Numbered) delete fm.Numbered; else fm.Numbered = false;
      }
      if (this.toggles.Comments) delete fm.Comments; else fm.Comments = false;
      if (this.toggles.Draft) fm.Draft = true; else delete fm.Draft;
      if (this.toggles.Pinned) fm.Pinned = true; else delete fm.Pinned;
    });
    new Notice("Post details saved.");
    this.close();
  }

  onClose() { this.contentEl.empty(); }
}

/** Every tag already used on the site, most used first, for the chips. */
export function collectTags(app: App, inputPrefix: string): string[] {
  const counts = new Map<string, number>();
  for (const f of app.vault.getMarkdownFiles()) {
    if (!f.path.startsWith(inputPrefix)) continue;
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    for (const tag of list(fm?.Tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}
