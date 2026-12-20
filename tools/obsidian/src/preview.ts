// A pane that shows the post the way the site will, as you write.
import { debounce, setIcon, ItemView, MarkdownView, normalizePath, parseYaml, Platform, TFile, WorkspaceLeaf } from "obsidian";
import { article, shell, styleText } from "./page";
import { PhotoInfo } from "./render";
import { findAll, get, photoLines, storySteps } from "./shortcodes";
import type SitePlugin from "./main";

export const PREVIEW = "hs-preview";
const PHOTO_LAYOUTS = ["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"];

/** Every photo file a post's body names. */
export function photosNamed(body: string): string[] {
  const names = new Set<string>();
  for (const s of findAll(body)) {
    if (s.name === "photo" || s.name === "wide") { const f = get(s.args, "src", 0); if (f) names.add(f); }
    else if (s.name === "moment") { const f = get(s.args, "photo", 4); if (f) names.add(f); }
    else if (s.name === "story") storySteps(s.content).forEach(x => names.add(x.file));
    else if (PHOTO_LAYOUTS.includes(s.name)) photoLines(s.content).forEach(x => names.add(x.file));
  }
  return [...names].filter(Boolean);
}

/** The widths the preview pretends to be: a phone, and a PC screen. */
const PHONE_W = 390, PC_W = 1200;

export class PreviewView extends ItemView {
  private frame!: HTMLIFrameElement;
  private stage!: HTMLElement;
  private file: TFile | null = null;
  private ready: Promise<void> | null = null;
  private photos = new Map<string, PhotoInfo & { mtime: number }>();
  private strings: Record<string, Record<string, string>> = {};
  /** PC width (scaled down to fit the pane) instead of phone width. */
  private pc = false;
  private lang = "";
  /** The line the post's body starts on (after the front matter), for matching preview and editor lines. */
  private bodyStart = 0;
  private lastLine = -1;
  private theme: "auto" | "light" | "dark" = "auto";

  constructor(leaf: WorkspaceLeaf, private plugin: SitePlugin) { super(leaf); }

  getViewType() { return PREVIEW; }
  getDisplayText() { return "Site preview"; }
  getIcon() { return "eye"; }

