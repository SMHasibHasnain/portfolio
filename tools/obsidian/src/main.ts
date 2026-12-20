import {
  App, arrayBufferToBase64, debounce, Editor, editorInfoField, FuzzySuggestModal, MarkdownView, Menu, Modal, normalizePath, Notice,
  FuzzyMatch, parseYaml, Platform, Plugin, PluginSettingTab, requestUrl, setIcon, Setting, TFile,
} from "obsidian";
import { BLOCK_GROUPS, BLOCK_HELP, blockText, CURSOR, DIVIDERS, exampleShortcode, FRAMES, frameName, LAYOUTS, MOMENT_LOOKS, SHORTCODE_NAMES } from "./catalog";
import { MOMENT_FRAMES, MOMENT_WIDE } from "./render";
import { day, digits, iso, Lang, time } from "./dates";
import { check, Issue, Links, LinkState, outsideLinks } from "./check";
import { isNovel, unrecognisedFrontMatter } from "./chapters";
import { LIBRARY, LibraryView } from "./library";
import { parts, seriesNames, SeriesModal } from "./series";
import { LiveRender, refreshLiveBlocks, shortcodeHighlighter } from "./editor";
import { allFontCss, scopeSiteCss } from "./liveblocks";
import { Renderer } from "./render";
import { styleText } from "./page";
import { photosNamed, PREVIEW, PreviewView } from "./preview";
import { DASHBOARD, DashboardView } from "./dashboard";
import { DeployWatch, repoFromGit, runGit } from "./sync";
import { publishWithGithub, pullFromGithub, pullPostFromGithub, resetToGithub } from "./github";
import { Card, sharePage } from "./sharecard";
import { KINDS, template } from "./templates";
import { Arg, findAll, get, photoLines, Shortcode, storySteps } from "./shortcodes";
import { ShortcodeSuggest } from "./suggest";
import { ShortcodeModal } from "./editform";
import { collectTags, DetailsExtras, DetailsModal, TopicOption } from "./details";
import { LivePreview, PhotoShapes, renderShortcode } from "./livepreview";
import { smartPaste } from "./smartpaste";
import { editorFontCss } from "./editorfonts";
import { attachToolbar, detachToolbar } from "./toolbar";
import { hiddenFolders, hidingCss } from "./explorer";
import { EditorView } from "@codemirror/view";
import { takenAt } from "./exif";
import { assemble, momentSpans, parseStructure, Segment, SegmentKind } from "./structure";
import { referencedOutside, Span, tidySpan } from "./deletion";
import { ConfirmDeleteModal, DeleteFile } from "./deleteform";
import { cropPhoto, goodName, isPhotoFile, pickFiles, processPhoto, slugify } from "./images";
import { cropName, fitAspect, Focus, focusAt, formatFocus, FULL, Handle, moveRect, parseFocus, Rect, resizeRect } from "./focuscrop";

interface Settings {
  /** Where the site's repo sits inside the vault: "" when the vault is the repo itself. */
  siteRoot: string;
  defaultLang: Lang;
  maxSize: number;
  quality: number;
  /** Pull with the Git plugin when Obsidian opens. */
  pullOnOpen: boolean;
  /** After Publish: commit, push and watch the deploy. */
  pushAfterPublish: boolean;
  /** owner/name on GitHub; empty: read from .git/config. */
  githubRepo: string;
  /** Fine-grained token: Actions: read for the deploy, Contents: read/write to publish with GitHub. */
  githubToken: string;
  /** Show only the folders for writing in the file list. */
  tidyFiles: boolean;
  /** The writing toolbar at the bottom of a post (phone only). */
  writingToolbar: boolean;
  /** A pasted link or terminal output becomes its block (yt, spotify, linkcard, terminal…). */
  smartPaste: boolean;
  /** "/" at the start of a line lists every block to insert. */
  slashMenu: boolean;
  /** Write in the site's own fonts (Newsreader, Fraunces, Hind Siliguri, JetBrains Mono). */
  editorFonts: boolean;
  /** Draw phase-1 shortcodes in the editor as the thing itself, not as chips. */
  liveBlocks: boolean;
  /** Obsidian itself in the website's colours, day and night (styles.css). */
  websiteTheme: boolean;
  /** Site preview at PC width (scaled to fit) instead of phone width; unset: phone on mobile, PC on desktop. */
  previewPc?: boolean;
}

const DEFAULTS: Settings = {
  siteRoot: "", defaultLang: "bn", maxSize: 2400, quality: 0.85,
  pullOnOpen: false, pushAfterPublish: false, githubRepo: "", githubToken: "",
  tidyFiles: true, writingToolbar: true, smartPaste: true, slashMenu: true, editorFonts: true, liveBlocks: true, websiteTheme: true,
};
const IMAGE = /\.(jpe?g|png|webp|gif)$/i;

/** A photo the modal works with: new from the phone (has data) or already in the post's folder. */
interface Pick {
  name: string;
  thumb: string;
  alt: string;
  note: string;
  /** The part a crop must keep, "30% 20%"; "" is the centre, the site's default. */
  focus?: string;
  data?: ArrayBuffer;
  taken?: Date | null;
}

/** The post being written, worked out from its path. */
export interface Post {
  file: TFile;
  lang: Lang;
  section: string;
  folder: string;
}

const q = (s: string) => `"${s.replace(/"/g, "”")}"`;
const attr = (k: string, v: string) => (v.trim() ? ` ${k}=${q(v.trim())}` : "");

export default class SitePlugin extends Plugin {
  settings: Settings = DEFAULTS;
  /** The post last open in an editor, for the preview to fall back on. */
  lastPost: TFile | null = null;
  /** The site owner's name, for blocks that sign things (receipts, comments …). */
  author = "";
  private known: Set<string> | null = null;
  private fonts: Promise<string> | null = null;
  deploy!: DeployWatch;
  /** Redraws which folders the file list hides. */
  tidy: () => void = () => {};
  /** Re-attach the top buttons and writing toolbar (after a settings change). */
  refreshChrome: () => void = () => {};
  /** The injected @font-face rules for the editor, and the siteRoot they were read for. */
  private fontStyle: HTMLStyleElement | null = null;
  private fontCssFor: string | null = null;
  /** Re-read the fonts after the site folder changes (not on every keystroke). */
  reapplyFonts = debounce(() => { void this.applyEditorFonts(); }, 800, true);
  /** Live blocks: the site's CSS/strings/icons, loaded once (see loadLiveAssets). */
  private liveAssets: { sheet: CSSStyleSheet | string; icons: string; strings: Record<Lang, Record<string, string>>; version: string } | null = null;
  private liveLoading: Promise<void> | null = null;
  private liveFontStyle: HTMLStyleElement | null = null;
  private liveShapes = new PhotoShapes(() => { this.liveCache.clear(); this.refreshLiveSoon(); });
  private liveCache = new Map<string, string>();
  refreshLiveSoon = debounce(() => this.refreshLive(), 300, true);

  /** Rebuild every editor's decorations (live blocks on/off, theme, assets, photo shapes). */
  refreshLive() {
    for (const v of this.views()) {
      const cm = (v.editor as unknown as { cm?: EditorView }).cm;
      cm?.dispatch({ effects: refreshLiveBlocks.of(null) });
    }
  }

  /**
   * The site's stylesheet for live blocks, scoped for a shadow root and parsed
   * once into a constructable stylesheet every widget adopts — so ten drawn
   * blocks cost one CSS parse, not ten. Strings and icons come along; the
   * @font-face rules go at document level (shadow roots can't be trusted
   * with them), pointing into the vault like the editor fonts.
   */
  loadLiveAssets(): Promise<void> {
    if (!this.settings.liveBlocks) return Promise.resolve();
    return (this.liveLoading ??= (async () => {
      try {
        const read = async (p: string) => {
          const path = normalizePath(p);
          return (await this.app.vault.adapter.exists(path)) ? this.app.vault.adapter.read(path) : "";
        };
        const site = (await read(this.path("output/css/site.css"))) || (await read(`${this.manifest.dir}/site.css`));
        const blocks = await read(this.path("input/css/blocks.css"));
        const strings = {
          en: (await this.strings("en")) as Record<string, string>,
          bn: (await this.strings("bn")) as Record<string, string>,
        };
        const css = scopeSiteCss(site + "\n" + blocks + "\n" + styleText(strings.en) + "\n"
          + styleText(strings.bn).replace(":root", ':host([lang="bn"])'));
        let sheet: CSSStyleSheet | string = css;
        try {
          const adopted = new CSSStyleSheet();
          adopted.replaceSync(css);
          sheet = adopted;
        } catch { /* no constructable stylesheets: each widget carries the text */ }
        this.liveAssets = { sheet, icons: await this.siteIcons(), strings, version: `${site.length}:${blocks.length}:${Date.now()}` };
        this.liveCache.clear();
        const fontsCss = await read(this.path("input/css/fonts.css"));
        if (fontsCss) {
          this.liveFontStyle ??= document.head.createEl("style", { attr: { id: "hs-live-fonts" } });
          this.liveFontStyle.textContent = allFontCss(fontsCss, sitePath => {
            const file = this.path(`input/${sitePath}`);
            return this.app.vault.getAbstractFileByPath(file) ? this.app.vault.adapter.getResourcePath(file) : null;
          });
        }
        this.refreshLive();
      } catch (e) { console.error("hasib site: live blocks", e); }
    })());
  }

  /** One shortcode as the site draws it, for the editor widget. Null keeps the chip. */
  renderLive(file: TFile, s: Shortcode, momentLook: string | null): LiveRender | null {
    const post = this.post(file);
    const assets = this.liveAssets;
    if (!post || !assets) return null;
    const photo = (name: string) => {
      const url = this.photoUrl(file, name);
      return url ? this.liveShapes.info(url) : null;
    };
    const key = `${file.path}|${assets.version}|${momentLook ?? ""}|${JSON.stringify(s)}`;
    let html = this.liveCache.get(key);
    if (html === undefined) {
      try {
        const r = new Renderer({
          body: "", lang: post.lang, folder: post.folder, strings: assets.strings[post.lang],
          photo, author: this.author, seed: file.basename,
        });
        html = r.shortcode(s);
        if (s.name === "moment" && momentLook)
          html = `<section class="leg leg--${momentLook}">${html}</section>`;
      } catch (e) { html = `<div class="hs-missing">${s.name}: ${String(e)}</div>`; }
      if (this.liveCache.size > 200) this.liveCache.clear();
      this.liveCache.set(key, html);
    }
    return {
      html, sheet: assets.sheet, icons: assets.icons, lang: post.lang,
      theme: document.body.hasClass("theme-dark") ? "dark" : "light",
      section: post.section, version: assets.version,
    };
  }

