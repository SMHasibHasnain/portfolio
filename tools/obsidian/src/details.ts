// The "Post details" form: a post's front matter (title, description, date, tags,
// topic, draft, pinned) without editing YAML by hand. Saving goes through
// processFrontMatter and touches only these keys; everything else in the front
// matter (Photos, Translation, CoverPhoto, Series …) is left as it is.
import { App, Modal, Notice, Setting } from "obsidian";
import type { Post } from "./main";

export interface TopicOption { key: string; name: string; nameBn?: string }

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : str(v).split(",").map(s => s.trim()).filter(Boolean);

export class DetailsModal extends Modal {
  private title: string;
  private description: string;
  private published: string;
  private tags: string;
  private topic: string;
  private place: string;
  private draft: boolean;
  private pinned: boolean;
  private readonly hasPlace: boolean;

  constructor(app: App, private post: Post, fm: Record<string, unknown>,
    private topics: TopicOption[], private allTags: string[],
    private focus?: "title" | "description") {
    super(app);
    this.title = str(fm.Title);
    this.description = str(fm.Description);
    // Published is written "2026-12-04"; a YAML date may arrive as a Date.
    const pub = fm.Published;
    this.published = pub instanceof Date ? pub.toISOString().slice(0, 10) : str(pub).slice(0, 10);
    this.tags = list(fm.Tags).join(", ");
    this.topic = str(fm.Topic);
    this.place = str(fm.Place);
    this.hasPlace = post.section === "life" || "Place" in fm;
    this.draft = !!fm.Draft;
    this.pinned = !!fm.Pinned;
  }

  onOpen() {
    this.setTitle("Post details");
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    const bn = this.post.lang === "bn";

    let titleInput: HTMLInputElement | null = null;
    new Setting(el).setName("Title").addText(t => {
      titleInput = t.inputEl;
      t.setValue(this.title).setPlaceholder(bn ? "পোস্টের নাম" : "The post's name").onChange(v => (this.title = v));
    });

    // Description, with the same length guidance the check uses (check.ts):
    // under 50 or over 170 warns; around 100–160 reads best on Google.
    const desc = new Setting(el).setName("Description")
      .setDesc("Shows in the lists and on Google. Around 100–160 characters reads best.");
    const count = el.createDiv("hs-desc-count");
    const meter = () => {
      const n = this.description.trim().length;
      count.setText(`${n} characters${n < 50 ? " — a bit short" : n > 170 ? " — Google will cut it" : n >= 100 && n <= 160 ? " — good length" : ""}`);
      count.toggleClass("is-warn", n < 50 || n > 170);
      count.toggleClass("is-good", n >= 100 && n <= 160);
    };
    let descInput: HTMLTextAreaElement | null = null;
    desc.addTextArea(t => {
      descInput = t.inputEl;
      t.setValue(this.description).onChange(v => { this.description = v; meter(); });
      t.inputEl.rows = 3;
      t.inputEl.addClass("hs-desc-input");
    });
    meter();

    new Setting(el).setName("Published").setDesc("The date on the post.")
      .addText(t => {
        t.setValue(this.published).setPlaceholder("2026-12-04").onChange(v => (this.published = v));
        t.inputEl.type = "date";
      });

    if (this.topics.length || this.topic) {
      new Setting(el).setName("Topic").addDropdown(d => {
        d.addOption("", "— none —");
        for (const t of this.topics) d.addOption(t.key, bn && t.nameBn ? t.nameBn : t.name);
        if (this.topic && !this.topics.some(t => t.key === this.topic)) d.addOption(this.topic, this.topic);
        d.setValue(this.topic).onChange(v => (this.topic = v));
      });
    }

    const tagsSetting = new Setting(el).setName("Tags").setDesc("Comma separated, in English. Tap a tag below to add it.");
    let tagsInput: HTMLInputElement | null = null;
    tagsSetting.addText(t => {
      tagsInput = t.inputEl;
      t.setValue(this.tags).setPlaceholder("dotnet, css").onChange(v => (this.tags = v));
    });
    const chips = el.createDiv("hs-tag-chips");
    const drawChips = () => {
      chips.empty();
      const have = new Set(list(this.tags).map(t => t.toLowerCase()));
      for (const tag of this.allTags.filter(t => !have.has(t.toLowerCase())).slice(0, 24)) {
        const chip = chips.createEl("button", { cls: "hs-tag-chip", text: tag, attr: { type: "button" } });
        chip.onclick = () => {
          this.tags = [...list(this.tags), tag].join(", ");
          if (tagsInput) tagsInput.value = this.tags;
          drawChips();
        };
      }
    };
    drawChips();

    if (this.hasPlace) {
      new Setting(el).setName("Place").setDesc("Where it happened, for a life post.")
        .addText(t => t.setValue(this.place).setPlaceholder(bn ? "ঢাকা" : "Dhaka").onChange(v => (this.place = v)));
    }

    new Setting(el).setName("Draft").setDesc("Drafts stay off the site until published.")
      .addToggle(t => t.setValue(this.draft).onChange(v => (this.draft = v)));
    new Setting(el).setName("Pinned").setDesc("Shows in the remembered section.")
      .addToggle(t => t.setValue(this.pinned).onChange(v => (this.pinned = v)));

    // Opened from the checklist's Fix button: land on the field that needs work.
    if (this.focus) {
      const input = (this.focus === "title" ? titleInput : descInput) as HTMLInputElement | HTMLTextAreaElement | null;
      setTimeout(() => { input?.scrollIntoView({ block: "center" }); input?.focus(); input?.select(); }, 80);
    }

    new Setting(el)
      .addButton(b => b.setButtonText("Cancel").onClick(() => this.close()))
      .addButton(b => b.setButtonText("Save").setCta().onClick(() => void this.save()));
  }

  private async save() {
    if (!this.title.trim()) return new Notice("The post needs a title.");
    const tags = [...new Set(list(this.tags).map(t => t.toLowerCase()))];
    await this.app.fileManager.processFrontMatter(this.post.file, fm => {
      fm.Title = this.title.trim();
      if (this.description.trim()) fm.Description = this.description.trim(); else delete fm.Description;
      if (this.published.trim()) fm.Published = this.published.trim(); else delete fm.Published;
      if (this.topic) fm.Topic = this.topic; else delete fm.Topic;
      if (tags.length) fm.Tags = tags; else delete fm.Tags;
      if (this.hasPlace) { if (this.place.trim()) fm.Place = this.place.trim(); else delete fm.Place; }
      if (this.draft) fm.Draft = true; else delete fm.Draft;
      if (this.pinned) fm.Pinned = true; else delete fm.Pinned;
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

