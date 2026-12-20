// Every post at a glance: drafts first, then what's published, with what each one still needs.
import { debounce, ItemView, parseYaml, TFile, WorkspaceLeaf } from "obsidian";
import { check } from "./check";
import type SitePlugin from "./main";
import { paneError } from "./page";

export const DASHBOARD = "hs-dashboard";

interface Row {
  file: TFile;
  title: string;
  lang: string;
  section: string;
  published: string;
  draft: boolean;
  pinned: boolean;
  errors: number;
  warnings: string[];
  translated: boolean;
  series: string;
  novel: boolean;
  chapters: number;
}

export class DashboardView extends ItemView {
  private filter: "all" | "bn" | "en" | "work" = "all";
  private busy = false;

  constructor(leaf: WorkspaceLeaf, private plugin: SitePlugin) { super(leaf); }
  getViewType() { return DASHBOARD; }
  getDisplayText() { return "Posts"; }
  getIcon() { return "layout-list"; }

  async onOpen() {
    const soon = debounce(() => void this.draw(), 1500, true);
    this.registerEvent(this.app.vault.on("modify", f => { if (f.path.startsWith(this.plugin.path("input/"))) soon(); }));
    this.registerEvent(this.app.vault.on("create", soon));
    this.registerEvent(this.app.vault.on("delete", soon));
    this.registerEvent(this.app.vault.on("rename", soon));
    await this.draw();
  }

  /** Every tech and life post, English and Bangla. */
  private posts(): TFile[] {
    return this.app.vault.getMarkdownFiles().filter(f => {
      const p = this.plugin.post(f);
      return p && ["tech", "life"].includes(p.section) && !f.name.startsWith("_");
    });
  }

  private async row(file: TFile, keys: Set<string>): Promise<Row> {
    const post = this.plugin.post(file)!;
    const text = await this.app.vault.cachedRead(file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    let fm: Record<string, unknown> = {};
    try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { /* shown as an error below */ }
    const body = m ? text.slice(m[0].length) : text;
    const issues = check(fm, body, this.plugin.photosIn({ ...post, folder: String(fm.Photos ?? post.folder) }).map(f => f.name), await this.plugin.knownShortcodes(), true, this.plugin.links());
    const warnings = [...new Set(issues.filter(i => i.level === "warn").map(i => i.tag ?? "check"))];
    return {
      file, lang: post.lang, section: post.section,
      title: String(fm.Title ?? file.basename),
      published: String(fm.Published ?? ""),
      draft: !!fm.Draft,
      pinned: !!fm.Pinned,
      errors: issues.filter(i => i.level === "error").length + (m ? 0 : 1),
      warnings,
      translated: !!fm.Translation && keys.has(`${fm.Translation}|${post.lang === "bn" ? "en" : "bn"}`),
      series: fm.Series ? `${fm.Series}${fm.SeriesPart ? ` · ${fm.SeriesPart}` : ""}` : "",
      novel: String(fm.Story ?? "").trim().toLowerCase() === "novel",
      chapters: (body.match(/^##\s+\S/gm) ?? []).length,
    };
  }

  async draw() {
    if (this.busy) return;
    this.busy = true;
    try {
      const files = this.posts();
      // Which translation keys exist in which language.
      const keys = new Set<string>();
      for (const f of files) {
        const t = this.app.metadataCache.getFileCache(f)?.frontmatter?.Translation;
        if (t) keys.add(`${t}|${this.plugin.post(f)!.lang}`);
      }
      const rows = await Promise.all(files.map(f => this.row(f, keys)));
      rows.sort((a, b) => b.published.localeCompare(a.published));
      this.render(rows);
    } catch (e) { paneError(this.contentEl, e); } finally { this.busy = false; }
  }

  private render(rows: Row[]) {
    const el = this.contentEl;
    el.empty();
    el.addClass("hs-dash");
    const bar = el.createDiv("hs-dash-bar");
    const work = rows.filter(r => r.errors || r.warnings.length).length;
    for (const [k, label] of [["all", "All"], ["bn", "বাংলা"], ["en", "English"], ["work", `Needs work ${work}`]] as const) {
      const b = bar.createEl("button", { text: label, cls: this.filter === k ? "is-on" : "" });
      b.onclick = () => { this.filter = k; this.render(rows); };
    }
    bar.createEl("button", { text: "+ New post" }).onclick = () => this.plugin.newPost();
    const shown = rows.filter(r => this.filter === "all" || (this.filter === "work" ? r.errors || r.warnings.length : r.lang === this.filter));
    for (const [title, list] of [["Drafts", shown.filter(r => r.draft)], ["Published", shown.filter(r => !r.draft)]] as const) {
      el.createEl("h4", { text: `${title} (${list.length})` });
      if (!list.length) el.createDiv({ cls: "hs-hint", text: title === "Drafts" ? "No drafts." : "Nothing published yet." });
      const ul = el.createEl("ul", { cls: "hs-dash-list" });
      for (const r of list) {
        const li = ul.createEl("li");
        li.onclick = () => void this.app.workspace.getLeaf(false).openFile(r.file);
        const top = li.createDiv("hs-dash-top");
        top.createSpan({ cls: "hs-dash-title", text: r.title });
        const meta = li.createDiv("hs-dash-meta");
        meta.createSpan({ cls: `hs-tag is-${r.section}`, text: `${r.lang === "bn" ? "বাংলা" : "EN"} · ${r.section}` });
        if (r.published) meta.createSpan({ text: r.published });
        if (r.pinned) meta.createSpan({ cls: "hs-tag", text: "📌 pinned" });
        if (r.series) meta.createSpan({ cls: "hs-tag", text: `▤ ${r.series}` });
        if (r.novel) meta.createSpan({ cls: "hs-tag", text: `📖 novel · ${r.chapters} chapter${r.chapters === 1 ? "" : "s"}` });
        meta.createSpan({ cls: "hs-tag" + (r.translated ? " is-ok" : ""), text: r.translated ? "translated" : "no translation" });
        if (r.errors) meta.createSpan({ cls: "hs-tag is-error", text: `${r.errors} to fix` });
        for (const w of r.warnings) meta.createSpan({ cls: "hs-tag is-warn", text: w });
        if (!r.errors && !r.warnings.length) meta.createSpan({ cls: "hs-tag is-ok", text: "✓ ready" });
      }
    }
  }

  static async open(plugin: SitePlugin) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(DASHBOARD)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: DASHBOARD, active: true });
    }
    await workspace.revealLeaf(leaf);
  }
}