  /**
   * The site's fonts in the editor: @font-face rules from input/css/fonts.css,
   * pointing at the font files in the vault, plus the body class styles.css keys
   * the editor's font variables off. Off (or no fonts.css in the vault) removes
   * both, and Obsidian's own fonts come back. Only the subsets a post's text
   * needs are ever loaded, so this costs the phone almost nothing.
   */
  async applyEditorFonts() {
    const on = this.settings.editorFonts;
    document.body.toggleClass("hs-site-fonts", on);
    if (!on) { this.fontStyle?.remove(); this.fontStyle = null; this.fontCssFor = null; return; }
    if (this.fontStyle && this.fontCssFor === this.settings.siteRoot) return;
    const root = this.settings.siteRoot;
    let css = "";
    try {
      const p = this.path("input/css/fonts.css");
      if (await this.app.vault.adapter.exists(p) && await this.app.vault.adapter.exists(this.path("input/fonts"))) {
        css = editorFontCss(await this.app.vault.adapter.read(p), sitePath => {
          const file = this.path(`input/${sitePath}`);
          return this.app.vault.adapter.getResourcePath(file);
        });
      }
    } catch (e) { console.error("hasib site: editor fonts", e); }
    // The setting or the site folder may have changed while reading.
    if (!this.settings.editorFonts || this.settings.siteRoot !== root) return;
    this.fontStyle ??= document.head.createEl("style", { attr: { id: "hs-editor-fonts" } });
    this.fontStyle.textContent = css;
    this.fontCssFor = root;
  }

  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    // Each part starts on its own: one that fails doesn't take the rest down, and says why.
    const failed: string[] = [];
    const step = (name: string, run: () => void) => {
      try { run(); } catch (e) {
        console.error(`hasib site: ${name}`, e);
        failed.push(`${name}: ${(e as Error)?.message ?? e}`);
      }
    };
    step("settings", () => this.addSettingTab(new SiteSettings(this.app, this)));
    step("site fonts in the editor", () => {
      void this.applyEditorFonts();
      this.register(() => {
        document.body.removeClass("hs-site-fonts");
        this.fontStyle?.remove();
        this.fontStyle = null;
        this.fontCssFor = null;
      });
    });
    step("website theme", () => {
      document.body.toggleClass("hs-site-theme", this.settings.websiteTheme);
      this.register(() => document.body.removeClass("hs-site-theme"));
    });
    step("editor chips and live blocks", () => {
      this.registerEditorExtension(shortcodeHighlighter(
        (file, photo) => this.photoUrl(file, photo),
        (view, at) => this.editAt(view, at),
        { enabled: () => this.settings.liveBlocks, render: (file, sc, look) => this.renderLive(file, sc, look) },
      ));
      void this.loadLiveAssets();
      // Obsidian's light/dark switch redraws the drawn blocks in the other theme.
      const observer = new MutationObserver(() => this.refreshLive());
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      this.register(() => { observer.disconnect(); this.liveFontStyle?.remove(); this.liveFontStyle = null; });
    });
    step("asset cache refresh", () => {
      // A pull replaces site.css/strings/fonts under the running plugin: drop
      // the cached live assets and fonts so previews redraw with the new ones.
      const refreshAssets = debounce(() => {
        this.liveLoading = null;
        this.liveAssets = null;
        this.liveCache.clear();
        this.fonts = null;
        this.fontCssFor = null;
        void this.loadLiveAssets();
        void this.applyEditorFonts();
        this.refreshLive();
      }, 800, true);
      this.registerEvent(this.app.vault.on("modify", f => {
        const assets = [
          `${this.manifest.dir}/site.css`,
          this.path("output/css/site.css"),
          this.path("input/css/blocks.css"),
          this.path("input/css/fonts.css"),
          this.path("data/strings/en.yml"),
          this.path("data/strings/bn.yml"),
          this.path("input/_partials/_Icons.cshtml"),
        ];
        if (assets.includes(f.path)) refreshAssets();
      }));
    });
    step("preview follows the cursor", () => {
    // The preview follows the cursor.
    const follow = debounce((file: TFile, line: number) => {
      for (const l of this.app.workspace.getLeavesOfType(PREVIEW)) (l.view as PreviewView).follow(file, line);
    }, 250, true);
    this.registerEditorExtension(EditorView.updateListener.of(u => {
      if (!u.selectionSet && !u.docChanged) return;
      const file = u.state.field(editorInfoField, false)?.file;
      if (file && this.app.workspace.getLeavesOfType(PREVIEW).length) follow(file, u.state.doc.lineAt(u.state.selection.main.head).number - 1);
    }));
    });
    step("suggestions", () => this.registerEditorSuggest(new ShortcodeSuggest(this)));
    step("panes", () => {
      this.registerView(PREVIEW, leaf => new PreviewView(leaf, this));
      this.registerView(DASHBOARD, leaf => new DashboardView(leaf, this));
      this.registerView(LIBRARY, leaf => new LibraryView(leaf, this));
    });
    step("deploy status", () => {
      this.deploy = new DeployWatch(this.addStatusBarItem(), () => this.repo(), () => this.settings.githubToken, id => this.registerInterval(id));
    });
    void this.readProfile();
    this.app.workspace.onLayoutReady(() => {
      // A moment for the Git plugin to load first.
      if (this.settings.pullOnOpen) window.setTimeout(() => { try { runGit(this.app, "pull", true); } catch (e) { console.error("hasib site: pull", e); } }, 3000);
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", leaf => {
      if (leaf?.view instanceof MarkdownView && this.post(leaf.view.file)) this.lastPost = leaf.view.file;
    }));

    // In the order the menu shows them: what's used most first. `top` ones are also in the long-press menu.
    const actions: Action[] = [
      { id: "add-photos", group: "Write", name: "Add photos", icon: "image-plus", editor: true, top: true, run: e => this.addPhotosAny(e) },
      { id: "moment", group: "Write", name: "Add a moment (a stop on a trip)", icon: "map-pin", editor: true, top: true, run: e => this.addMoment(e) },
      { id: "block", group: "Write", name: "Add a block (tldr, quote, steps …)", icon: "blocks", editor: true, top: true, run: e => new BlockModal(this.app, e).open() },
      { id: "divider", group: "Write", name: "Add a divider line", icon: "minus", editor: true, run: e => new DividerModal(this.app, e).open() },
      { id: "edit", group: "Write", name: "Change the shortcode under the cursor (✎)", icon: "pencil", editor: true, top: true, run: e => this.editAtCursor(e) },
      { id: "preview", group: "See", name: "Site preview", icon: "eye", run: () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost) },
      { id: "share", group: "See", name: "How it looks when shared (Facebook, WhatsApp)", icon: "share-2", editor: true, run: () => this.shareCard() },
      { id: "publish", group: "Publish", name: "Check and publish", icon: "send", editor: true, top: true, run: () => this.checkPost(true) },
      { id: "check", group: "Publish", name: "Check the post (photos, alt text, links)", icon: "list-checks", editor: true, run: () => this.checkPost(false) },
      { id: "github-publish", group: "Publish", name: "Publish with GitHub (no GitSync needed)", icon: "github", editor: true, run: () => this.publishGithub() },
      { id: "details", group: "This post", name: "Post details (title, description, tags …)", icon: "list", editor: true, top: true, run: () => this.postDetails() },
      { id: "structure", group: "This post", name: "Post structure (drag pieces into order)", icon: "list-tree", editor: true, run: e => this.postStructure(e) },
      { id: "cover", group: "This post", name: "Choose the cover photo", icon: "image", editor: true, run: () => this.chooseCover() },
      { id: "series", group: "This post", name: "Series: add to one or change the part", icon: "list-ordered", editor: true, run: () => this.series() },
      { id: "translate", group: "This post", name: "Translation (বাংলা ⇄ English)", icon: "languages", editor: true, run: () => this.translation() },
      { id: "pinned", group: "This post", name: "Pin or unpin", icon: "pin", editor: true, run: () => this.togglePinned() },
      { id: "updated", group: "This post", name: "Mark as updated today", icon: "calendar-check", editor: true, run: () => this.markUpdated() },
      { id: "new-post", group: "Site", name: "New post", icon: "file-plus", run: () => this.newPost() },
      { id: "dashboard", group: "Site", name: "All posts", icon: "layout-list", run: () => DashboardView.open(this) },
      { id: "library", group: "Site", name: "All photos", icon: "images", run: () => LibraryView.open(this) },
      { id: "push", group: "Git", name: "Commit and push", icon: "upload-cloud", run: () => this.push() },
      { id: "pull", group: "Git", name: "Pull with the Git plugin (not the GitHub pull)", icon: "download-cloud", run: () => runGit(this.app, "pull") },
      { id: "github-pull-all", group: "Git", name: "Pull from GitHub (posts, photos, plugin)", icon: "github", run: () => this.pullGithubAll() },
      { id: "github-pull", group: "Git", name: "Pull this post from GitHub", icon: "download", editor: true, run: () => this.pullGithub() },
      { id: "github-reset", group: "Git", name: "Reset to GitHub (discard my local changes)", icon: "history", run: () => this.resetGithub() },
      { id: "deploy", group: "Git", name: "Check the deploy on GitHub", icon: "activity", run: () => this.deploy?.watch(0) },
    ];

    step("commands", () => {
    for (const a of actions) {
      if (a.editor) this.addCommand({ id: a.id, name: a.name, icon: a.icon, editorCallback: e => a.run(e) });
      else this.addCommand({ id: a.id, name: a.name, icon: a.icon, callback: () => a.run(null!) });
    }
    // Kept for anyone who had them on the phone's toolbar.
    this.addCommand({ id: "use-photos", name: "Use photos already in the post's folder", icon: "images", editorCallback: e => this.usePhotos(e) });
    this.addCommand({ id: "menu", name: "Post tools", icon: "pen-line", callback: () => this.openMenu(actions) });
    this.addRibbonIcon("pen-line", "Post tools", () => this.openMenu(actions));
    this.addRibbonIcon("eye", "Site preview", () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost));
    this.addRibbonIcon("layout-list", "All posts", () => DashboardView.open(this));
    this.addRibbonIcon("images", "All photos", () => LibraryView.open(this));
    });

    // Long-press (phone) or right click in the editor: the few used most, and the rest behind one item.
    this.registerEvent(this.app.workspace.on("editor-menu", (menu: Menu, editor: Editor) => {
      if (!this.post()) return;
      for (const a of actions.filter(x => x.top)) menu.addItem(i => i.setTitle(a.name).setIcon(a.icon).setSection("site").onClick(() => a.run(editor)));
      menu.addItem(i => i.setTitle("More post tools…").setIcon("pen-line").setSection("site").onClick(() => this.openMenu(actions)));
    }));

    // Buttons at the top of a post: add photos, see it, and every other tool.
    const buttons = () => {
      try { this.buttons(actions); } catch (e) { console.error("hasib site: buttons", e); }
    };
    this.refreshChrome = buttons;
    this.registerEvent(this.app.workspace.on("active-leaf-change", buttons));
    step("buttons at the top of a post", () => {
    this.app.workspace.onLayoutReady(buttons);
    this.registerEvent(this.app.workspace.on("file-open", buttons));
    this.registerEvent(this.app.workspace.on("layout-change", buttons));
    this.register(() => {
      for (const v of this.views()) {
        const view = v as MarkdownView & { hsButtons?: HTMLElement[] };
        view.hsButtons?.forEach(b => b.remove());
        delete view.hsButtons;
        const tb = view as MarkdownView & { hsToolbar?: HTMLElement };
        if (tb.hsToolbar) { detachToolbar(tb.hsToolbar); delete tb.hsToolbar; }
      }
    });
    });
    // A photo pasted or dropped into a post goes through Add photos (shrunk, EXIF gone, alt text),
    // instead of Obsidian's ![[Pasted image]] in the vault's root, which the site can't show.
    const takeImages = (files: FileList | null | undefined, evt: Event, editor: Editor) => {
      const images = Array.from(files ?? []).filter(isPhotoFile);
      const post = this.post(this.views().find(v => v.editor === editor)?.file ?? null);
      if (!images.length || !post || evt.defaultPrevented) return;
      evt.preventDefault();
      void this.prepare(images).then(picks => { if (picks.length) new PhotoModal(this, editor, post, picks).open(); });
    };
    step("tidy file list", () => {
      const style = document.head.createEl("style", { attr: { id: "hs-tidy-files" } });
      this.register(() => style.remove());
      this.tidy = () => { style.textContent = this.settings.tidyFiles ? hidingCss(hiddenFolders(this.app, this.settings.siteRoot)) : ""; };
      const soon = debounce(() => this.tidy(), 800, true);
      this.app.workspace.onLayoutReady(() => {
        this.tidy();
        this.registerEvent(this.app.vault.on("create", soon));
        this.registerEvent(this.app.vault.on("delete", soon));
        this.registerEvent(this.app.vault.on("rename", soon));
      });
    });
    step("pasting photos", () => {
      this.registerEvent(this.app.workspace.on("editor-paste", (evt, editor) => takeImages(evt.clipboardData?.files, evt, editor)));
      this.registerEvent(this.app.workspace.on("editor-drop", (evt, editor) => takeImages(evt.dataTransfer?.files, evt, editor)));
    });
    // Smart paste: a lone link becomes its block (yt, spotify, map, pen, figma, else a
    // link card), a link over words links the words, and plain terminal output or a stack
    // trace becomes a terminal/error block. Anything else pastes as it is.
    step("smart paste", () => {
      this.registerEvent(this.app.workspace.on("editor-paste", (evt, editor) => {
        if (!this.settings.smartPaste || evt.defaultPrevented) return;
        if (Array.from(evt.clipboardData?.files ?? []).some(isPhotoFile)) return; // photos, above
        const file = this.views().find(v => v.editor === editor)?.file ?? null;
        if (!this.post(file)) return;
        const text = evt.clipboardData?.getData("text/plain") ?? "";
        const made = smartPaste(text, editor.getSelection());
        if (!made) return;
        // Not inside a block, the front matter or a code fence: there, a paste is just text.
        const at = editor.posToOffset(editor.getCursor("from"));
        const whole = editor.getValue();
        const fm = /^---\r?\n[\s\S]*?\r?\n---/.exec(whole);
        if (fm && at < fm[0].length) return;
        if ((whole.slice(0, at).match(/^```/gm) ?? []).length % 2 === 1) return;
        if (findAll(whole, true).some(x => at > x.from && at < x.to)) return;
        evt.preventDefault();
        if (made.inline) { editor.replaceSelection(made.text); editor.focus(); }
        else insert(editor, made.text);
      }));
    });

    if (failed.length) new Notice(`hasib site: some parts didn't start. Send this to fix it:\n${failed.join("\n")}`, 0);
  }

  /** The buttons at the top of each open post (and none on other notes). */
  private buttons(actions: Action[]) {
    for (const v of this.views()) {
      const view = v as MarkdownView & { hsButtons?: HTMLElement[]; hsToolbar?: HTMLElement };
      const wantToolbar = Platform.isMobile && this.settings.writingToolbar && view.getMode() === "source" && !!this.post(view.file);
      if (wantToolbar && !view.hsToolbar) {
        view.hsToolbar = attachToolbar(view, {
          photo: e => this.addPhotosAny(e),
          block: e => new BlockModal(this.app, e).open(),
          divider: e => new DividerModal(this.app, e).open(),
        });
      } else if (!wantToolbar && view.hsToolbar) {
        detachToolbar(view.hsToolbar);
        delete view.hsToolbar;
      }
      const isPost = !!this.post(view.file);
      if (isPost && !view.hsButtons) {
        view.hsButtons = [
          view.addAction("pen-line", "Post tools", () => this.openMenu(actions)),
          view.addAction("eye", "Site preview", () => PreviewView.open(this, view.file)),
          view.addAction("image-plus", "Add photos", () => this.addPhotosAny(view.editor)),
        ];
      } else if (!isPost && view.hsButtons) {
        view.hsButtons.forEach(b => b.remove());
        delete view.hsButtons;
      }
    }
  }

  async saveSettings() { await this.saveData(this.settings); }

  /** The open notes' views. Tabs Obsidian hasn't loaded yet (after a restart) have no editor, so they're left out. */
  views(): MarkdownView[] {
    return this.app.workspace.getLeavesOfType("markdown").map(l => l.view).filter((v): v is MarkdownView => v instanceof MarkdownView && !!v.editor);
  }

  // ------------------------------------------------------------------ paths
  path(p: string) { return normalizePath(this.settings.siteRoot ? `${this.settings.siteRoot}/${p}` : p); }

  /** The post in a file; with no argument, the active file. A tab not loaded yet has no file: that's no post. */
  post(...args: [TFile | null | undefined] | []): Post | null {
    const file = args.length ? args[0] : this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return null;
    const input = this.path("input") + "/";
    if (!file.path.startsWith(input)) return null;
    const rest = file.path.slice(input.length).split("/");
    const lang: Lang = rest[0] === "bn" ? "bn" : "en";
    if (lang === "bn") rest.shift();
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    return { file, lang, section: rest.length > 1 ? rest[0] : "", folder: String(fm?.Photos ?? file.basename) };
  }

  needPost(): Post | null {
    const p = this.post();
    if (!p) new Notice("Open a post first (a file under input/).");
    return p;
  }

  photoFolder(post: Post) { return this.path(`photos/${post.folder}`); }

  /** The photo folder belongs to more than this post (Photos: elsewhere, or another post names it). */
  sharedPhotoFolder(post: Post): boolean {
    if (post.folder !== post.file.basename) return true;
    const input = this.path("input") + "/";
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (f === post.file || !f.path.startsWith(input)) continue;
      const cache = this.app.metadataCache.getFileCache(f);
      // A post the cache hasn't read yet might name this folder (or exist
      // only on GitHub in a translation): unknown means shared, so publish
      // never deletes remote photos another post may still use.
      if (!cache) return true;
      const fm = cache.frontmatter;
      if (String(fm?.Photos ?? f.basename) === post.folder) return true;
    }
    return false;
  }

  photoUrl(file: TFile | null, photo: string): string | null {
    const post = this.post(file);
    if (!post) return null;
    const f = this.app.vault.getAbstractFileByPath(`${this.photoFolder(post)}/${photo}`);
    return f instanceof TFile ? this.app.vault.getResourcePath(f) : null;
  }

  shot(name: string): string | null {
    const f = this.app.vault.getAbstractFileByPath(this.path(`docs/guidebook/shots/${name}.jpg`));
    return f instanceof TFile ? this.app.vault.getResourcePath(f) : null;
  }

  photosIn(post: Post): TFile[] {
    const prefix = this.photoFolder(post) + "/";
    return this.app.vault.getFiles().filter(f => f.path.startsWith(prefix) && !f.path.slice(prefix.length).includes("/") && IMAGE.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Which of these photo files may go to the trash with a deletion, and
   * which must stay. A file stays when anything outside the span being
   * deleted still names it: this post (front matter included — the cover
   * counts), or another post sharing the photo folder (the translation).
   * Files not in the folder aren't offered at all.
   */
  async photoFileChoices(post: Post, names: string[], text: string, span: Span): Promise<DeleteFile[]> {
    const folder = this.photoFolder(post);
    const out: DeleteFile[] = [];
    for (const name of [...new Set(names)]) {
      if (!name || !(this.app.vault.getAbstractFileByPath(`${folder}/${name}`) instanceof TFile)) continue;
      if (referencedOutside(text, name, span)) {
        out.push({ name, blocked: "it's still used elsewhere in this post" });
        continue;
      }
      let blocked: string | undefined;
      const input = this.path("input") + "/";
      for (const f of this.app.vault.getMarkdownFiles()) {
        if (f === post.file || !f.path.startsWith(input)) continue;
        const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
        if (String(fm?.Photos ?? f.basename) !== post.folder) continue;
        if ((await this.app.vault.cachedRead(f)).includes(name)) {
          blocked = `it's still used in ${f.basename}, which shares this photo folder`;
          break;
        }
      }
      out.push(blocked ? { name, blocked } : { name });
    }
    return out;
  }

  /** Photo files to the trash (recoverable there, unlike the text cut). */
  async trashPhotos(post: Post, names: string[]): Promise<void> {
    for (const name of names) {
      const f = this.app.vault.getAbstractFileByPath(`${this.photoFolder(post)}/${name}`);
      if (f) await this.app.fileManager.trashFile(f);
    }
  }

  async ensureFolder(path: string) {
    if (!(await this.app.vault.adapter.exists(path))) await this.app.vault.createFolder(path);
  }

  /** Saves new photos; a name already taken gets -2, -3 … */
  async save(post: Post, picks: Pick[]): Promise<void> {
    const folder = this.photoFolder(post);
    await this.ensureFolder(folder);
    for (const p of picks) {
      if (!p.data) continue;
      let base = slugify(p.name) || `${slugify(post.folder) || "photo"}-1`;
      let name = `${base}.jpg`;
      for (let n = 2; await this.app.vault.adapter.exists(`${folder}/${name}`); n++) name = `${base}-${n}.jpg`;
      await this.app.vault.createBinary(`${folder}/${name}`, p.data);
      p.name = name;
      p.data = undefined;
    }
  }

  /**
   * Crop a pick to the rectangle: the result is a NEW file (name-crop.jpg, numbered
   * if taken) in the post's photo folder and the pick points at it. The original
   * file is never touched. A pick still only on the phone is cropped in hand and
   * renamed the same way, so Save writes the crop and the phone keeps the original.
   * The focus point belonged to the old shape, so it is cleared.
   */
  async cropPick(post: Post, pick: Pick, rect: Rect): Promise<string> {
    const folder = this.photoFolder(post);
    const taken = new Set(this.photosIn(post).map(f => f.name));
    if (pick.data) {
      const cropped = await cropPhoto(pick.data, rect, pick.name);
      pick.data = cropped.data;
      pick.thumb = cropped.thumb;
      pick.name = cropName(pick.name || "photo", n => taken.has(n));
      pick.focus = "";
      return `Cropped. It will save as ${pick.name}; the original stays on the phone.`;
    }
    const file = this.app.vault.getAbstractFileByPath(`${folder}/${pick.name}`);
    if (!(file instanceof TFile)) throw new Error(`"${pick.name}" is not in the photo folder, so it can't be cropped.`);
    const cropped = await cropPhoto(await this.app.vault.readBinary(file), rect, pick.name);
    await this.ensureFolder(folder);
    const name = cropName(pick.name, n => taken.has(n));
    const made = await this.app.vault.createBinary(`${folder}/${name}`, cropped.data);
    pick.name = name;
    pick.thumb = this.app.vault.getResourcePath(made);
    pick.focus = "";
    return `Cropped to ${name}. The original is untouched.`;
  }

  // ------------------------------------------------------------------ actions
  openMenu(actions: Action[]) {
    const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor ?? null;
    new ActionModal(this.app, actions.filter(a => !a.editor || (editor && this.post())), a => a.run(editor!)).open();
  }

  async importFromPhone(_post: Post, multiple = true): Promise<Pick[]> {
    return this.prepare(await pickFiles(multiple));
  }

  /** Photos from outside the vault, made ready: upright, shrunk, EXIF gone (but the date kept). */
  async prepare(files: File[]): Promise<Pick[]> {
    if (!files.length) return [];
    const note = new Notice(`Getting ${files.length} photo${files.length > 1 ? "s" : ""} ready…`, 0);
    const picks: Pick[] = [];
    const failed: string[] = [];
    try {
      for (const f of files) {
        try {
          const taken = await takenAt(f);
          const p = await processPhoto(f, this.settings.maxSize, this.settings.quality, msg => note.setMessage(msg));
          picks.push({ name: goodName(f.name), thumb: p.thumb, alt: "", note: "", data: p.data, taken });
        } catch (e) {
          failed.push(String((e as Error).message ?? e)); // one bad photo doesn't lose the rest
        }
      }
    } finally {
      note.hide();
    }
    if (failed.length) new Notice(failed.join("\n"), 8000);
    return picks;
  }

  /** Add photos: from the phone, or from the post's folder when it has some. */
  addPhotosAny(editor: Editor) {
    const post = this.needPost();
    if (!post) return;
    if (!this.photosIn(post).length) return void this.addPhotos(editor);
    new ChoiceModal(this.app, "Which photos?", [
      ["From the phone", () => this.addPhotos(editor)],
      ["Already in the post's folder", () => this.usePhotos(editor)],
    ]).open();
  }

  /** The editor of the open post whose photos are in this folder, if there is one. */
  editorFor(folder: string): Editor | null {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView) ?? (this.lastPost ? this.views().find(v => v.file === this.lastPost) : undefined);
    const post = view ? this.post(view.file) : null;
    return view && post && post.folder === folder ? view.editor : null;
  }

  /** Photos from the post's folder into the post, through the photo form. */
  placePhotos(editor: Editor, files: TFile[]) {
    const view = this.views().find(v => v.editor === editor);
    const post = this.post(view?.file ?? null);
    if (!post) return;
    new PhotoModal(this, editor, post, files.map(f => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" }))).open();
  }

  series() {
    const post = this.needPost();
    if (!post) return;
    if (!["tech", "life"].includes(post.section)) return new Notice("Only tech and life posts can be in a series.");
    new SeriesModal(this, post).open();
  }

  /** What a link on the site points at, for the checklist. */
  links(): Links {
    const vault = this.app.vault;
    const has = (p: string) => !!vault.getAbstractFileByPath(this.path(p));
    // Made by the build, so not in input/.
    const MADE = /^\/(bn\/)?(og|api|tags|series|feeds?|writing|search|photos|img|assets|css|js|fonts|resources)(\/|$)|\.(xml|json|png|jpg|webp|svg|pdf)$/;
    return {
      site: (path: string): LinkState => {
        const p = path.replace(/\/+$/, "").replace(/\.html$/, "");
        if (!p) return "ok";
        const md = [`input${p}.md`, `input${p}/index.md`].find(has);
        if (md) {
          const f = vault.getAbstractFileByPath(this.path(md));
          return f instanceof TFile && this.app.metadataCache.getFileCache(f)?.frontmatter?.Draft ? "draft" : "ok";
        }
        if ([`input${p}.cshtml`, `input${p}/index.cshtml`, `input${p}`, `output${p}.html`, `output${p}/index.html`, `output${p}`].some(has)) return "ok";
        // The build makes these (tags, feeds, cards …), and the copy in output/ may be from before the post.
        return MADE.test(p) ? "ok" : "missing";
      },
    };
  }

  /** Turns an Obsidian embed (![[Pasted image.png]]) into a photo in the post's folder, through the photo form. */
  async adoptEmbed(post: Post, embed: { name: string; from: number; to: number }) {
    const file = this.app.metadataCache.getFirstLinkpathDest(embed.name, post.file.path);
    if (!file) return new Notice(`Can't find ${embed.name} in the vault.`);
    const data = await this.app.vault.readBinary(file);
    const type = file.extension === "png" ? "image/png" : file.extension === "webp" ? "image/webp" : "image/jpeg";
    const picks = await this.prepare([new File([data], file.name, { type })]);
    if (!picks.length) return;
    const leaf = this.app.workspace.getLeavesOfType("markdown").find(l => (l.view as MarkdownView).file === post.file) ?? this.app.workspace.getLeaf(false);
    if ((leaf.view as MarkdownView).file !== post.file) await leaf.openFile(post.file);
    const editor = (leaf.view as MarkdownView).editor;
    // The checklist counted from the start of the body; the editor counts from the top of the file.
    const text = editor.getValue();
    const at = text.indexOf(`[[${embed.name}`);
    const from = text.lastIndexOf("![[", at), to = text.indexOf("]]", at) + 2;
    if (at < 0 || from < 0) return new Notice("The embed has moved: run the check again.");
    new PhotoModal(this, editor, post, picks, { range: { from, to }, after: async () => {
      // The pasted original isn't needed once the post has its own copy.
      if (!/^photos\//.test(file.path.slice(this.settings.siteRoot ? this.settings.siteRoot.length + 1 : 0))) await this.app.fileManager.trashFile(file);
    } }).open();
  }

  async addPhotos(editor: Editor) {
    const post = this.needPost();
    if (!post) return;
    const picks = await this.importFromPhone(post);
    if (picks.length) new PhotoModal(this, editor, post, picks).open();
  }

  usePhotos(editor: Editor) {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new Notice(`No photos in ${this.photoFolder(post)} yet. Use "Add photos from the phone".`);
    new PhotoChooser(this, files, true, chosen => {
      const picks = chosen.map(f => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" }));
      new PhotoModal(this, editor, post, picks).open();
    }).open();
  }

  addMoment(editor: Editor) {
    const post = this.needPost();
    if (post) new MomentModal(this, editor, post).open();
  }

  chooseCover(forPost?: Post) {
    const post = forPost ?? this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new Notice("Add photos to the post first.");
    new PhotoChooser(this, files, false, ([f]) => this.setCover(post, f.name)).open();
  }

  async setCover(post: Post, name: string) {
    await this.app.fileManager.processFrontMatter(post.file, fm => { fm.CoverPhoto = name; });
    new Notice(`Cover: ${name}`);
  }

  /** Refuse to write properties into a file whose front matter Obsidian
   *  couldn't read: processFrontMatter would add a second --- block and
   *  leave the old Title:/Draft: lines as body text. */
  private async frontMatterGuard(post: Post): Promise<boolean> {
    const text = await this.app.vault.cachedRead(post.file);
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    if (!unrecognisedFrontMatter(fm, text)) return true;
    new Notice("This post's front matter isn't recognised: it starts with Title:/Description: lines but no opening ---. Add --- as the very first line first, or a second properties block would be created.", 10000);
    return false;
  }

  /** The front-matter form: every property, grouped, with explanations and choices. */
  async postDetails(focus?: "title" | "description" | "place" | "when" | "story", forPost?: Post) {
    const post = forPost ?? this.needPost();
    if (!post || !(await this.frontMatterGuard(post))) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const topics = await this.yaml("data/topics.yml");
    const options = (topics?.[post.section] as TopicOption[] | undefined) ?? [];
    // The finite choices for the form's dropdowns and chips.
    const work = this.path("input/work") + "/";
    const projects = this.app.vault.getMarkdownFiles()
      .filter(f => f.path.startsWith(work) && !f.path.slice(work.length).includes("/"))
      .map(f => f.basename).sort();
    const iconMap = await this.yaml("data/icons.yml");
    const icons = new Set<string>(Object.values(iconMap ?? {}).map(String));
    try { // the hand-drawn doodles, #d-… in the icons partial
      const partial = await this.app.vault.adapter.read(this.path("input/_partials/_Icons.cshtml"));
      for (const m of partial.matchAll(/id="(d-[a-z0-9-]+)"/g)) icons.add("#" + m[1]);
    } catch { /* no partial, no doodles */ }
    const extras: DetailsExtras = {
      projects, series: await seriesNames(this), icons: [...icons].sort(),
      photos: this.photosIn(post).map(f => f.name),
    };
    new DetailsModal(this.app, post, fm, options, collectTags(this.app, this.path("input") + "/"), focus, extras).open();
  }

  /** The whole post as cards — heading, paragraph, photo, block, moment — to drag into a new order. */
  postStructure(editor: Editor) {
    const post = this.needPost();
    if (!post) return;
    const structure = parseStructure(editor.getValue());
    if (structure.segments.length < 2) return new Notice("This post has only one piece — nothing to reorder yet.");
    new StructureModal(this, editor, post, structure).open();
  }

  /** From the checklist: jump to an issue in the post, opening its ✎ form when it has one. */
  async openIssue(post: Post, issue: Issue, addPhotos = false) {
    const leaf = this.app.workspace.getLeavesOfType("markdown").find(l => (l.view as MarkdownView).file === post.file)
      ?? this.app.workspace.getLeaf(false);
    if ((leaf.view as MarkdownView).file !== post.file) await leaf.openFile(post.file);
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    const editor = (leaf.view as MarkdownView).editor;
    if (addPhotos) return this.addPhotosAny(editor);
    const text = editor.getValue();
    const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text);
    const offset = Math.min((fm ? fm[0].length : 0) + (issue.at ?? 0), text.length);
    const pos = editor.offsetToPos(offset);
    editor.setCursor(pos);
    editor.scrollIntoView({ from: pos, to: pos }, true);
    editor.focus();
    if (issue.edit) {
      const sc = this.shortcodeAt(editor, offset);
      if (sc) this.edit(editor, sc, post.file);
    }
  }

  async togglePinned() {
    const post = this.needPost();
    if (!post) return;
    let now = false;
    await this.app.fileManager.processFrontMatter(post.file, fm => {
      now = !fm.Pinned;
      if (now) fm.Pinned = true; else delete fm.Pinned;
    });
    new Notice(now ? "Pinned: it shows in the remembered section." : "Not pinned any more.");
  }

  async markUpdated() {
    const post = this.needPost();
    if (!post) return;
    await this.app.fileManager.processFrontMatter(post.file, fm => { fm.Updated = iso(new Date()); });
    new Notice("Updated date set to today.");
  }

  /** The names of every shortcode the site has, read from its C# sources (class XShortcode). */
  async knownShortcodes(): Promise<Set<string> | null> {
    if (this.known) return this.known;
    const names = new Set<string>();
    const walk = async (dir: string) => {
      if (!(await this.app.vault.adapter.exists(dir))) return;
      const { files, folders } = await this.app.vault.adapter.list(dir);
      for (const f of files.filter(x => x.endsWith(".cs"))) {
        for (const m of (await this.app.vault.adapter.read(f)).matchAll(/class\s+(\w+)Shortcode\b/g)) names.add(m[1].toLowerCase());
      }
      for (const d of folders) await walk(d);
    };
    await walk(this.path("src"));
    // On the phone src/ isn't pulled: fall back to the catalog's list so the
    // unknown-shortcode check still runs instead of silently turning off.
    this.known = names.size ? names : new Set(SHORTCODE_NAMES);
    return this.known;
  }

  async checkPost(publish: boolean) {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    const text = view?.file === post.file ? view.editor.getValue() : await this.app.vault.read(post.file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    let fm: Record<string, unknown> = {};
    try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { return new Notice("The front matter (between the --- lines) has a mistake in it."); }
    const body = m ? text.slice(m[0].length) : text;
    const issues = check(fm, body, this.photosIn(post).map(f => f.name), await this.knownShortcodes(), ["tech", "life"].includes(post.section), this.links());
    new CheckModal(this, post, issues, publish, !!fm.Draft, outsideLinks(body)).open();
  }

  async publishNow(post: Post) {
    if (!(await this.frontMatterGuard(post))) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (view?.file === post.file) await view.save();
    await this.app.fileManager.processFrontMatter(post.file, f => { delete f.Draft; });
    if (!this.settings.pushAfterPublish) return new Notice("Draft removed. Commit and push to put it on the site.");
    new Notice("Draft removed. Pushing it to the site…");
    // Let the file save before the Git plugin looks at it. If the push can't
    // even start (no Git plugin), put Draft back: unpublished stays a draft.
    window.setTimeout(async () => {
      if (!this.push(this.postUrl(post))) {
        await this.app.fileManager.processFrontMatter(post.file, f => { f.Draft = true; });
        new Notice("Push didn't start, so Draft was put back. Use Publish with GitHub, or commit and push by hand.", 10000);
      }
    }, 1500);
  }

  /** A vault path as the repo knows it (the siteRoot prefix taken off). */
  repoPath(vaultPath: string) {
    const root = this.settings.siteRoot;
    return root && vaultPath.startsWith(root + "/") ? vaultPath.slice(root.length + 1) : vaultPath;
  }

  /**
   * Publish this post and its photos straight through the GitHub API, so the
   * phone needs neither GitSync nor Obsidian Git. Same red-item check first.
   */
  async publishGithub() {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (view?.file === post.file) await view.save(); // the publish reads from disk
    const text = view?.file === post.file ? view.editor.getValue() : await this.app.vault.read(post.file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    let fm: Record<string, unknown> = {};
    try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { return new Notice("The front matter (between the --- lines) has a mistake in it."); }
    const body = m ? text.slice(m[0].length) : text;
    const errors = check(fm, body, this.photosIn(post).map(f => f.name), await this.knownShortcodes(),
      ["tech", "life"].includes(post.section), this.links()).filter(i => i.level === "error");
    if (errors.length) {
      return new Notice(`Fix these first (Check the post shows them): ${errors.map(i => i.text).join(" ")}`, 10000);
    }
    // The photo folder must be one safe name under photos/: a Photos: value
    // with slashes or .. would point publish (and its deletions) elsewhere.
    if (!/^[\w][\w.-]*$/.test(post.folder) || post.folder.includes("..")) {
      return new Notice(`Photos: "${post.folder}" isn't a single folder name, so publishing won't touch it. Fix Photos: in Post details first.`, 10000);
    }
    // The post file plus the photos directly in its folder. Anything else
    // in there (a note, a stray file) is never uploaded — and its presence
    // also stops remote deletions, so a skipped file can't be deleted
    // from GitHub by being absent from the upload list.
    const prefix = this.photoFolder(post) + "/";
    const inFolder = this.app.vault.getFiles()
      .filter(f => f.path.startsWith(prefix) && !f.path.slice(prefix.length).includes("/"))
      .sort((a, b) => a.name.localeCompare(b.name));
    const photos = inFolder.filter(f => IMAGE.test(f.name));
    const strays = inFolder.filter(f => !IMAGE.test(f.name));
    if (strays.length) {
      new Notice(`Not uploaded (not photos): ${strays.map(f => f.name).join(", ")}. They stay on this device, and nothing is deleted from the folder on GitHub.`, 10000);
    }
    const since = Date.now();
    await publishWithGithub({
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      title: String(fm.Title ?? post.file.basename),
      postPath: this.repoPath(post.file.path),
      files: [post.file, ...photos].map(f => ({
        path: this.repoPath(f.path),
        read: () => this.app.vault.readBinary(f),
      })),
      photoDir: this.repoPath(this.photoFolder(post)),
      draft: !!fm.Draft,
      sharedFolder: this.sharedPhotoFolder(post) || strays.length > 0,
      removeDraft: async () => {
        await this.app.fileManager.processFrontMatter(post.file, f => { delete f.Draft; });
      },
      onPublished: () => void this.deploy?.watch(since, this.postUrl(post)),
    });
  }

  /** Replace this post's file with GitHub's copy (photos aren't pulled). */
  async pullGithub() {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (view?.file === post.file) await view.save(); // so a pending autosave can't overwrite the pull
    await pullPostFromGithub({
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      postPath: this.repoPath(post.file.path),
      apply: async text => { await this.app.vault.modify(post.file, text); },
    });
  }

  /**
   * Pull posts, photos, data and the plugin itself from GitHub through the API,
   * so the phone needs no GitSync. Local-only files are kept unless the confirm
   * modal's delete switch is turned on.
   */
  async pullGithubAll() {
    await pullFromGithub(await this.githubOptions());
  }

  /** Reset the whole vault to GitHub's master, discarding local changes. */
  async resetGithub() {
    await resetToGithub(await this.githubOptions());
  }

  private async githubOptions() {
    return {
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      siteRoot: this.settings.siteRoot,
      openPaths: this.views().filter(v => v.file).map(v => this.repoPath(v.file!.path)),
      flush: async () => { for (const v of this.views()) if (v.file) await v.save(); },
    };
  }

  newPost() { new NewPostModal(this).open(); }

  // ------------------------------------------------------------------ the site
  private async readProfile() {
    try {
      const p = parseYaml(await this.app.vault.adapter.read(this.path("data/profile.yml"))) ?? {};
      this.author = String(p.name ?? "");
      this.brand = String(p.wordmark || String(p.shortName ?? "").toLowerCase());
    } catch { /* no profile: blocks go unsigned */ }
    try {
      this.host = /^Host:\s*(\S+)/m.exec(await this.app.vault.adapter.read(this.path("settings.yml")))?.[1] ?? "";
    } catch { /* no settings.yml */ }
  }
  brand = "";
  host = "";

  /** The post's address on the live site. */
  postUrl(post: Post): string | undefined {
    if (!this.host || !post.section) return undefined;
    return `https://${this.host}/${post.lang === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}`;
  }

  async repo(): Promise<string | null> {
    return this.settings.githubRepo.trim() || (await repoFromGit(this.app, this.settings.siteRoot));
  }

  /** The site's @font-face rules, with the fonts inside as data: URLs (an iframe can't always load them from the vault). */
  siteFonts(): Promise<string> {
    return (this.fonts ??= (async () => {
      const read = async (p: string) => ((await this.app.vault.adapter.exists(p)) ? this.app.vault.adapter.read(p) : "");
      let css = await read(this.path("input/css/fonts.css"));
      for (const f of new Set([...css.matchAll(/url\((["']?)\/fonts\/([^)"']+)\1\)/g)].map(m => m[2]))) {
        const file = this.path(`input/fonts/${f}`);
        if (!(await this.app.vault.adapter.exists(file))) continue;
        const data = arrayBufferToBase64(await this.app.vault.adapter.readBinary(file));
        css = css.split(`/fonts/${f}`).join(`data:font/woff2;base64,${data}`);
      }
      return css;
    })());
  }

  /** The site's icon sprite (an svg of <symbol>s). */
  async siteIcons(): Promise<string> {
    const p = this.path("input/_partials/_Icons.cshtml");
    return (await this.app.vault.adapter.exists(p)) ? (await this.app.vault.adapter.read(p)).replace(/@\*[\s\S]*?\*@/g, "") : "";
  }

  /** Puts the cursor on a line of a note (from a double-tap in the preview). */
  async jumpTo(file: TFile, line: number) {
    const leaf = this.app.workspace.getLeavesOfType("markdown").find(l => (l.view as MarkdownView).file === file)
      ?? this.app.workspace.getLeaf(false);
    if ((leaf.view as MarkdownView).file !== file) await leaf.openFile(file);
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    const editor = (leaf.view as MarkdownView).editor;
    const pos = { line: Math.min(line, editor.lastLine()), ch: 0 };
    editor.setCursor(pos);
    editor.scrollIntoView({ from: pos, to: pos }, true);
    editor.focus();
  }

  // ------------------------------------------------------------------ translation
  /** The same post in the other language: opened beside this one, made first if there isn't one. */
  async translation() {
    const post = this.needPost();
    if (!post) return;
    if (!["tech", "life"].includes(post.section)) return new Notice("Only tech and life posts have translations.");
    const other: Lang = post.lang === "bn" ? "en" : "bn";
    const path = this.path(`input/${other === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}.md`);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) {
      const text = await this.app.vault.read(post.file);
      const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
      let fm: Record<string, unknown> = {};
      try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { return new Notice("The front matter has a mistake in it: fix it first."); }
      const key = String(fm.Translation ?? post.file.basename);
      // Same photos (the folder is shared), same facts; the words are left to be translated.
      const keep = ["Title", "Description", "Published", "Topic", "Tags", "CoverPhoto", "CoverAlt", "PilePhotos", "Place", "When", "Story", "Series", "SeriesPart"];
      const lines = ["---"];
      for (const k of keep) if (fm[k] !== undefined) lines.push(yamlLine(k, fm[k]));
      lines.push(`Photos: ${post.folder}`, `Translation: ${key}`, "Draft: true", "---", "");
      const body = m ? text.slice(m[0].length) : text;
      await this.ensureFolder(path.slice(0, path.lastIndexOf("/")));
      file = await this.app.vault.create(path, lines.join("\n") + "\n" + body);
      await this.app.fileManager.processFrontMatter(post.file, f => {
        f.Translation = key;
        if (!f.Photos) f.Photos = post.folder;
      });
      new Notice(`Made ${path} as a draft, with the same photos. Translate the words, the photos stay.`);
    }
    const open = this.app.workspace.getLeavesOfType("markdown").find(l => (l.view as MarkdownView).file === file);
    if (open) return this.app.workspace.revealLeaf(open);
    const leaf = this.app.workspace.getLeaf("split", "vertical");
    await leaf.openFile(file as TFile);
  }

  // ------------------------------------------------------------------ share card
  async shareCard() {
    const post = this.needPost();
    if (!post) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const text = await this.app.vault.read(post.file);
    const bn = post.lang === "bn";
    const strings = await this.strings(post.lang);
    const topics = await this.yaml("data/topics.yml");
    const topic = (topics?.[post.section] as Topic[] | undefined)?.find(t => t.key === fm.Topic);
    const section = String(strings[`sec.${post.section}`] ?? post.section).toLowerCase();
    const label = topic ? `${section} · ${bn && topic.nameBn ? topic.nameBn : topic.name}` : section;
    const published = fm.Published ? new Date(String(fm.Published)) : new Date();
    const month = String(strings[`month.${published.getMonth() + 1}`] ?? published.toLocaleString("en", { month: "long" }));
    const meta = String(strings["date.monthYear"] ?? "{month} {year}").replace("{month}", month).replace("{year}", digits(published.getFullYear(), post.lang));
    // The pile: PilePhotos, else the cover and then the photos in page order, at most three.
    const names: string[] = Array.isArray(fm.PilePhotos) && fm.PilePhotos.length ? fm.PilePhotos.map(String)
      : [...(fm.CoverPhoto ? [String(fm.CoverPhoto)] : []), ...photosNamed(text)].filter((v, i, a) => a.indexOf(v) === i);
    const photos = names.map(n => this.photoUrl(post.file, n)).filter((u): u is string => !!u).slice(0, 3);
    const built = this.path(`output/og/${post.lang === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}.png`);
    const theme = await this.yaml("data/theme.yml");
    const card: Card = {
      title: String(fm.Title ?? post.file.basename),
      description: String(fm.Description ?? ""),
      lang: post.lang,
      label,
      accent: accentOf(theme, post.section),
      warm: post.section === "life",
      meta,
      photos,
      caption: String(fm.Place ?? ""),
      icon: post.section === "tech" ? "d-terminal" : "d-coffee",
      brand: this.brand || "hasib",
      host: this.host,
      built: (await this.app.vault.adapter.exists(built)) ? this.app.vault.adapter.getResourcePath(built) : null,
      url: this.postUrl(post) ?? "",
    };
    new ShareModal(this.app, sharePage(card, await this.siteFonts(), await this.siteIcons())).open();
  }

  private async yaml(p: string): Promise<Record<string, unknown> | null> {
    try { return parseYaml(await this.app.vault.adapter.read(this.path(p))) ?? null; } catch { return null; }
  }

  private async strings(lang: Lang): Promise<Record<string, unknown>> {
    return (await this.yaml(`data/strings/${lang}.yml`)) ?? {};
  }

  // ------------------------------------------------------------------ editing what's there
  /** The shortcode at an offset in the open note, with its text range. */
  /** The shortcode whose tag starts at this offset, else the innermost one around it (a photo inside a block wins). */
  private shortcodeAt(editor: Editor, offset: number): Shortcode | null {
    const all = findAll(editor.getValue(), true);
    return all.find(s => s.from === offset)
      ?? all.filter(s => offset >= s.from && offset <= s.to).sort((a, b) => (a.to - a.from) - (b.to - b.from))[0]
      ?? null;
  }

  editAtCursor(editor: Editor) {
    const s = this.shortcodeAt(editor, editor.posToOffset(editor.getCursor()));
    if (!s) return new Notice("Put the cursor inside a <?! … ?> first.");
    this.edit(editor, s);
  }

  /** From the ✎ button in the editor: the note it's in may not be the active one. */
  editAt(view: EditorView, at: number) {
    const md = this.views().find(v => (v.editor as unknown as { cm?: EditorView }).cm === view);
    if (!md) return new Notice("Couldn't find this note's editor. Tap inside the note once and try again.");
    const s = this.shortcodeAt(md.editor, at);
    if (!s) return new Notice("Couldn't read this shortcode: is its tag closed with ?> or /?>");
    this.edit(md.editor, s, md.file);
  }

  edit(editor: Editor, s: Shortcode, file: TFile | null = null) {
    const range = { from: s.from, to: s.to };
    if (s.name === "divider") return new DividerModal(this.app, editor, range).open();
    const layout = LAYOUTS.find(l => l.id === s.name);
    // Everything that isn't a photo or a moment: its options and text in a form of its own,
    // with the block's options written out and a live preview in the post's language.
    if (s.name !== "moment" && !layout) {
      const lang = (file ? this.post(file) : this.post())?.lang ?? (file?.path.includes("/bn/") ? "bn" : "en");
      return new ShortcodeModal(this.app, editor, s, this, lang).open();
    }
    const post = file ? this.post(file) : this.needPost();
    if (!post) return new Notice("This note isn't a post (a file under input/).");
    if (s.name === "moment") return new MomentModal(this, editor, post, s.args, range).open();
    if (!layout) return;
    const url = (name: string) => this.photoUrl(post.file, name) ?? "";
    const picks: Pick[] = s.name === "photo" || s.name === "wide"
      ? [{ name: get(s.args, "src", 0) ?? "", alt: get(s.args, "alt", 1) ?? "", note: "", thumb: "", focus: formatFocus(parseFocus(get(s.args, "focus"))) }]
      : s.name === "story"
        ? storySteps(s.content).map(st => ({ name: st.file, alt: st.alt, note: st.text.trim(), thumb: "", focus: st.focus }))
        : photoLines(s.content).map(l => ({ name: l.file, alt: l.alt, note: l.note, thumb: "", focus: l.focus }));
    for (const p of picks) p.thumb = url(p.name);
    new PhotoModal(this, editor, post, picks, { layout: s.name, args: s.args, range }).open();
  }

  /** From the name suggestion: photos for one layout, from the phone or the folder. */
  photosFor(editor: Editor, layout: string) {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    const fromPhone = async () => {
      const picks = await this.importFromPhone(post);
      if (picks.length) new PhotoModal(this, editor, post, picks, { layout }).open();
    };
    if (!files.length) return void fromPhone();
    new ChoiceModal(this.app, "Which photos?", [
      ["From the phone", fromPhone],
      ["From the post's folder", () => new PhotoChooser(this, files, layout !== "photo" && layout !== "wide", chosen =>
        new PhotoModal(this, editor, post, chosen.map(f => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" })), { layout }).open()).open()],
    ]).open();
  }

  /** Commit and push with the Git plugin, then watch the deploy; `then` is opened from the status bar once it's live. */
  push(then?: string): boolean {
    const since = Date.now();
    const started = runGit(this.app, "sync");
    if (started) void this.deploy?.watch(since, then);
    return started;
  }
}

/** A front matter line, written the way the site's posts write them. */
function yamlLine(k: string, v: unknown): string {
  if (Array.isArray(v)) return `${k}: [${v.map(x => String(x)).join(", ")}]`;
  if (v instanceof Date) return `${k}: ${iso(v)}`;
  if (typeof v === "string") return /^[\w./-]+$/.test(v) && !/^(true|false|null|yes|no)$/i.test(v) ? `${k}: ${v}` : `${k}: ${q(v)}`;
  return `${k}: ${String(v)}`;
}

/** The section's colour in the light theme, as the social card uses it. */
function accentOf(theme: Record<string, unknown> | null, section: string): string {
  const fallback = section === "tech" ? "#2652b8" : section === "life" ? "#b5533c" : "#2652b8";
  const find = (o: unknown): string | null => {
    if (!o || typeof o !== "object") return null;
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
      if (k === section) {
        if (typeof v === "string" && v.startsWith("#")) return v;
        const light = (v as Record<string, unknown>)?.light;
        if (typeof light === "string") return light;
      }
      const deeper = find(v);
      if (deeper) return deeper;
    }
    return null;
  };
  return find(theme) ?? fallback;
}

interface Action { id: string; group: string; name: string; icon: string; editor?: boolean; top?: boolean; run: (e: Editor) => unknown }

interface Range { from: number; to: number }

/**
 * Puts text at the cursor on its own lines; CURSOR in the text marks where the cursor goes after.
 * With a range, replaces what is there instead (changing a shortcode that's already in the post).
 */
function insert(editor: Editor, text: string, range?: Range) {
  if (range) {
    const clean = text.replace(CURSOR, "");
    editor.replaceRange(clean, editor.offsetToPos(range.from), editor.offsetToPos(range.to));
    editor.setCursor(editor.offsetToPos(range.from + clean.length));
    editor.focus();
    return;
  }
  const cur = editor.getCursor();
  const line = editor.getLine(cur.line);
  const before = cur.ch > 0 || line.trim() ? (cur.ch > 0 ? "\n\n" : "") : "";
  const after = line.slice(cur.ch).trim() ? "\n\n" : "\n";
  const mark = text.indexOf(CURSOR);
  const clean = mark >= 0 ? text.slice(0, mark) + text.slice(mark + CURSOR.length) : text;
  const full = before + clean + after;
  editor.replaceRange(full, cur);
  const target = before.length + (mark >= 0 ? mark : clean.length + after.length);
  editor.setCursor(editor.offsetToPos(editor.posToOffset(cur) + target));
  editor.focus();
}

// ==================================================================== modals

const SEGMENT_ICONS: Record<SegmentKind, string> = {
  heading: "heading", chapter: "book-open", paragraph: "pilcrow", list: "list", code: "code", table: "table",
  quote: "quote", divider: "minus", photo: "image", block: "blocks", moment: "map-pin", html: "code-xml",
};

/** Post structure: every top-level piece as a card, dragged (or nudged with
 *  ↑ ↓) into a new order. Save rewrites the body in one editor transaction,
 *  so one undo puts it back; the front matter never moves. A moment card
 *  carries everything written under it, as the site draws it. */
class StructureModal extends Modal {
  private order: number[];
  private original: string;
  private listEl!: HTMLElement;
  private noteEl!: HTMLElement;
  private filtering = false;

  constructor(private plugin: SitePlugin, private editor: Editor, private post: Post,
    private structure: ReturnType<typeof parseStructure>) {
    super(plugin.app);
    this.order = structure.segments.map(s => s.id);
    this.original = editor.getValue();
  }

  onOpen() {
    this.setTitle("Post structure");
    this.modalEl.addClass("hs-modal", "hs-structure");
    const el = this.contentEl;
    el.createDiv({ cls: "hs-hint", text: "Drag a card by its handle to move that piece. A moment takes everything written under it. Nothing changes until Save." });
    const search = el.createEl("input", {
      cls: "hs-block-search", attr: { type: "search", placeholder: "Find a piece…" },
    });
    this.noteEl = el.createDiv("hs-hint");
    this.listEl = el.createDiv("hs-structure-list");
    this.draw();
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      this.filtering = !!q;
      this.noteEl.setText(q ? "Showing matches only — clear the search to drag pieces." : "");
      for (const card of Array.from(this.listEl.children) as HTMLElement[]) {
        const seg = this.structure.segments[Number(card.dataset.id)];
        card.toggleClass("is-hidden", !!q && !`${seg.kind} ${seg.label} ${seg.snippet}`.toLowerCase().includes(q));
      }
    });
    new Setting(el)
      .addButton(b => b.setButtonText("Cancel").onClick(() => this.close()))
      .addButton(b => b.setButtonText("Save order").setCta().onClick(() => this.save()));
  }

  private draw() {
    this.listEl.empty();
    for (const id of this.order) this.listEl.appendChild(this.card(this.structure.segments[id]));
  }

  private card(seg: Segment): HTMLElement {
    const card = createDiv("hs-structure-card");
    card.dataset.id = String(seg.id);
    const handle = card.createSpan("hs-structure-handle");
    setIcon(handle, "grip-vertical");
    handle.setAttribute("aria-label", `Drag to move: ${seg.label}`);
    const thumb = seg.photo ? this.plugin.photoUrl(this.post.file, seg.photo) : null;
    if (thumb) card.createEl("img", { cls: "hs-structure-thumb", attr: { src: thumb, alt: "" } });
    const main = card.createDiv("hs-structure-main");
    const head = main.createDiv("hs-structure-head");
    setIcon(head.createSpan("hs-structure-icon"), SEGMENT_ICONS[seg.kind]);
    head.createSpan({ cls: "hs-structure-label", text: seg.label });
    head.createSpan({ cls: "hs-structure-kind", text: seg.kind });
    if (seg.snippet && seg.snippet !== seg.label) main.createDiv({ cls: "hs-structure-snippet", text: seg.snippet });
    const moves = card.createDiv("hs-structure-moves");
    for (const [icon, by, label] of [["chevron-up", -1, "Move up"], ["chevron-down", 1, "Move down"]] as const) {
      const btn = moves.createEl("button", { cls: "hs-structure-move", attr: { type: "button", "aria-label": label } });
      setIcon(btn, icon);
      btn.onclick = () => this.nudge(seg.id, by);
    }
    handle.addEventListener("pointerdown", e => this.drag(e, card, handle));
    return card;
  }

  private nudge(id: number, by: number) {
    if (this.filtering) return;
    const at = this.order.indexOf(id);
    const to = at + by;
    if (to < 0 || to >= this.order.length) return;
    [this.order[at], this.order[to]] = [this.order[to], this.order[at]];
    this.draw();
    this.listEl.children[to]?.scrollIntoView({ block: "nearest" });
  }

  /** Pointer drag on the handle: the card follows the finger, neighbours
   *  make room live, and the list auto-scrolls near its edges. */
  private drag(e: PointerEvent, card: HTMLElement, handle: HTMLElement) {
    if (this.filtering) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const list = this.listEl;
    const grab = e.clientY - card.getBoundingClientRect().top; // where in the card the finger took hold
    let translate = 0;
    let scrollBy = 0;
    card.addClass("is-dragging");
    const timer = window.setInterval(() => { if (scrollBy) list.scrollTop += scrollBy; }, 16);

    const move = (ev: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const mid = ev.clientY - grab + rect.height / 2;
      // Swap with a neighbour once the dragged card's middle passes theirs.
      const cards = Array.from(list.children) as HTMLElement[];
      const at = cards.indexOf(card);
      const prev = cards[at - 1], next = cards[at + 1];
      if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) list.insertBefore(card, prev);
      else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) list.insertBefore(next, card);
      // Keep the card under the finger: layout top is the painted top minus
      // the transform already applied.
      const layoutTop = card.getBoundingClientRect().top - translate;
      translate = ev.clientY - grab - layoutTop;
      card.style.transform = `translateY(${translate}px)`;
      const box = list.getBoundingClientRect();
      scrollBy = ev.clientY < box.top + 48 ? -8 : ev.clientY > box.bottom - 48 ? 8 : 0;
    };
    const up = () => {
      window.clearInterval(timer);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      card.removeClass("is-dragging");
      card.style.transform = "";
      this.order = (Array.from(list.children) as HTMLElement[]).map(c => Number(c.dataset.id));
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  }

  private save() {
    if (this.editor.getValue() !== this.original) {
      this.noteEl.setText("The post changed while this was open, so nothing was saved. Close this and open Post structure again.");
      this.noteEl.addClass("is-warn");
      return;
    }
    const text = assemble(this.structure, this.order);
    this.close();
    if (text === this.original) return;
    const end = this.editor.offsetToPos(this.original.length);
    this.editor.transaction({ changes: [{ from: { line: 0, ch: 0 }, to: end, text }] });
    this.editor.focus();
    new Notice("Post reordered. Undo puts it back.");
  }

  onClose() { this.contentEl.empty(); }
}

class ActionModal extends FuzzySuggestModal<Action> {
  constructor(app: App, private actions: Action[], private pick: (a: Action) => void) {
    super(app);
    this.setPlaceholder("What do you want to do?");
  }
  getItems() { return this.actions; }
  getItemText(a: Action) { return a.name; }
  renderSuggestion(m: FuzzyMatch<Action>, el: HTMLElement) {
    el.addClass("hs-action");
    setIcon(el.createSpan("hs-action-icon"), m.item.icon);
    el.createSpan({ cls: "hs-action-name", text: m.item.name });
    el.createSpan({ cls: "hs-action-group", text: m.item.group });
  }
  onChooseItem(a: Action) { this.pick(a); }
}

class DividerModal extends FuzzySuggestModal<[string, string]> {
  constructor(app: App, private editor: Editor, private range?: Range) { super(app); this.setPlaceholder("Which line?"); }
  getItems() {
    // Changing one that's in the post: deleting it is one of the choices.
    return this.range ? [...DIVIDERS, ["__delete__", "delete this divider"] as [string, string]] : DIVIDERS;
  }
  getItemText([id, look]: [string, string]) { return id === "__delete__" ? "Delete: take this divider out of the post" : `${id}: ${look}`; }
  onChooseItem([id]: [string, string]) {
    if (id === "__delete__" && this.range) {
      const range = this.range;
      new ConfirmDeleteModal(this.app, this.editor, {
        title: "Delete this divider?",
        lines: ["The divider line goes out of the post."],
        options: [{ label: "Delete the divider", warning: true, span: tidySpan(this.editor.getValue(), range) }],
        stillThere: t => /^<\?!\s*divider(?![\w-])/.test(t.slice(range.from, range.from + 20)),
        done: "Deleted the divider.",
        closeForm: () => {},
      }).open();
    }
    else if (id === "label") new TextModal(this.app, "Words in the middle of the line", "পরের দিন", t => insert(this.editor, `<?! divider label ${q(t)} /?>`, this.range)).open();
    else insert(this.editor, id === "stars" ? "<?! divider /?>" : `<?! divider ${id} /?>`, this.range);
  }
}

/** Every block the site knows (all of BLOCK_HELP), grouped, searchable, with an example each. */
class BlockModal extends Modal {
  constructor(app: App, private editor: Editor) { super(app); }

  onOpen() {
    this.setTitle("Add a block");
    this.modalEl.addClass("hs-modal", "hs-block-picker");
    const el = this.contentEl;
    const search = el.createEl("input", {
      cls: "hs-block-search", attr: { type: "search", placeholder: "Search blocks, e.g. ticket, rating, map…" },
    });
    const list = el.createDiv("hs-block-list");
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      list.empty();
      let shown = 0;
      for (const group of BLOCK_GROUPS) {
        const ids = group.ids.filter(id => {
          const help = BLOCK_HELP[id];
          if (!help || !q) return !!help;
          return id.includes(q) || help.about.toLowerCase().includes(q)
            || help.options.some(o => o.name.toLowerCase().includes(q));
        });
        if (!ids.length) continue;
        list.createDiv({ cls: "hs-block-group", text: group.title });
        for (const id of ids) {
          shown++;
          const help = BLOCK_HELP[id];
          const row = list.createEl("button", { cls: "hs-block-row", attr: { type: "button" } });
          const head = row.createDiv("hs-block-row-head");
          head.createSpan({ cls: "hs-block-name", text: id });
          head.createSpan({ cls: "hs-block-about", text: help.about });
          const example = exampleShortcode(id, help).replace(/\s+/g, " ");
          row.createDiv({ cls: "hs-block-example-line", text: example.length > 110 ? example.slice(0, 110) + "…" : example });
          row.onclick = () => { this.close(); insert(this.editor, blockText(id)); };
        }
      }
      if (!shown) list.createDiv({ cls: "hs-hint", text: `No block matches "${search.value.trim()}".` });
    };
    search.addEventListener("input", draw);
    draw();
    setTimeout(() => search.focus(), 50);
  }

  onClose() { this.contentEl.empty(); }
}

class TextModal extends Modal {
  constructor(app: App, private title: string, private placeholder: string, private done: (text: string) => void) { super(app); }
  onOpen() {
    this.setTitle(this.title);
    let value = "";
    new Setting(this.contentEl).addText(t => {
      t.setPlaceholder(this.placeholder).onChange(v => (value = v));
      t.inputEl.addEventListener("keydown", e => { if (e.key === "Enter" && value.trim()) { this.close(); this.done(value.trim()); } });
      setTimeout(() => t.inputEl.focus(), 50);
    });
    new Setting(this.contentEl).addButton(b => b.setButtonText("Add").setCta().onClick(() => {
      if (!value.trim()) return;
      this.close();
      this.done(value.trim());
    }));
  }
  onClose() { this.contentEl.empty(); }
}

/** A grid of the post's photos to tap; one or several. */
class PhotoChooser extends Modal {
  private chosen: TFile[] = [];
  constructor(private plugin: SitePlugin, private files: TFile[], private many: boolean, private done: (files: TFile[]) => void) { super(plugin.app); }
  onOpen() {
    this.setTitle(this.many ? "Tap the photos, in order" : "Tap a photo");
    this.modalEl.addClass("hs-modal");
    const grid = this.contentEl.createDiv("hs-choose");
    for (const f of this.files) {
      const cell = grid.createDiv("hs-choose-cell");
      cell.createEl("img", { attr: { src: this.plugin.app.vault.getResourcePath(f), alt: "" } });
      const badge = cell.createSpan("hs-badge");
      cell.createDiv({ cls: "hs-choose-name", text: f.name });
      cell.onclick = () => {
        if (!this.many) { this.close(); this.done([f]); return; }
        const i = this.chosen.indexOf(f);
        if (i >= 0) this.chosen.splice(i, 1); else this.chosen.push(f);
        grid.querySelectorAll<HTMLElement>(".hs-choose-cell").forEach((c, n) => {
          const at = this.chosen.indexOf(this.files[n]);
          c.toggleClass("is-on", at >= 0);
          (c.querySelector(".hs-badge") as HTMLElement).setText(at >= 0 ? String(at + 1) : "");
        });
        void badge;
      };
    }
    if (this.many) new Setting(this.contentEl).addButton(b => b.setButtonText("Next").setCta().onClick(() => {
      if (!this.chosen.length) return new Notice("Tap at least one photo.");
      this.close();
      this.done(this.chosen);
    }));
  }
  onClose() { this.contentEl.empty(); }
}

/** Photos into the post: names, alt text, the layout, the frame and its extras. */
class PhotoModal extends Modal {
  private layout: string;
  private frame = "";
  private caption = "";
  private credit = "";
  private depicts = false;
  private size = "";
  private side = "";
  private place = "";
  private date = "";
  private label = "";
  private cover: boolean;
  private options!: HTMLElement;
  private shapes = new PhotoShapes(() => this.live.soon());
  private live = new LivePreview(this.plugin, this.post.lang, strings => {
    const s = findAll(this.code())[0];
    if (!s) return "";
    return renderShortcode(this.post.lang, strings, this.plugin.author, this.post.folder, s,
      file => { const pick = this.picks.find(x => x.name === file); return pick ? this.shapes.info(pick.thumb) : null; });
  });

  constructor(private plugin: SitePlugin, private editor: Editor, private post: Post, private picks: Pick[],
    private opts: { layout?: string; args?: Arg[]; range?: Range; after?: () => Promise<void> } = {}) {
    super(plugin.app);
    const n = picks.length;
    this.layout = opts.layout ?? (n === 1 ? "photo" : n === 2 ? "pair" : "grid");
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    this.cover = !fm?.CoverPhoto && !opts.args;
    // A novel's Place is the whole trip, not this photo's place: don't
    // pre-fill it, or saving a caption would stamp the trip on one scene.
    this.place = fm && isNovel(fm) ? "" : String(fm?.Place ?? "");
    if (opts.args) {
      // Changing one that's in the post: start from what it says now.
      const a = opts.args, single = this.layout === "photo" || this.layout === "wide";
      this.frame = get(a, "frame") ?? "";
      const mood = FRAMES.find(f => f.mood && f.mood === this.frame);
      if (mood) this.frame = mood.id;
      this.caption = get(a, "caption", single ? 2 : 0) ?? "";
      this.credit = get(a, "credit") ?? "";
      this.depicts = (get(a, "depicts") ?? "").toLowerCase() === "hasib";
      this.size = get(a, "size")?.[0] ?? "";
      this.side = get(a, "side") ?? "";
      this.place = get(a, "place") ?? "";
      this.date = get(a, "date") ?? "";
      this.label = get(a, "label") ?? "";
    }
    const taken = picks.find(p => p.taken)?.taken;
    if (taken) this.date = day(taken, post.lang);
  }

  onOpen() {
    this.setTitle(`${this.opts.args ? "Change: " : ""}${this.picks.length} photo${this.picks.length > 1 ? "s" : ""}`);
    this.modalEl.addClass("hs-modal");
    this.build();
  }

  /** The whole form; drawn again after a crop renames a photo. */
  private build() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createDiv({ cls: "hs-hint", text: "Focus / crop: tap the part a crop must keep (the file is untouched), or crop a new file out of the photo." });
    const list = contentEl.createDiv("hs-picks");
    this.picks.forEach((p, i) => {
      const row = list.createDiv("hs-pick");
      const shot = row.createDiv("hs-pick-shot");
      const img = shot.createEl("img", { attr: { src: p.thumb, alt: "" } });
      const at = parseFocus(p.focus);
      if (at) {
        img.style.objectPosition = p.focus!;
        shot.createSpan({ cls: "hs-focus-dot", attr: { style: `left:${at.x}%;top:${at.y}%` } });
      }
      const fields = row.createDiv("hs-pick-fields");
      if (p.data) {
        const name = fields.createEl("input", { type: "text", attr: { placeholder: "file name in English: bamboo-raft", value: p.name } });
        name.oninput = () => { p.name = name.value; this.live.soon(); };
      } else fields.createDiv({ cls: "hs-pick-name", text: p.name });
      const alt = fields.createEl("textarea", { attr: { rows: "2", placeholder: "What's in it, for someone who can't see it (alt)" } });
      alt.value = p.alt;
      alt.oninput = () => { p.alt = alt.value; this.live.soon(); };
      const note = fields.createEl("textarea", { cls: "hs-note", attr: { rows: "1", placeholder: "" } });
      note.value = p.note;
      note.oninput = () => { p.note = note.value; this.live.soon(); };
      const tools = fields.createDiv("hs-pick-tools");
      const fc = tools.createEl("button", { text: p.focus ? `Focus ${p.focus} · crop` : "Focus / crop" });
      fc.onclick = () => new FocusCropModal(this.plugin, p, async result => {
        if (result.rect) {
          try { new Notice(await this.plugin.cropPick(this.post, p, result.rect)); }
          catch (e) { new Notice(`Couldn't crop: ${(e as Error).message}`); }
          this.build(); // the photo has a new name and shape
          return;
        }
        if (result.focus !== undefined) {
          p.focus = result.focus;
          fc.setText(p.focus ? `Focus ${p.focus} · crop` : "Focus / crop");
          shot.querySelector(".hs-focus-dot")?.remove();
          const at = parseFocus(p.focus);
          img.style.objectPosition = p.focus ?? "";
          if (at) shot.createSpan({ cls: "hs-focus-dot", attr: { style: `left:${at.x}%;top:${at.y}%` } });
          this.live.soon();
        }
      }).open();
      row.dataset.i = String(i);
    });

    new Setting(contentEl).setName("Layout").addDropdown(d => {
      for (const l of LAYOUTS) d.addOption(l.id, l.name);
      d.setValue(this.layout).onChange(v => { this.layout = v; this.frame = ""; this.draw(); });
    });
    this.live.mount(contentEl);
    this.options = contentEl.createDiv();
    this.draw();

    // Changing one that's in the post: it can also come out of the post.
    // (Not when adding: there's nothing in the post to delete yet.)
    if (this.opts.args && this.opts.range) new Setting(contentEl)
      .setName(this.picks.length > 1 ? "Delete these photos" : "Delete this photo")
      .setDesc("Out of the post. You'll be asked first; the files stay unless you say so.")
      .addButton(b => b.setButtonText("Delete").setWarning().onClick(() => void this.askDelete()));
    new Setting(contentEl).addButton(b => b.setButtonText(this.opts.args ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
  }

  private async askDelete() {
    const range = this.opts.range!;
    const layout = this.opts.layout ?? this.layout; // as written, even if the form changed it
    const text = this.editor.getValue();
    const span = tidySpan(text, range);
    const names = this.picks.map(p => p.name);
    const many = names.length > 1;
    new ConfirmDeleteModal(this.app, this.editor, {
      title: many ? "Delete these photos?" : "Delete this photo?",
      lines: [`The ${layout} with ${names.join(", ")} goes out of the post.`],
      options: [{ label: many ? "Delete the photos" : "Delete the photo", warning: true, span }],
      files: await this.plugin.photoFileChoices(this.post, names, text, span),
      trash: files => this.plugin.trashPhotos(this.post, files),
      stillThere: t => new RegExp(`^<\\?!\\s*${layout}(?![\\w-])`).test(t.slice(range.from, range.from + layout.length + 10)),
      done: many ? "Deleted the photos." : "Deleted the photo.",
      closeForm: () => this.close(),
    }).open();
  }

  private draw() {
    const el = this.options;
    el.empty();
    const layout = LAYOUTS.find(l => l.id === this.layout)!;
    const n = this.picks.length;
    const warn = n < layout.count[0] ? `wants at least ${layout.count[0]} photos` : n > layout.count[1] ? `shows at most ${layout.count[1]}` : "";
    el.createDiv({ cls: "hs-hint" + (warn ? " is-warn" : ""), text: warn ? `${layout.hint} It ${warn}.` : layout.hint });
    this.preview(el, `layout-${layout.id}`);

    // What the extra line under each photo means for this layout.
    const notePh = this.layout === "scatter" ? "handwritten note under the print" : this.layout === "story" ? "the text beside this photo" : "";
    this.contentEl.querySelectorAll<HTMLTextAreaElement>(".hs-note").forEach(i => { i.placeholder = notePh; i.rows = this.layout === "story" ? 3 : 1; i.toggle(!!notePh); });

    if (layout.frames.length > 1) {
      new Setting(el).setName("Frame").setDesc("How the photo is dressed. A mood name works too.").addDropdown(d => {
        for (const f of layout.frames) d.addOption(f, frameName(f));
        d.setValue(this.frame).onChange(v => { this.frame = v; this.draw(); });
      });
      if (this.frame) this.preview(el, `frame-${this.frame}`);
    }

    new Setting(el).setName("Caption").addText(t => t.setValue(this.caption).onChange(v => { this.caption = v; this.live.soon(); }));
    new Setting(el).setName("Photo credit").setDesc("Who took it, if not you. Prints small under the caption and goes to Google Images.").addText(t => t.setValue(this.credit).onChange(v => { this.credit = v; this.live.soon(); }));
    new Setting(el).setName(this.picks.length > 1 ? "I am in these photos" : "I am in this photo")
      .setDesc("Ties the photo to you on Google Images, even when a friend took it. Name yourself in the alt text too." + (this.picks.length > 1 ? " On a row it names every photo in the row." : ""))
      .addToggle(t => t.setValue(this.depicts).onChange(v => { this.depicts = v; this.live.soon(); }));

    if (this.layout === "photo") {
      new Setting(el).setName("Size").addDropdown(d => d.addOptions({ "": "Normal", s: "Small", l: "Large" }).setValue(this.size).onChange(v => { this.size = v; this.live.soon(); }));
      if (!["boarding-pass", "postcard"].includes(this.frame))
        new Setting(el).setName("Beside the text").setDesc("The text wraps around it; on a phone it sits on its own.")
          .addDropdown(d => d.addOptions({ "": "No", left: "Left", right: "Right" }).setValue(this.side).onChange(v => { this.side = v; this.live.soon(); }));
    }

    const f = FRAMES.find(x => x.id === this.frame);
    const wants = new Set<string>(f?.wants ?? []);
    if (this.layout === "booth") { wants.add("place"); wants.add("date"); }
    if (f?.hint) el.createDiv({ cls: "hs-hint", text: f.hint });
    if (wants.has("place")) new Setting(el).setName("Place").addText(t => t.setValue(this.place).onChange(v => { this.place = v; this.live.soon(); }));
    if (wants.has("date")) new Setting(el).setName("Date").addText(t => t.setValue(this.date).onChange(v => { this.date = v; this.live.soon(); }));
    if (wants.has("label")) new Setting(el).setName("Label").addText(t => t.setValue(this.label).onChange(v => { this.label = v; this.live.soon(); }));

    if (!this.opts.args) new Setting(el).setName("Make the first photo the cover").setDesc("Shown in the lists, the share card and Google; not on the page.")
      .addToggle(t => t.setValue(this.cover).onChange(v => (this.cover = v)));
    this.live.soon();
  }

  private preview(el: HTMLElement, shot: string) {
    const src = this.plugin.shot(shot);
    if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
  }

  private async finish() {
    const missing = this.picks.filter(p => !p.alt.trim()).length;
    if (missing) return new Notice(`Write the alt text for ${missing === 1 ? "the photo" : `all ${missing} photos`}: it's what a screen reader says, and what Google reads.`);
    this.close();
    try {
      await this.plugin.save(this.post, this.picks);
    } catch (e) {
      return new Notice(`Couldn't save the photos: ${(e as Error).message}`);
    }
    insert(this.editor, this.code(), this.opts.range);
    if (this.cover) await this.plugin.setCover(this.post, this.picks[0].name);
    await this.opts.after?.();
  }

  private code(): string {
    const l = this.layout;
    const opts = attr("frame", this.frame) + attr("size", this.size) + attr("side", this.side) +
      attr("place", this.place && this.wants("place") ? this.place : "") + attr("date", this.date && this.wants("date") ? this.date : "") +
      attr("label", this.label && this.wants("label") ? this.label : "");
    const cap = attr("caption", this.caption) + attr("credit", this.credit) + (this.depicts ? attr("depicts", "hasib") : "");
    if (l === "photo" || l === "wide") {
      const p = this.picks[0];
      return `<?! ${l} ${p.name}${opts}${attr("alt", p.alt)}${cap}${attr("focus", p.focus ?? "")} /?>`;
    }
    const lines = this.picks.map(p => {
      const focus = p.focus ? ` | focus ${p.focus}` : "";
      if (l === "story") return `@ ${p.name} | ${p.alt.trim()}${focus}\n${p.note.trim() || "…"}`;
      if (p.focus) return `${p.name} | ${p.alt.trim()} | ${l === "scatter" ? p.note.trim() : ""}${focus}`;
      if (l === "scatter" && p.note.trim()) return `${p.name} | ${p.alt.trim()} | ${p.note.trim()}`;
      return `${p.name} | ${p.alt.trim()}`;
    });
    return `<?! ${l}${opts}${cap} ?>\n${lines.join(l === "story" ? "\n\n" : "\n")}\n<?!/ ${l} ?>`;
  }

  private wants(field: string) {
    if (this.layout === "booth" && field !== "label") return true;
    return !!FRAMES.find(x => x.id === this.frame)?.wants.includes(field as "place");
  }

  onClose() { this.contentEl.empty(); }
}

/**
 * Focus and crop for one photo, on the photo itself. Focus: tap the part a
 * crop must keep — written into the post, the file untouched. Crop: drag a
 * rectangle (aspect presets optional); Apply hands the rectangle back and the
 * caller writes a new file beside the original, which stays as it is.
 */
class FocusCropModal extends Modal {
  private mode: "focus" | "crop" = "focus";
  private focus: Focus;
  private rect: Rect = { ...FULL };
  private aspect: number | null = null;
  private imgW = 0;
  private imgH = 0;
  private stage!: HTMLElement;
  private marker!: HTMLElement;
  private box!: HTMLElement;
  private note!: HTMLElement;

  constructor(private plugin: SitePlugin, private pick: Pick,
    private done: (result: { focus?: string; rect?: Rect }) => void) {
    super(plugin.app);
    this.focus = parseFocus(pick.focus) ?? { x: 50, y: 50 };
  }

  onOpen() {
    this.setTitle(`Focus / crop: ${this.pick.name}`);
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    const tabs = el.createDiv("hs-fc-tabs");
    const focusTab = tabs.createEl("button", { text: "Focus point" });
    const cropTab = tabs.createEl("button", { text: "Crop" });
    const wrap = el.createDiv("hs-fc-wrap");
    this.stage = wrap.createDiv("hs-fc-stage");
    const img = this.stage.createEl("img", { attr: { src: this.pick.thumb, alt: "" } });
    img.onload = () => { this.imgW = img.naturalWidth; this.imgH = img.naturalHeight; };
    this.box = this.stage.createDiv("hs-fc-box");
    for (const h of ["nw", "ne", "sw", "se"] as Handle[])
      this.box.createSpan({ cls: `hs-fc-handle hs-fc-${h}`, attr: { "data-handle": h } });
    this.marker = this.stage.createSpan("hs-focus-dot hs-fc-marker");
    this.note = el.createDiv("hs-hint");
    const presets = el.createDiv("hs-fc-presets");
    const presetBtns: HTMLButtonElement[] = [];
    for (const [label, aspect] of [["Free", null], ["1:1", 1], ["4:5", 4 / 5], ["4:3", 4 / 3], ["16:9", 16 / 9]] as [string, number | null][]) {
      const b = presets.createEl("button", { text: label });
      b.onclick = () => {
        this.aspect = aspect;
        if (aspect && this.imgW) this.rect = fitAspect(aspect, this.imgW, this.imgH);
        presetBtns.forEach(x => x.toggleClass("is-on", x === b));
        this.draw();
      };
      presetBtns.push(b);
    }
    presetBtns[0].addClass("is-on");

    const show = (mode: "focus" | "crop") => {
      this.mode = mode;
      focusTab.toggleClass("is-on", mode === "focus");
      cropTab.toggleClass("is-on", mode === "crop");
      presets.toggle(mode === "crop");
      this.draw();
    };
    focusTab.onclick = () => show("focus");
    cropTab.onclick = () => show("crop");

    this.stage.addEventListener("pointerdown", e => this.drag(e));
    new Setting(el)
      .addButton(b => b.setButtonText("Centre").onClick(() => { this.focus = { x: 50, y: 50 }; this.draw(); }))
      .addButton(b => b.setButtonText("Cancel").onClick(() => this.close()))
      .addButton(b => b.setButtonText("Done").setCta().onClick(() => {
        if (this.mode === "crop") {
          if (this.rect.w >= 0.999 && this.rect.h >= 0.999) return new Notice("Drag a corner of the rectangle first — that is the whole photo.");
          this.close();
          this.done({ rect: this.rect });
        } else {
          this.close();
          this.done({ focus: formatFocus(this.focus) });
        }
      }));
    show("focus");
  }

  private draw() {
    const pct = (v: number) => `${v * 100}%`;
    this.marker.toggle(this.mode === "focus");
    this.marker.style.left = `${this.focus.x}%`;
    this.marker.style.top = `${this.focus.y}%`;
    this.box.toggle(this.mode === "crop");
    this.box.style.left = pct(this.rect.x);
    this.box.style.top = pct(this.rect.y);
    this.box.style.width = pct(this.rect.w);
    this.box.style.height = pct(this.rect.h);
    this.note.setText(this.mode === "focus"
      ? `Focus ${this.focus.x}% ${this.focus.y}% — tap the part a crop must keep (a face, the peak). Written into the post; the photo file is untouched.`
      : "Drag the corners, or drag inside to move. Apply makes a new file (name-crop.jpg) beside the original — the original stays.");
  }

  private drag(e: PointerEvent) {
    e.preventDefault();
    const stage = this.stage.getBoundingClientRect();
    const handle = (e.target as HTMLElement).dataset?.handle as Handle | undefined;
    const startX = e.clientX, startY = e.clientY;
    const startRect = { ...this.rect };
    const inside = this.mode === "crop" && !handle
      && (e.clientX - stage.left) / stage.width >= this.rect.x
      && (e.clientX - stage.left) / stage.width <= this.rect.x + this.rect.w
      && (e.clientY - stage.top) / stage.height >= this.rect.y
      && (e.clientY - stage.top) / stage.height <= this.rect.y + this.rect.h;
    const setFocus = (ev: PointerEvent) => {
      this.focus = focusAt(ev.clientX - stage.left, ev.clientY - stage.top, stage.width, stage.height);
      this.draw();
    };
    if (this.mode === "focus") setFocus(e);
    this.stage.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / stage.width, dy = (ev.clientY - startY) / stage.height;
      if (this.mode === "focus") setFocus(ev);
      else if (handle) { this.rect = resizeRect(startRect, handle, dx, dy, this.aspect, this.imgW, this.imgH); this.draw(); }
      else if (inside) { this.rect = moveRect(startRect, dx, dy); this.draw(); }
    };
    const up = () => {
      this.stage.removeEventListener("pointermove", move);
      this.stage.removeEventListener("pointerup", up);
      this.stage.removeEventListener("pointercancel", up);
    };
    this.stage.addEventListener("pointermove", move);
    this.stage.addEventListener("pointerup", up);
    this.stage.addEventListener("pointercancel", up);
  }

  onClose() { this.contentEl.empty(); }
}

/** One stop on a trip: a heading in the margin with the date, time, place and a photo. */
class MomentModal extends Modal {
  private shapes = new PhotoShapes(() => this.live.soon());
  private live = new LivePreview(this.plugin, this.post.lang, strings => {
    const s = findAll(this.code())[0];
    if (!s) return "";
    return renderShortcode(this.post.lang, strings, this.plugin.author, this.post.folder, s,
      file => this.photo && this.photo.name === file ? this.shapes.info(this.photo.thumb) : null);
  });
  private title = "";
  private date: string;
  private time: string;
  private place: string;
  private photo: Pick | null = null;
  /** The photo file the moment names in the post now (for Delete), even if the form picks another. */
  private originalPhoto = "";
  private alt = "";
  private caption = "";
  private credit = "";
  private depicts = false;
  private look = "";
  private frame = "";
  private focus = "";

  constructor(private plugin: SitePlugin, private editor: Editor, private post: Post, args?: Arg[], private range?: Range) {
    super(plugin.app);
    const now = new Date();
    this.date = day(now, post.lang);
    this.time = time(now, post.lang);
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    // A novel's Place is the whole trip; a moment's place is this scene's.
    this.place = fm && isNovel(fm) ? "" : String(fm?.Place ?? "");
    if (args) {
      this.title = get(args, "title", 0) ?? "";
      this.date = get(args, "date", 1) ?? "";
      this.time = get(args, "time", 2) ?? "";
      this.place = get(args, "place", 3) ?? "";
      const file = get(args, "photo", 4);
      if (file) {
        this.originalPhoto = file;
        this.photo = { name: file, thumb: plugin.photoUrl(post.file, file) ?? "", alt: "", note: "" };
      }
      this.alt = get(args, "alt", 5) ?? "";
      this.caption = get(args, "caption") ?? "";
      this.credit = get(args, "credit") ?? "";
      this.depicts = (get(args, "depicts") ?? "").toLowerCase() === "hasib";
      this.look = get(args, "look", 6) ?? "";
      const f = get(args, "frame", 8)?.toLowerCase() ?? "";
      this.frame = FRAMES.find(x => x.mood && x.mood === f)?.id ?? f;
      this.focus = formatFocus(parseFocus(get(args, "focus", 9)));
    }
  }

  onOpen() {
    this.setTitle(this.range ? "Change the moment" : "A moment");
    this.modalEl.addClass("hs-modal");
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    const bn = this.post.lang === "bn";
    new Setting(el).setName("Heading").addText(t => t.setPlaceholder(bn ? "বাঁশের ভেলায় কয়েক মিনিট" : "A few minutes on a raft").setValue(this.title).onChange(v => { this.title = v; this.live.soon(); }));

    const photo = new Setting(el).setName("Photo");
    if (this.photo) {
      photo.controlEl.createEl("img", { cls: "hs-moment-thumb", attr: { src: this.photo.thumb, alt: "" } });
      photo.setDesc(this.photo.data ? "New, from the phone" : this.photo.name);
    }
    photo.addButton(b => b.setButtonText("From the phone").onClick(async () => {
      const [p] = await this.plugin.importFromPhone(this.post, false);
      if (!p) return;
      this.photo = p;
      this.focus = "";
      if (p.taken) { this.date = day(p.taken, this.post.lang); this.time = time(p.taken, this.post.lang); }
      this.draw();
    }));
    const existing = this.plugin.photosIn(this.post);
    if (existing.length) photo.addButton(b => b.setButtonText("From the folder").onClick(() =>
      new PhotoChooser(this.plugin, existing, false, ([f]) => {
        this.photo = { name: f.name, thumb: this.plugin.app.vault.getResourcePath(f), alt: "", note: "" };
        this.focus = "";
        this.draw();
      }).open()));
    if (this.photo?.data) {
      new Setting(el).setName("File name").setDesc("English, with dashes").addText(t => t.setPlaceholder("bamboo-raft").setValue(this.photo!.name).onChange(v => { this.photo!.name = v; this.live.soon(); }));
    }
    if (this.photo) new Setting(el).setName("Alt text").addTextArea(t => t.setValue(this.alt).onChange(v => { this.alt = v; this.live.soon(); }));
    if (this.photo) new Setting(el).setName("Caption").setDesc("Under the photo, in the hand.").addText(t => t.setValue(this.caption).onChange(v => { this.caption = v; this.live.soon(); }));
    if (this.photo) new Setting(el).setName("Photo credit").setDesc("Who took it, if not you. Prints small under the caption and goes to Google Images.").addText(t => t.setValue(this.credit).onChange(v => { this.credit = v; this.live.soon(); }));
    if (this.photo) new Setting(el).setName("I am in this photo").setDesc("Ties the photo to you on Google Images, even when a friend took it. Name yourself in the alt text too.")
      .addToggle(t => t.setValue(this.depicts).onChange(v => { this.depicts = v; this.live.soon(); }));
    if (this.photo) new Setting(el).setName("Focus / crop")
      .setDesc(this.focus ? `Focus ${this.focus}: a crop keeps that part. The file is untouched.` : "Tap the part a crop must keep, or crop a new file out of the photo. The original stays.")
      .addButton(b => b.setButtonText("Open").onClick(() => {
        const pick = this.photo!;
        pick.focus = this.focus;
        new FocusCropModal(this.plugin, pick, async result => {
          if (result.focus !== undefined) this.focus = result.focus;
          if (result.rect) {
            try { new Notice(await this.plugin.cropPick(this.post, pick, result.rect)); this.focus = ""; }
            catch (e) { new Notice(`Couldn't crop: ${(e as Error).message}`); }
          }
          this.draw();
        }).open();
      }));

    new Setting(el).setName("Date").setDesc(this.photo?.taken ? "From the photo" : "").addText(t => t.setValue(this.date).onChange(v => { this.date = v; this.live.soon(); }));
    new Setting(el).setName("Time").addText(t => t.setValue(this.time).onChange(v => { this.time = v; this.live.soon(); }));
    new Setting(el).setName("Place").addText(t => t.setValue(this.place).onChange(v => { this.place = v; this.live.soon(); }));
    if (this.photo) {
      // A wide frame only fits the centred looks.
      const wide = MOMENT_WIDE.includes(this.frame);
      if (wide && ["split", "taped"].includes(this.look)) this.look = "";
      new Setting(el).setName("Look").setDesc(this.frame ? "Where the photo sits; the frame dresses it." : "Where the photo sits, and how it's dressed.").addDropdown(d => {
        for (const [id, name] of MOMENT_LOOKS) if (!wide || !["split", "taped"].includes(id)) d.addOption(id, name);
        d.setValue(this.look).onChange(v => { this.look = v; this.draw(); });
      });
      if (!this.frame) {
        const src = this.plugin.shot(`moment-${this.look || "polaroid"}`);
        if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
      }
      new Setting(el).setName("Frame").setDesc("Optional. Instead of the look's own print.").addDropdown(d => {
        d.addOption("", "None: the look's own");
        for (const f of MOMENT_FRAMES) d.addOption(f, frameName(f) + (MOMENT_WIDE.includes(f) ? " (wide: polaroid or full look)" : ""));
        d.setValue(this.frame).onChange(v => { this.frame = v; this.draw(); });
      });
      if (this.frame) {
        const src = this.plugin.shot(`frame-${this.frame}`);
        if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
        if (wide) el.createDiv({ cls: "hs-hint", text: "The place and date go on it: write the place as a route, like ঢাকা → থানচি." });
      }
    }
    this.live.mount(el);
    // Changing one that's in the post: it can also come out of the post.
    if (this.range) new Setting(el)
      .setName("Delete this moment")
      .setDesc("Out of the post. You'll be asked whether its words stay or go too.")
      .addButton(b => b.setButtonText("Delete").setWarning().onClick(() => void this.askDelete()));
    new Setting(el).addButton(b => b.setButtonText(this.range ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
  }

  private async askDelete() {
    const range = this.range!;
    const text = this.editor.getValue();
    const raw = momentSpans(text, range.from, range.to);
    const spans = { heading: tidySpan(text, raw.heading), whole: tidySpan(text, raw.whole), bodyWords: raw.bodyWords };
    const title = this.title.trim();
    const named = title ? `“${title.length > 60 ? title.slice(0, 59) + "…" : title}”` : "this moment";
    // The file switch is judged against the heading-only cut, the safer
    // choice: a photo used in the words under the moment stays, even if
    // the whole moment goes (Check the post can delete it later).
    const files = this.originalPhoto
      ? await this.plugin.photoFileChoices(this.post, [this.originalPhoto], text, spans.heading)
      : [];
    new ConfirmDeleteModal(this.app, this.editor, {
      title: "Delete this moment?",
      lines: spans.bodyWords
        ? [`The moment ${named} — its heading${this.originalPhoto ? ", date and photo" : " and date"} — and the ${spans.bodyWords} word${spans.bodyWords === 1 ? "" : "s"} written under it, up to the next moment. Choose how much goes:`]
        : [`The moment ${named} goes out of the post. Nothing is written under it.`],
      options: spans.bodyWords
        ? [
            {
              label: "Delete heading and photo only", cta: true, span: spans.heading,
              desc: "The words under it stay, as ordinary text.",
            },
            {
              label: "Delete the moment and all its text", warning: true, span: spans.whole,
              desc: `Everything under it goes too, up to the next moment (${spans.bodyWords} words).`,
            },
          ]
        : [{ label: "Delete the moment", warning: true, span: spans.heading }],
      files,
      trash: names => this.plugin.trashPhotos(this.post, names),
      stillThere: t => /^<\?!\s*moment(?![\w-])/.test(t.slice(range.from, range.from + 20)),
      done: "Deleted the moment.",
      closeForm: () => this.close(),
    }).open();
  }

  /** The shortcode as it will be written; the preview reads this same code back. */
  private code(): string {
    const photo = this.photo ? attr("photo", this.photo.name) + attr("alt", this.alt) + attr("look", this.look) + attr("frame", this.frame) + attr("focus", this.focus) + attr("caption", this.caption) + attr("credit", this.credit) + (this.depicts ? attr("depicts", "hasib") : "") : "";
    return `<?! moment ${q(this.title.trim() || "…")}${attr("date", this.date)}${attr("time", this.time)}${attr("place", this.place)}${photo} /?>`;
  }

  private async finish() {
    if (!this.title.trim()) return new Notice("Give the moment a heading.");
    if (this.photo && !this.alt.trim()) return new Notice("Write the alt text for the photo.");
    this.close();
    if (this.photo?.data) await this.plugin.save(this.post, [this.photo]);
    insert(this.editor, this.code() + (this.range ? "" : "\n\n" + CURSOR), this.range);
  }

  onClose() { this.contentEl.empty(); }
}

/** A question with a few buttons. */
class ChoiceModal extends Modal {
  constructor(app: App, private title: string, private choices: [string, () => unknown][]) { super(app); }
  onOpen() {
    this.setTitle(this.title);
    const s = new Setting(this.contentEl);
    for (const [label, run] of this.choices) s.addButton(b => b.setButtonText(label).onClick(() => { this.close(); run(); }));
  }
  onClose() { this.contentEl.empty(); }
}

/** The checklist before publishing. */
class CheckModal extends Modal {
  private checking = false;

  constructor(private plugin: SitePlugin, private post: Post, private issues: Issue[], private publish: boolean, private draft: boolean, private outside: string[] = []) { super(plugin.app); }

  onOpen() {
    this.modalEl.addClass("hs-modal");
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    const shared = this.plugin.sharedPhotoFolder(this.post);
    const errors = this.issues.filter(i => i.level === "error");
    this.setTitle(errors.length ? `${errors.length} thing${errors.length > 1 ? "s" : ""} to fix` : this.issues.length ? "Nearly there" : "All good");
    if (!this.issues.length) el.createDiv({ cls: "hs-ok", text: "No problems found: the photos, alt text, links and front matter all check out." });
    if (errors.length) el.createDiv({ cls: "hs-hint", text: "The red ones would stop the site's build or show up broken." });
    const list = el.createEl("ul", { cls: "hs-issues" });
    for (const issue of [...errors, ...this.issues.filter(i => i.level === "warn")]) {
      const li = list.createEl("li", { cls: `hs-issue is-${issue.level}` });
      li.createSpan({ text: issue.text });
      if (issue.unused) {
        const thumb = this.plugin.photoUrl(this.post.file, issue.unused);
        if (thumb) li.prepend(createEl("img", { attr: { src: thumb, alt: "" } }));
        if (!shared) li.createEl("button", { text: "Delete" }).onclick = () => this.trash([issue]);
      }
      if (issue.cover) li.createEl("button", { text: "Choose" }).onclick = () => { this.close(); this.plugin.chooseCover(this.post); };
      if (issue.embed) li.createEl("button", { text: "Fix" }).onclick = () => { this.close(); void this.plugin.adoptEmbed(this.post, issue.embed!); };
      if (issue.fix) li.createEl("button", { text: "Fix" }).onclick = () => { this.close(); void this.plugin.postDetails(issue.fix, this.post); };
      if (issue.missingPhoto && !issue.cover) li.createEl("button", { text: "Add photos" }).onclick = () => { this.close(); void this.plugin.openIssue(this.post, issue, true); };
      if (issue.at !== undefined && !issue.embed) li.createEl("button", { text: issue.edit ? "Open" : "Go" }).onclick = () => { this.close(); void this.plugin.openIssue(this.post, issue); };
    }
    const unused = this.issues.filter(i => i.unused);
    if (unused.length && shared) {
      el.createDiv({ cls: "hs-hint", text: "This photo folder is shared with another post, so unused-looking photos aren't deleted from here — the other post may use them." });
    } else if (unused.length > 1) {
      new Setting(el).setDesc(`${unused.length} photos aren't used.`).addButton(b => b.setButtonText("Delete them all").setWarning().onClick(() => this.trash(unused)));
    }

    if (this.outside.length) {
      new Setting(el).setName("Links to other sites").setDesc(`${this.outside.length} in the post. Checking needs the internet.`)
        .addButton(b => b.setButtonText(this.checking ? "Checking…" : "Check them").setDisabled(this.checking).onClick(() => this.tryOutside()));
    }

    const actions = new Setting(el);
    if (this.publish && this.draft) {
      actions.addButton(b => {
        b.setButtonText(errors.length ? "Fix these first" : this.issues.length ? "Publish anyway" : "Publish").onClick(async () => {
          if (errors.length) return;
          this.close();
          await this.plugin.publishNow(this.post);
        });
        if (errors.length) b.setDisabled(true); else b.setCta();
      });
    } else if (this.publish) {
      el.createDiv({ cls: "hs-hint", text: "This post isn't a draft: it's already published. Commit and push to send the changes." });
      actions.addButton(b => b.setButtonText("Commit and push").setCta().onClick(() => { this.close(); this.plugin.push(this.plugin.postUrl(this.post)); }));
    }
    actions.addButton(b => b.setButtonText("Close").onClick(() => this.close()));
  }

  private async trash(issues: Issue[]) {
    if (this.plugin.sharedPhotoFolder(this.post)) return new Notice("Shared photo folder: nothing deleted from here.");
    for (const issue of issues) {
      const f = this.app.vault.getAbstractFileByPath(`${this.plugin.photoFolder(this.post)}/${issue.unused}`);
      if (f) await this.app.fileManager.trashFile(f);
    }
    this.issues = this.issues.filter(i => !issues.includes(i));
    this.draw();
  }

  /** Each outside link, asked for over the network; the ones that don't answer are added to the list. */
  private async tryOutside() {
    this.checking = true;
    this.draw();
    const bad: Issue[] = [];
    await Promise.all(this.outside.map(async url => {
      try {
        const res = await requestUrl({ url, method: "GET", throw: false, headers: { "User-Agent": "Mozilla/5.0 (link check)" } });
        // 401/403/429: the site is there but doesn't talk to scripts. Only a missing page or a dead server counts.
        if (res.status === 404 || res.status === 410 || res.status >= 500) bad.push({ level: "warn", text: `${url} answers ${res.status}: the page may be gone.`, tag: "links" });
      } catch {
        bad.push({ level: "warn", text: `${url} doesn't answer: the address may be wrong.`, tag: "links" });
      }
    }));
    this.checking = false;
    this.outside = [];
    this.issues.push(...bad);
    if (!bad.length) new Notice("Every outside link works.");
    this.draw();
  }

  onClose() { this.contentEl.empty(); }
}

interface Topic { key: string; name: string; nameBn?: string }

/** The card and the platforms' previews, in a frame of their own (so the site's fonts are in it). */
class ShareModal extends Modal {
  constructor(app: App, private html: string) { super(app); }
  onOpen() {
    this.setTitle("When it's shared");
    this.modalEl.addClass("hs-modal", "hs-share");
    const frame = this.contentEl.createEl("iframe", { cls: "hs-share-frame" });
    frame.setAttr("sandbox", "allow-scripts");
    frame.srcdoc = this.html;
  }
  onClose() { this.contentEl.empty(); }
}

class NewPostModal extends Modal {
  private lang: Lang;
  private section = "life";
  private title = "";
  private slug = "";
  private slugTouched = false;
  private description = "";
  private topic = "";
  private tags = "";
  private kind = "blank";
  private series = "";
  private allSeries: string[] = [];
  private topics: Record<string, Topic[]> = {};

  constructor(private plugin: SitePlugin) {
    super(plugin.app);
    this.lang = plugin.settings.defaultLang;
  }

  async onOpen() {
    this.setTitle("New post");
    this.modalEl.addClass("hs-modal");
    try {
      const yml = await this.app.vault.adapter.read(this.plugin.path("data/topics.yml"));
      this.topics = parseYaml(yml) ?? {};
    } catch { this.topics = {}; }
    this.allSeries = await seriesNames(this.plugin);
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    new Setting(el).setName("Language").addDropdown(d => d.addOptions({ bn: "বাংলা", en: "English" }).setValue(this.lang).onChange(v => { this.lang = v as Lang; this.draw(); }));
    new Setting(el).setName("Section").addDropdown(d => d.addOptions({ life: "Life", tech: "Tech" }).setValue(this.section).onChange(v => { this.section = v; this.topic = ""; this.draw(); }));
    new Setting(el).setName("Kind").setDesc(KINDS.find(k => k.id === this.kind)?.hint ?? "")
      .addDropdown(d => d.addOptions(Object.fromEntries(KINDS.map(k => [k.id, k.name]))).setValue(this.kind).onChange(v => {
        this.kind = v;
        const k = KINDS.find(x => x.id === v);
        if (k?.section) this.section = k.section;
        if (v === "novel") {
          if (!this.topic) this.topic = "travel";
          if (!this.tags.trim()) this.tags = "travel";
        }
        this.draw();
      }));
    let slugInput: { setValue(v: string): unknown } | undefined;
    new Setting(el).setName("Title").addText(t => t.setValue(this.title).onChange(v => {
      this.title = v;
      if (!this.slugTouched) { this.slug = slugify(v); slugInput?.setValue(this.slug); }
    }));
    new Setting(el).setName("Address").setDesc("English, with dashes: it becomes the link and the photo folder, e.g. thanchi-november-2026")
      .addText(t => { slugInput = t; t.setValue(this.slug).onChange(v => { this.slug = v; this.slugTouched = true; }); });
    if (this.title.trim() && !slugify(this.title) && !this.slug.trim()) {
      el.createDiv({ cls: "hs-hint is-warn", text: "The title has no English letters, so the address can't be made from it. Type an English address above, e.g. khumer-rajotte-hariye-jawar-golpo." });
    }
    new Setting(el).setName("Description").setDesc("One or two lines: shown in lists and on Google.").addTextArea(t => t.setValue(this.description).onChange(v => (this.description = v)));
    const topics = this.topics[this.section] ?? [];
    if (topics.length) new Setting(el).setName("Topic").addDropdown(d => {
      d.addOption("", "—");
      for (const t of topics) d.addOption(t.key, this.lang === "bn" && t.nameBn ? t.nameBn : t.name);
      d.setValue(this.topic).onChange(v => (this.topic = v));
    });
    new Setting(el).setName("Tags").setDesc("Comma separated, in English").addText(t => t.setValue(this.tags).onChange(v => (this.tags = v)));
    if (this.allSeries.length) new Setting(el).setName("Series").setDesc("Optional: it becomes the next part. A new series: use Series in the post tools.").addDropdown(d => {
      d.addOption("", "—");
      for (const n of this.allSeries) d.addOption(n, n);
      d.setValue(this.series).onChange(v => (this.series = v));
    });
    new Setting(el).addButton(b => b.setButtonText("Create").setCta().onClick(() => this.create()));
  }

  private async create() {
    const slug = slugify(this.slug);
    if (!this.title.trim()) return new Notice("Give it a title.");
    if (!slug) return new Notice("Give it an address in English letters, e.g. khumer-rajotte-hariye-jawar-golpo — a Bangla title can't become the address by itself.");
    const dir = this.plugin.path(`input/${this.lang === "bn" ? "bn/" : ""}${this.section}`);
    const path = `${dir}/${slug}.md`;
    if (await this.app.vault.adapter.exists(path)) return new Notice(`${path} already exists.`);
    const tags = this.tags.split(",").map(t => slugify(t)).filter(Boolean);
    const fm = [
      "---",
      `Title: ${q(this.title.trim())}`,
      `Description: ${q(this.description.trim().replace(/\s+/g, " "))}`,
      `Published: ${iso(new Date())}`,
      this.topic ? `Topic: ${this.topic}` : "",
      tags.length ? `Tags: [${tags.join(", ")}]` : "",
      this.series ? `Series: ${q(this.series)}` : "",
      this.series ? `SeriesPart: ${Math.max(0, ...parts(this.plugin, this.series, this.lang).map(p => p.part)) + 1}` : "",
      // No empty Place:/When: lines: unset properties stay out of the file
      // (Post details offers them as chips; Check reminds a novel).
      ...(this.kind === "novel" ? ["Story: novel"] : []),
      "Draft: true",
      "---",
    ].filter(Boolean).join("\n") + "\n\n";
    const body = template(this.kind, this.lang);
    const mark = body.indexOf(CURSOR);
    await this.plugin.ensureFolder(dir);
    await this.plugin.ensureFolder(this.plugin.path(`photos/${slug}`));
    const file = await this.app.vault.create(path, fm + body.replace(CURSOR, ""));
    this.close();
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
    if (editor) editor.setCursor(mark >= 0 ? editor.offsetToPos(fm.length + mark) : { line: editor.lastLine(), ch: 0 });
    new Notice("Created as a draft. Photos go into photos/" + slug + "/");
  }

  onClose() { this.contentEl.empty(); }
}

class SiteSettings extends PluginSettingTab {
  constructor(app: App, private plugin: SitePlugin) { super(app, plugin); }
  display() {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    new Setting(el).setName(`hasib site ${this.plugin.manifest.version}`).setDesc("If a pull updated the plugin, turn it off and on (or restart Obsidian), then pull once more for its preview styles.");
    new Setting(el).setName("Site folder").setDesc("Where the site's repo is in this vault. Empty when the vault is the repo itself.")
      .addText(t => t.setPlaceholder("portfolio").setValue(s.siteRoot).onChange(v => { s.siteRoot = v.trim().replace(/^\/+|\/+$/g, ""); save(); this.plugin.reapplyFonts(); }));
    new Setting(el).setName("New posts in").addDropdown(d => d.addOptions({ bn: "বাংলা", en: "English" }).setValue(s.defaultLang).onChange(v => { s.defaultLang = v as Lang; save(); }));
    new Setting(el).setName("Longest side of a photo").setDesc("Photos are shrunk to this before they're saved. The site makes its own sizes from it; 2400 is plenty.")
      .addText(t => t.setValue(String(s.maxSize)).onChange(v => { const n = parseInt(v); if (n >= 800) { s.maxSize = n; save(); } }));
    new Setting(el).setName("JPEG quality").setDesc("0.5 to 1. 0.85 looks the same and is a third of the size.")
      .addSlider(sl => sl.setLimits(0.5, 1, 0.05).setValue(s.quality).setDynamicTooltip().onChange(v => { s.quality = v; save(); }));

    new Setting(el).setName("Only the folders for writing").setDesc("The file list shows input/, photos/ and the guidebook, and only the folders in them with posts, pages, photos or PDFs. The site's code and build stay on disk, just out of sight.")
      .addToggle(t => t.setValue(s.tidyFiles).onChange(v => { s.tidyFiles = v; save(); this.plugin.tidy(); }));
    new Setting(el).setName("Smart paste").setDesc("In a post, a pasted YouTube, Spotify, Maps, CodePen or Figma link becomes its block, any other lone link becomes a link card, a link pasted over words links the words, and terminal output or a stack trace becomes a terminal/error block.")
      .addToggle(t => t.setValue(s.smartPaste).onChange(v => { s.smartPaste = v; save(); }));
    new Setting(el).setName("Slash menu").setDesc("In a post, typing / at the start of a line (or after a space) lists every block, photo layout and moment to insert, filtered as you type.")
      .addToggle(t => t.setValue(s.slashMenu).onChange(v => { s.slashMenu = v; save(); }));
    new Setting(el).setName("Writing toolbar").setDesc("On the phone, a small bar at the bottom of a post while you type: heading, bold, link, quote, list, divider, block and photos as taps. It hides when the keyboard closes.")
      .addToggle(t => t.setValue(s.writingToolbar).onChange(v => { s.writingToolbar = v; save(); this.plugin.refreshChrome(); }));
    new Setting(el).setName("Site fonts in the editor").setDesc("Write in the site's own fonts, from the repo itself: Newsreader for the text, Fraunces for headings, Hind Siliguri for Bangla, JetBrains Mono for code. Obsidian's menus keep their own font. Only the parts a post needs are loaded, so the phone barely notices.")
      .addToggle(t => t.setValue(s.editorFonts).onChange(v => { s.editorFonts = v; save(); void this.plugin.applyEditorFonts(); }));
    new Setting(el).setName("Live blocks in the editor").setDesc("In Live Preview, a photo, moment or any block standing alone in a post is drawn as the thing itself, the way the site shows it, instead of its <?! … ?> text. Embeds show their poster only; nothing plays or loads a player. Tap a drawn block to change it; source mode always shows the text. Turn it off to get the coloured chips back at once.")
      .addToggle(t => t.setValue(s.liveBlocks).onChange(v => { s.liveBlocks = v; save(); if (v) void this.plugin.loadLiveAssets(); this.plugin.refreshLive(); }));

    new Setting(el).setName("Website theme").setDesc("Obsidian itself in the website's colours: dot-grid paper, ink and pen blue, following Obsidian's light/dark switch so day and night both match the site. Only colours change; turn it off to get your Obsidian theme back at once.")
      .addToggle(t => t.setValue(s.websiteTheme).onChange(v => { s.websiteTheme = v; save(); document.body.toggleClass("hs-site-theme", v); }));

    new Setting(el).setName("Git and the deploy").setHeading();
    new Setting(el).setName("Pull when Obsidian opens").setDesc("With the Obsidian Git plugin only. Off by default: on the phone use Pull from GitHub instead.")
      .addToggle(t => t.setValue(s.pullOnOpen).onChange(v => { s.pullOnOpen = v; save(); }));
    new Setting(el).setName("Push after Publish").setDesc("Publish also commits and pushes with the Obsidian Git plugin. Off by default: Publish with GitHub needs no Git plugin.")
      .addToggle(t => t.setValue(s.pushAfterPublish).onChange(v => { s.pushAfterPublish = v; save(); }));
    new Setting(el).setName("GitHub repo").setDesc("owner/name. Empty: read from the vault's .git/config.")
      .addText(t => t.setPlaceholder("SMHasibHasnain/portfolio").setValue(s.githubRepo).onChange(v => { s.githubRepo = v.trim(); save(); }));
    new Setting(el).setName("GitHub token").setDesc("A fine-grained token for this repo: Actions: read shows the deploy; add Contents: read and write to Publish with GitHub (no GitSync needed). Kept on this device only (data.json is gitignored, never committed).")
      .addText(t => { t.inputEl.type = "password"; t.setValue(s.githubToken).onChange(v => { s.githubToken = v.trim(); save(); }); });
  }
}