  async onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("hs-preview-pane");
    const bar = this.contentEl.createDiv("hs-preview-bar");
    const button = (icon: string, label: string, run: (b: HTMLElement) => void) => {
      const b = bar.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label } });
      setIcon(b, icon);
      b.onclick = () => run(b);
      return b;
    };
    // On a phone the preview is its own tab: a way back to the note, where the reader was.
    if (Platform.isMobile) button("pencil", "Back to the note", () => {
      if (this.file) void this.plugin.jumpTo(this.file, this.visibleLine());
    });
    // Phone width, or PC width scaled down to fit — on the phone too, to see
    // how the post will look on a computer. The choice is remembered.
    this.pc = this.plugin.settings.previewPc ?? !Platform.isMobile;
    button(this.pc ? "smartphone" : "monitor", this.pc ? "Phone width" : "PC width", b => {
      this.pc = !this.pc;
      this.plugin.settings.previewPc = this.pc;
      void this.plugin.saveSettings();
      setIcon(b, this.pc ? "smartphone" : "monitor");
      b.setAttr("aria-label", this.pc ? "Phone width" : "PC width");
      this.layout();
      if (this.file && this.lastLine >= 0) this.follow(this.file, this.lastLine, false);
    });
    const icons = { auto: "sun-moon", light: "sun", dark: "moon" };
    button(icons.auto, "Light or dark: as Obsidian", b => {
      this.theme = this.theme === "auto" ? "light" : this.theme === "light" ? "dark" : "auto";
      setIcon(b, icons[this.theme]);
      b.setAttr("aria-label", this.theme === "auto" ? "Light or dark: as Obsidian" : this.theme === "light" ? "Light" : "Dark");
      this.applyTheme();
    });
    button("refresh-cw", "Reload (after changing the site's CSS)", () => { this.ready = null; this.photos.clear(); this.strings = {}; void this.update(); });
    this.stage = this.contentEl.createDiv("hs-preview-stage");
    this.frame = this.stage.createEl("iframe", { cls: "hs-preview-frame" });
    this.layout();
    const ro = new ResizeObserver(() => this.layout());
    ro.observe(this.stage);
    this.register(() => ro.disconnect());

    const soon = debounce(() => void this.update(), 450, true);
    this.registerEvent(this.app.workspace.on("active-leaf-change", leaf => {
      if (leaf?.view instanceof MarkdownView && this.plugin.post(leaf.view.file)) { this.file = leaf.view.file; soon(); }
    }));
    this.registerEvent(this.app.workspace.on("editor-change", (_e, info) => { if (info.file && info.file === this.file) soon(); }));
    this.registerEvent(this.app.vault.on("modify", f => {
      if (f === this.file) { soon(); return; }
      // A pull can replace the preview's own assets: drop the cached shell and
      // strings so the next draw uses the new CSS/text, no restart needed.
      const assets = [
        `${this.plugin.manifest.dir}/site.css`,
        this.plugin.path("output/css/site.css"),
        this.plugin.path("input/css/blocks.css"),
        this.plugin.path("input/css/fonts.css"),
        this.plugin.path("data/strings/en.yml"),
        this.plugin.path("data/strings/bn.yml"),
        this.plugin.path("input/_partials/_Icons.cshtml"),
      ];
      if (assets.includes(f.path)) { this.ready = null; this.strings = {}; soon(); }
    }));
    this.registerEvent(this.app.workspace.on("css-change", () => this.applyTheme()));

    const active = this.app.workspace.getActiveViewOfType(MarkdownView)?.file ?? this.plugin.lastPost;
    if (active && this.plugin.post(active)) this.file = active;
    await this.update();
  }

  /** Follow a post opened from somewhere else (the command, the menu). */
  show(file: TFile) { this.file = file; void this.update(); }

  /**
   * Size the frame to the width it pretends to be. PC width renders at
   * 1200px inside the iframe (so columns, wide blocks and margins lay out
   * as on a computer) and scales down to fit the pane; the frame's height
   * grows by the same factor, so scrolling covers the whole post. Inside
   * the iframe nothing changes — its own coordinates, scroll and the
   * double-tap line jump all work as before. A pane wider than 1200px
   * (desktop Obsidian) just gets its natural width, unscaled.
   */
  private layout() {
    if (!this.stage || !this.frame) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    if (!w || !h) return;
    const target = this.pc ? Math.max(PC_W, w) : Math.min(PHONE_W, w);
    const scale = Math.min(1, w / target);
    const st = this.frame.style;
    st.width = `${target}px`;
    st.height = `${h / scale}px`;
    st.left = `${Math.max(0, (w - target * scale) / 2)}px`;
    st.transform = scale < 1 ? `scale(${scale})` : "";
  }

  private dark() {
    return this.theme === "auto" ? document.body.hasClass("theme-dark") : this.theme === "dark";
  }

  private applyTheme() {
    this.frame.contentDocument?.documentElement.setAttribute("data-theme", this.dark() ? "dark" : "light");
  }

  private async read(path: string): Promise<string | null> {
    const p = normalizePath(path);
    return (await this.app.vault.adapter.exists(p)) ? this.app.vault.adapter.read(p) : null;
  }

  /** The shell: the site's CSS (fonts pointing into the vault) and icons. */
  private async loadShell(lang: string) {
    const path = (p: string) => this.plugin.path(p);
    // The built stylesheet has the theme's colours in it; the plugin keeps a copy for the phone, where there is no build.
    const site = (await this.read(path("output/css/site.css"))) ?? (await this.read(`${this.plugin.manifest.dir}/site.css`)) ?? "";
    const fonts = await this.plugin.siteFonts();
    const blocks = (await this.read(path("input/css/blocks.css"))) ?? "";
    const icons = await this.plugin.siteIcons();
    const strings = await this.stringsFor(lang);
    const html = shell(fonts + "\n" + site + "\n" + blocks + "\n" + styleText(strings), icons);
    await new Promise<void>(done => {
      this.frame.onload = () => done();
      this.frame.srcdoc = html;
    });
    // Double-click (double-tap) anything in the preview to go to its line in the note.
    this.frame.contentDocument?.addEventListener("dblclick", e => {
      const el = (e.target as HTMLElement).closest("[data-line]");
      if (el && this.file) void this.plugin.jumpTo(this.file, +el.getAttribute("data-line")! + this.bodyStart);
    });
  }

  private async stringsFor(lang: string) {
    if (!this.strings[lang]) {
      try { this.strings[lang] = parseYaml((await this.read(this.plugin.path(`data/strings/${lang}.yml`))) ?? "") ?? {}; }
      catch { this.strings[lang] = {}; }
    }
    return this.strings[lang];
  }

  /** A photo's shape and colour, read once per file version. */
  private async photo(folder: string, name: string): Promise<void> {
    const f = this.app.vault.getAbstractFileByPath(`${folder}/${name}`);
    if (!(f instanceof TFile)) { this.photos.delete(`${folder}/${name}`); return; }
    const key = f.path;
    if (this.photos.get(key)?.mtime === f.stat.mtime) return;
    const src = this.app.vault.getResourcePath(f);
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch { return; }
    let color = "#8a8576";
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      color = `rgb(${r} ${g} ${b})`;
    } catch { /* another origin: keep the neutral colour */ }
    this.photos.set(key, { src, aspect: img.naturalWidth / img.naturalHeight, color, mtime: f.stat.mtime });
  }

  async update() {
    this.contentEl.querySelector(".hs-preview-error")?.remove();
    try { await this.draw(); } catch (e) {
      console.error("hasib site preview", e);
      this.contentEl.insertAfter?.(createDiv({ cls: "hs-preview-error hs-hint is-warn", text: `The preview couldn't draw this: ${(e as Error)?.message ?? e}` }), this.contentEl.querySelector(".hs-preview-bar"));
    }
  }

  private async draw() {
    const file = this.file;
    if (!this.frame) return;
    const post = file ? this.plugin.post(file) : null;
    if (!file || !post) {
      if (!this.ready) this.frame.srcdoc = `<p style="font:14px system-ui;color:#888;padding:20px">Open a post (a file under input/) to see it here.</p>`;
      return;
    }
    if (this.lang !== post.lang) { this.ready = null; this.lang = post.lang; }
    if (!this.ready) this.ready = this.loadShell(post.lang);
    await this.ready;

    // The text as it is in the editor, which may be ahead of the file on disk.
    const view = this.app.workspace.getLeavesOfType("markdown").map(l => l.view as MarkdownView).find(v => v.file === file);
    const text = view ? view.editor.getValue() : await this.app.vault.cachedRead(file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    let fm: Record<string, unknown> = {};
    try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { /* half-typed front matter */ }
    const body = m ? text.slice(m[0].length) : text;
    this.bodyStart = m ? (m[0].match(/\n/g) ?? []).length : 0;
    const folder = this.plugin.photoFolder({ ...post, folder: String(fm.Photos ?? post.folder) });
    await Promise.all(photosNamed(body).map(n => this.photo(folder, n)));

    const html = article({
      body,
      lang: post.lang,
      folder: String(fm.Photos ?? post.folder),
      strings: await this.stringsFor(post.lang),
      photo: name => this.photos.get(`${folder}/${name}`) ?? null,
      title: String(fm.Title ?? file.basename),
      description: String(fm.Description ?? ""),
      published: fm.Published ? new Date(String(fm.Published)) : null,
      section: post.section || "life",
      draft: !!fm.Draft,
      story: String(fm.Story ?? ""),
      place: String(fm.Place ?? ""),
      when: String(fm.When ?? ""),
      author: this.plugin.author,
      seed: file.basename,
    });
    const doc = this.frame.contentDocument;
    if (!doc) return;
    doc.documentElement.lang = post.lang;
    doc.documentElement.dataset.section = post.section;
    this.applyTheme();
    doc.getElementById("main")!.innerHTML = html;
    if (this.lastLine >= 0) this.follow(file, this.lastLine, false);
  }

  /** The note's line for what's at the top of the preview now. */
  private visibleLine(): number {
    const doc = this.frame.contentDocument;
    if (!doc) return 0;
    let line = 0;
    for (const el of Array.from(doc.querySelectorAll<HTMLElement>("[data-line]"))) {
      if (el.getBoundingClientRect().top > 40) break;
      line = +el.dataset.line!;
    }
    return line + this.bodyStart;
  }

  /** Scrolls the preview to what the cursor is on, unless it's already in view. */
  follow(file: TFile, line: number, smooth = true) {
    if (file !== this.file) return;
    this.lastLine = line;
    const doc = this.frame.contentDocument, win = this.frame.contentWindow;
    if (!doc || !win) return;
    const target = line - this.bodyStart;
    let best: HTMLElement | null = null;
    for (const el of Array.from(doc.querySelectorAll<HTMLElement>("[data-line]"))) {
      if (+el.dataset.line! <= target) best = el; else break;
    }
    if (!best) { if (target < 0) win.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" }); return; }
    const top = best.getBoundingClientRect().top;
    if (top > win.innerHeight * 0.12 && top < win.innerHeight * 0.7) return;
    win.scrollTo({ top: Math.max(0, top + win.scrollY - win.innerHeight * 0.25), behavior: smooth ? "smooth" : "auto" });
  }

  static async open(plugin: SitePlugin, file: TFile | null) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(PREVIEW)[0];
    if (!leaf) {
      // Beside the note on a computer; its own tab on a phone, a swipe away from the note.
      leaf = Platform.isMobile ? workspace.getLeaf("tab") : workspace.getLeaf("split", "vertical");
      await leaf.setViewState({ type: PREVIEW, active: true });
    }
    await workspace.revealLeaf(leaf);
    if (file && leaf.view instanceof PreviewView) leaf.view.show(file);
  }
}
