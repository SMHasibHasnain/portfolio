// A live preview inside a form: the site's own CSS in an iframe, redrawn as the
// form changes. Shared by the ✎ block form, the photo form and the moment form.
import { debounce, normalizePath, parseYaml } from "obsidian";
import { shell, styleText } from "./page";
import { PhotoInfo, Renderer } from "./render";
import { Shortcode } from "./shortcodes";
import type SitePlugin from "./main";

/** The preview shell, kept between forms: reading and parsing the site's CSS and fonts
 *  on every form is the heavy part. Keyed by the files' mtimes, so a CSS change
 *  (or a pull) rebuilds it instead of showing the old look. */
const shellCache = new Map<string, { key: string; html: string; strings: Record<string, string> }>();

export class LivePreview {
  /** The iframe and its shell, kept across redraws so the site's CSS loads once. */
  private frame: HTMLIFrameElement | null = null;
  private ready: Promise<void> | null = null;
  private strings: Record<string, string> | null = null;
  readonly soon = debounce(() => this.draw(), 400, true);

  /** render turns the form's current state into the site's HTML, given the strings. */
  constructor(private plugin: SitePlugin, private lang: "en" | "bn",
    private render: (strings: Record<string, string>) => string) {}

  mount(el: HTMLElement) {
    const box = el.createDiv("hs-block-preview");
    box.createDiv({ cls: "hs-hint", text: "How it will look:" });
    this.frame ??= document.createElement("iframe");
    this.frame.className = "hs-block-preview-frame";
    // Moving an iframe reloads it, so draw again once it's back.
    if (this.frame.srcdoc) this.frame.onload = () => this.draw();
    box.appendChild(this.frame);
    if (!this.ready) this.ready = this.loadShell().catch(e => {
      console.error("hasib site form preview", e);
      box.createDiv({ cls: "hs-hint is-warn", text: "The preview couldn't load the site's CSS." });
    });
    this.soon();
  }

  private async read(path: string): Promise<string | null> {
    const p = normalizePath(path);
    const adapter = this.plugin.app.vault.adapter;
    return (await adapter.exists(p)) ? adapter.read(p) : null;
  }

  /** The shell: the site's CSS (fonts pointing into the vault) and icons, as in the preview pane. */
  private async loadShell() {
    const plugin = this.plugin;
    const files = [plugin.path("output/css/site.css"), `${plugin.manifest.dir}/site.css`,
      plugin.path("input/css/blocks.css"), plugin.path("input/css/fonts.css"),
      plugin.path("input/_partials/_Icons.cshtml"), plugin.path(`data/strings/${this.lang}.yml`)];
    const stamps = await Promise.all(files.map(async f => {
      const st = await plugin.app.vault.adapter.stat(normalizePath(f)).catch(() => null);
      return st ? `${st.mtime}:${st.size}` : "-";
    }));
    const key = stamps.join("|");
    let cached = shellCache.get(this.lang);
    if (!cached || cached.key !== key) {
      const site = (await this.read(files[0])) ?? (await this.read(files[1])) ?? "";
      const fonts = await plugin.siteFonts();
      const blocks = (await this.read(files[2])) ?? "";
      const icons = await plugin.siteIcons();
      let strings: Record<string, string> = {};
      try { strings = parseYaml((await this.read(files[5])) ?? "") ?? {}; }
      catch { /* no strings: the preview shows the keys */ }
      cached = { key, strings, html: shell(fonts + "\n" + site + "\n" + blocks + "\n" + styleText(strings), icons) };
      shellCache.set(this.lang, cached);
    }
    this.strings = cached.strings;
    const html = cached.html;
    await new Promise<void>(done => {
      this.frame!.onload = () => done();
      this.frame!.srcdoc = html;
    });
    this.draw();
  }

  /** Redraws just the preview in the iframe; the form itself is left alone, so typing keeps its place. */
  private draw() {
    const doc = this.frame?.contentDocument;
    if (!doc?.getElementById("main") || !this.strings) return;
    let html: string;
    try { html = this.render(this.strings); }
    catch (e) { html = `<div class="hs-missing">preview: ${String(e)}</div>`; }
    doc.documentElement.lang = this.lang;
    doc.documentElement.setAttribute("data-theme", document.body.hasClass("theme-dark") ? "dark" : "light");
    doc.getElementById("main")!.innerHTML = `<div class="prose">${html}</div>`;
    // As tall as the thing, up to a point; taller ones scroll inside the frame.
    requestAnimationFrame(() => {
      if (!this.frame?.isConnected) return;
      const height = doc.documentElement.scrollHeight;
      this.frame.style.height = `${Math.min(Math.max(height, 72), 420)}px`;
    });
  }
}

/** A photo's shape for the preview, from its thumbnail; neutral until it loads. */
export class PhotoShapes {
  private shapes = new Map<string, PhotoInfo>();
  private loading = new Set<string>();

  /** onLoad runs when a shape arrives, so the preview can redraw with the real ratio. */
  constructor(private onLoad: () => void) {}

  info(thumb: string): PhotoInfo | null {
    if (!thumb) return null;
    const hit = this.shapes.get(thumb);
    if (hit) return hit;
    if (!this.loading.has(thumb)) {
      this.loading.add(thumb);
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight)
          this.shapes.set(thumb, { src: thumb, aspect: img.naturalWidth / img.naturalHeight, color: "#8a8576" });
        this.onLoad();
      };
      img.src = thumb;
    }
    return { src: thumb, aspect: 1.5, color: "#8a8576" };
  }
}

/** Renders one shortcode the way the site will, for a form preview. */
export function renderShortcode(lang: "en" | "bn", strings: Record<string, string>, author: string,
  folder: string, s: Shortcode, photo: (file: string) => PhotoInfo | null): string {
  const r = new Renderer({ body: "", lang, folder, strings, photo, author, seed: s.name });
  return r.shortcode(s);
}
