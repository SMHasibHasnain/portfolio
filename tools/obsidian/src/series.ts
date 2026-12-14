// Series: posts that belong together (a trip in parts, a build log). A post joins one with
// "Series: <name>" and "SeriesPart: <n>" in its front matter; data/series.yml can describe it.
import { Modal, Notice, parseYaml, Setting, TFile } from "obsidian";
import type { Post } from "./main";
import type SitePlugin from "./main";

interface Part { file: TFile; title: string; part: number; lang: string }

/** Every series name: from data/series.yml and from the posts. */
export async function seriesNames(plugin: SitePlugin): Promise<string[]> {
  const out = new Set<string>();
  try {
    const list = parseYaml(await plugin.app.vault.adapter.read(plugin.path("data/series.yml")));
    if (Array.isArray(list)) for (const s of list) if (s?.name) out.add(String(s.name));
  } catch { /* no file yet */ }
  for (const f of plugin.app.vault.getMarkdownFiles()) {
    const s = plugin.app.metadataCache.getFileCache(f)?.frontmatter?.Series;
    if (s && plugin.post(f)) out.add(String(s));
  }
  return [...out].sort((a, b) => a.localeCompare(b));
}

/** The posts in a series, in one language, in order. */
export function parts(plugin: SitePlugin, name: string, lang: string): Part[] {
  const out: Part[] = [];
  for (const f of plugin.app.vault.getMarkdownFiles()) {
    const fm = plugin.app.metadataCache.getFileCache(f)?.frontmatter;
    const p = plugin.post(f);
    if (!p || p.lang !== lang || String(fm?.Series ?? "") !== name) continue;
    out.push({ file: f, title: String(fm?.Title ?? f.basename), part: Number(fm?.SeriesPart) || 0, lang });
  }
  return out.sort((a, b) => a.part - b.part || a.title.localeCompare(b.title));
}

export class SeriesModal extends Modal {
  private all: string[] = [];
  private name = "";
  private fresh = "";
  private about = "";
  private part = 1;

  constructor(private plugin: SitePlugin, private post: Post) { super(plugin.app); }

  async onOpen() {
    this.modalEl.addClass("hs-modal");
    this.all = await seriesNames(this.plugin);
    const fm = this.app.metadataCache.getFileCache(this.post.file)?.frontmatter;
    this.name = String(fm?.Series ?? "");
    this.part = Number(fm?.SeriesPart) || this.next(this.name);
    this.setTitle(this.name ? "This post's series" : "Add to a series");
    this.draw();
  }

  /** The part after the last one there is. */
  private next(name: string) {
    if (!name) return 1;
    const list = parts(this.plugin, name, this.post.lang).filter(p => p.file !== this.post.file);
    return list.length ? Math.max(...list.map(p => p.part)) + 1 : 1;
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    const NEW = "\u0000new";
    new Setting(el).setName("Series").addDropdown(d => {
      d.addOption("", "—");
      for (const n of this.all) d.addOption(n, n);
      d.addOption(NEW, "+ A new series…");
      d.setValue(this.fresh ? NEW : this.name).onChange(v => {
          if (v === NEW) { this.fresh = " "; this.name = ""; this.part = 1; }
          else { this.fresh = ""; this.name = v; this.part = this.next(v); }
          this.draw();
        });
    });
    if (this.fresh) {
      new Setting(el).setName("Its name").setDesc("The same in both languages; it shows on the series page.")
        .addText(t => { t.setValue(this.fresh.trim()).onChange(v => (this.fresh = v || " ")); window.setTimeout(() => t.inputEl.focus(), 50); });
      new Setting(el).setName(this.post.lang === "bn" ? "In one line (বাংলায়)" : "In one line").setDesc("What the series is about, for its card. Optional.")
        .addTextArea(t => t.setValue(this.about).onChange(v => (this.about = v)));
    }
    const name = this.fresh ? this.fresh.trim() : this.name;
    if (name) {
      new Setting(el).setName("Part").addText(t => {
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.setValue(String(this.part)).onChange(v => { this.part = Math.max(1, parseInt(v) || 1); this.drawParts(list, name); });
      });
      const list = el.createDiv();
      this.drawParts(list, name);
    }
    const s = new Setting(el);
    if (this.app.metadataCache.getFileCache(this.post.file)?.frontmatter?.Series)
      s.addButton(b => b.setButtonText("Take it out of the series").onClick(() => this.save(null)));
    s.addButton(b => b.setButtonText("Save").setCta().onClick(() => this.save(name)));
  }

  /** The series as it will be, this post in its place. */
  private drawParts(el: HTMLElement, name: string) {
    el.empty();
    const others = this.fresh ? [] : parts(this.plugin, name, this.post.lang).filter(p => p.file !== this.post.file);
    const fm = this.app.metadataCache.getFileCache(this.post.file)?.frontmatter;
    const me: Part = { file: this.post.file, title: String(fm?.Title ?? this.post.file.basename), part: this.part, lang: this.post.lang };
    const all = [...others, me].sort((a, b) => a.part - b.part);
    const ol = el.createEl("ol", { cls: "hs-series" });
    for (const p of all) {
      const li = ol.createEl("li", { cls: p === me ? "is-me" : "" });
      li.createSpan({ cls: "hs-series-n", text: String(p.part) });
      li.createSpan({ text: p.title });
    }
    const clash = others.find(o => o.part === this.part);
    if (clash) el.createDiv({ cls: "hs-hint is-warn", text: `"${clash.title}" is part ${this.part} too. Give one of them another number.` });
  }

  private async save(name: string | null) {
    if (name === "") return new Notice("Choose a series, or make a new one.");
    await this.app.fileManager.processFrontMatter(this.post.file, fm => {
      if (name === null) { delete fm.Series; delete fm.SeriesPart; }
      else { fm.Series = name; fm.SeriesPart = this.part; }
    });
    if (name && this.fresh && !this.all.includes(name)) await this.describe(name);
    this.close();
    new Notice(name ? `Part ${this.part} of "${name}".` : "Not in a series any more.");
  }

  /** A new series gets its entry in data/series.yml, so its card has a line about it. */
  private async describe(name: string) {
    const path = this.plugin.path("data/series.yml");
    const q = (s: string) => `"${s.trim().replace(/\s+/g, " ").replace(/"/g, "”")}"`;
    const lines = [`- name: ${q(name)}`];
    if (this.about.trim()) lines.push(`  ${this.post.lang === "bn" ? "aboutBn" : "about"}: ${q(this.about)}`);
    const text = (await this.app.vault.adapter.exists(path)) ? await this.app.vault.adapter.read(path) : "";
    await this.app.vault.adapter.write(path, text.replace(/\n*$/, "\n") + lines.join("\n") + "\n");
  }

  onClose() { this.contentEl.empty(); }
}
