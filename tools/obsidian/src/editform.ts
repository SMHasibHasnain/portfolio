// The ✎ form for any shortcode that has no form of its own (tldr, quote, map, yt, terminal …):
// its options as fields, what's inside it as text, and Save or Delete. The catalog's help for
// the block (BLOCK_HELP) is written out at the top: every option it takes, with an example,
// as a chip to tap, an example shortcode, and a live preview of how it will look.
import { App, debounce, Editor, Modal, normalizePath, Notice, parseYaml, Setting } from "obsidian";
import { BLOCK_HELP, BLOCKS, BlockHelp, BlockOption } from "./catalog";
import { shell, styleText } from "./page";
import { Renderer } from "./render";
import { Arg, Shortcode } from "./shortcodes";
import type SitePlugin from "./main";

const ORDINAL = ["First value", "Second value", "Third value", "Fourth value", "Fifth value"];

/** A value as the tag writes it: bare when it's one plain word, quoted otherwise. */
function value(v: string): string {
  const clean = v.replace(/"/g, "”").replace(/\s*\n\s*/g, " ");
  return /^[\w.+\-/:#@%]+$/.test(clean) ? clean : `"${clean}"`;
}

export function writeShortcode(name: string, args: Arg[], content: string | null): string {
  const parts = args.filter(a => a.key || a.value.trim()).map(a => (a.key ? `${a.key}="${a.value.replace(/"/g, "”").replace(/\s*\n\s*/g, " ")}"` : value(a.value)));
  const open = `<?! ${name}${parts.length ? " " + parts.join(" ") : ""}`;
  return content === null ? `${open} /?>` : `${open} ?>\n${content.replace(/\s+$/, "")}\n<?!/ ${name} ?>`;
}

/** The example shortcode the help builds: every option, filled with its example. */
function exampleShortcode(name: string, help: BlockHelp): string {
  const args = help.options.map(o => ({ key: o.positional ? "" : o.name, value: o.example }));
  return writeShortcode(name, args, help.example === undefined ? "…" : help.example);
}

/** The preview shell, kept between forms: reading and parsing the site's CSS and fonts
 *  on every pen tap is the heavy part. Keyed by the files' mtimes, so a CSS change
 *  (or a pull) rebuilds it instead of showing the old look. */
const shellCache = new Map<string, { key: string; html: string; strings: Record<string, string> }>();

export class ShortcodeModal extends Modal {
  private args: Arg[];
  private content: string | null;
  private help: BlockHelp | undefined;
  private exampleOpen = false;
  /** The preview iframe and its shell, kept across redraws so the site's CSS loads once. */
  private frame: HTMLIFrameElement | null = null;
  private ready: Promise<void> | null = null;
  private strings: Record<string, string> | null = null;
  private previewSoon = debounce(() => this.preview(), 450, true);

  constructor(app: App, private editor: Editor, private s: Shortcode,
    private plugin: SitePlugin | null = null, private lang: "en" | "bn" = "en") {
    super(app);
    this.args = s.args.map(a => ({ ...a }));
    this.content = s.content;
    this.help = BLOCK_HELP[s.name];
  }

  onOpen() {
    this.setTitle(`Change: ${this.s.name}`);
    this.modalEl.addClass("hs-modal");
    this.draw();
  }

  /** The bare values, in order: what the positional options line up with. */
  private bare(): Arg[] { return this.args.filter(a => !a.key); }

  /** Is this known option already in the form (by name, or as a bare value)? */
  private present(o: BlockOption): boolean {
    if (this.args.some(a => a.key === o.name)) return true;
    const positional = this.help?.options.filter(x => x.positional) ?? [];
    if (o.positional) return this.bare().length > positional.indexOf(o);
    return o.at !== undefined && this.bare().length > o.at;
  }

  /** The known option a field is, for its hint and example. */
  private known(a: Arg, bareAt: number): BlockOption | undefined {
    const options = this.help?.options ?? [];
    if (a.key) return options.find(o => !o.positional && o.name === a.key);
    return options.filter(o => o.positional)[bareAt] ?? options.find(o => o.at === bareAt);
  }

  /** Tapping a chip: the option joins the form, filled with its example, ready to edit. */
  private add(o: BlockOption) {
    if (o.positional) {
      // Bare values mean something by their order, so any before this one join too.
      const positional = this.help!.options.filter(x => x.positional);
      const missing = positional.slice(this.bare().length, positional.indexOf(o) + 1);
      const at = this.args.findIndex(a => a.key);
      this.args.splice(at < 0 ? this.args.length : at, 0, ...missing.map(x => ({ key: "", value: x.example })));
    } else {
      this.args.push({ key: o.name, value: o.example });
    }
    this.draw(o.name);
  }

  private draw(focus?: string) {
    const el = this.contentEl;
    el.empty();
    // Focus mode (see the textarea below): only Back, Save and the text stay on screen,
    // so the phone keyboard can never cover what is being typed.
    const bar = el.createDiv("hs-focus-bar");
    const back = bar.createEl("button", { text: "← Back to the form", attr: { type: "button" } });
    back.onclick = () => { this.modalEl.removeClass("is-focus"); (document.activeElement as HTMLElement)?.blur(); };
    const save = bar.createEl("button", { text: "Save", cls: "mod-cta", attr: { type: "button" } });
    save.onclick = () => this.replace(writeShortcode(this.s.name, this.args, this.content));
    const about = this.help?.about ?? BLOCKS.find(b => b.id === this.s.name)?.name.split(": ")[1];
    if (about) el.createDiv({ cls: "hs-hint", text: `${this.s.name}: ${about}` });

    if (this.help) this.drawHelp(el, this.help);
    this.drawPreview(el);

    let n = 0;
    for (const a of this.args) {
      const known = this.known(a, n);
      const label = a.key || known?.name || (this.bare().length === 1 ? "Value" : ORDINAL[n] ?? `Value ${n + 1}`);
      if (!a.key) n++;
      const row = new Setting(el).setName(label);
      if (known) row.setDesc(`${known.hint} Example: ${known.example}`);
      const changed = (v: string) => { a.value = v; this.previewSoon(); };
      if (a.value.length > 50) row.addTextArea(t => {
        t.setValue(a.value).onChange(changed); t.inputEl.rows = 2;
        if (known) t.setPlaceholder(known.example);
        t.inputEl.dataset.option = label;
      });
      else row.addText(t => {
        t.setValue(a.value).onChange(changed);
        if (known) t.setPlaceholder(known.example);
        t.inputEl.dataset.option = label;
      });
      row.addExtraButton(b => b.setIcon("x").setTooltip("Remove").onClick(() => { this.args.splice(this.args.indexOf(a), 1); this.draw(); }));
    }

    // A new option: name and value.
    let key = "", val = "";
    new Setting(el).setName("Add an option").setDesc("name and value, e.g. title and the words")
      .addText(t => t.setPlaceholder("name").onChange(v => (key = v.trim().toLowerCase())))
      .addText(t => t.setPlaceholder("value").onChange(v => (val = v)))
      .addButton(b => b.setButtonText("Add").onClick(() => {
        if (!/^[a-z][\w-]*$/.test(key)) return new Notice("The name is one English word.");
        this.args.push({ key, value: val });
        this.draw(key);
      }));

    if (this.content !== null) {
      const inside = el.createDiv("hs-inside");
      inside.createEl("h4", { text: "Inside it" });
      if (this.help?.inside) inside.createDiv({ cls: "hs-hint", text: this.help.inside });
      const area = inside.createEl("textarea", { cls: "hs-sc-content" });
      area.addEventListener("focus", () => this.modalEl.addClass("is-focus"));
      area.value = this.content;
      area.rows = Math.min(18, Math.max(8, this.content.split("\n").length + 1));
      // Grow with the text (the resize handle doesn't work on a phone), up to the CSS cap.
      const grow = () => { area.style.height = "auto"; area.style.height = `${area.scrollHeight + 2}px`; };
      area.oninput = () => { this.content = area.value; grow(); this.previewSoon(); };
      requestAnimationFrame(grow);
    }

    new Setting(el)
      .addButton(b => b.setButtonText("Delete").setWarning().onClick(() => {
        if (!confirm(`Delete this ${this.s.name} from the post?`)) return;
        this.replace("");
      }))
      .addButton(b => b.setButtonText("Save").setCta().onClick(() => this.replace(writeShortcode(this.s.name, this.args, this.content))));

    if (focus) {
      const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-option="${CSS.escape(focus)}"]`);
      input?.focus();
      input?.select();
    }
    this.previewSoon();
  }

  /** The options this block takes that aren't in the form yet, and an example of the whole thing. */
  private drawHelp(el: HTMLElement, help: BlockHelp) {
    const missing = help.options.filter(o => !this.present(o));
    if (missing.length) {
      const box = el.createDiv("hs-block-help");
      box.createDiv({ cls: "hs-hint", text: "Options this block takes — tap one to add it:" });
      const chips = box.createDiv("hs-option-chips");
      for (const o of missing) {
        const chip = chips.createEl("button", { cls: "hs-option-chip", attr: { type: "button" } });
        chip.createSpan({ cls: "hs-option-name", text: o.positional ? o.example : o.name });
        chip.createSpan({ cls: "hs-option-example", text: o.positional ? o.name : `— ${o.example}` });
        chip.createSpan({ cls: "hs-option-hint", text: o.hint });
        chip.onclick = () => this.add(o);
      }
    }
    const details = el.createEl("details", { cls: "hs-block-example" });
    details.open = this.exampleOpen;
    details.ontoggle = () => (this.exampleOpen = details.open);
    details.createEl("summary", { text: "Example" });
    details.createEl("pre", { text: exampleShortcode(this.s.name, help) });
    if (help.inside && this.content === null) details.createDiv({ cls: "hs-hint", text: help.inside });
  }

  // ------------------------------------------------------------------ the live preview
  private drawPreview(el: HTMLElement) {
    if (!this.plugin) return;
    const box = el.createDiv("hs-block-preview");
    box.createDiv({ cls: "hs-hint", text: "How it will look:" });
    this.frame ??= document.createElement("iframe");
    this.frame.className = "hs-block-preview-frame";
    // Moving an iframe reloads it, so draw the block again once it's back.
    if (this.frame.srcdoc) this.frame.onload = () => this.preview();
    box.appendChild(this.frame);
    if (!this.ready) this.ready = this.loadShell().catch(e => {
      console.error("hasib site block preview", e);
      box.createDiv({ cls: "hs-hint is-warn", text: "The preview couldn't load the site's CSS." });
    });
  }

  private async read(path: string): Promise<string | null> {
    const p = normalizePath(path);
    return (await this.app.vault.adapter.exists(p)) ? this.app.vault.adapter.read(p) : null;
  }

  /** The shell: the site's CSS (fonts pointing into the vault) and icons, as in the preview pane. */
  private async loadShell() {
    const plugin = this.plugin!;
    const files = [plugin.path("output/css/site.css"), `${plugin.manifest.dir}/site.css`,
      plugin.path("input/css/blocks.css"), plugin.path("input/css/fonts.css"),
      plugin.path("input/_partials/_Icons.cshtml"), plugin.path(`data/strings/${this.lang}.yml`)];
    const stamps = await Promise.all(files.map(async f => {
      const st = await this.app.vault.adapter.stat(normalizePath(f)).catch(() => null);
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
    this.preview();
  }

  /** Redraws just the block in the iframe; the form itself is left alone, so typing keeps its place. */
  private preview() {
    const doc = this.frame?.contentDocument;
    if (!doc?.getElementById("main") || !this.strings) return;
    const r = new Renderer({
      body: "", lang: this.lang, folder: "", strings: this.strings,
      photo: () => null, author: this.plugin?.author ?? "", seed: this.s.name,
    });
    let html: string;
    try {
      html = r.shortcode({ name: this.s.name, args: this.args, content: this.content, from: 0, to: 0, openTo: 0 });
    } catch (e) {
      html = `<div class="hs-missing">${this.s.name}: ${String(e)}</div>`;
    }
    doc.documentElement.lang = this.lang;
    doc.documentElement.setAttribute("data-theme", document.body.hasClass("theme-dark") ? "dark" : "light");
    doc.getElementById("main")!.innerHTML = `<div class="prose">${html}</div>`;
    // As tall as the block, up to a point; taller blocks scroll inside the frame.
    requestAnimationFrame(() => {
      if (!this.frame?.isConnected) return;
      const height = doc.documentElement.scrollHeight;
      this.frame.style.height = `${Math.min(Math.max(height, 72), 420)}px`;
    });
  }

  private replace(text: string) {
    // The note may have changed while the form was open.
    const at = this.editor.getValue().slice(this.s.from, this.s.from + this.s.name.length + 10);
    if (!new RegExp(`^<\\?!\\s*${this.s.name}(?![\\w-])`).test(at)) {
      new Notice("The note changed while the form was open: tap ✎ again.");
      return this.close();
    }
    const from = this.editor.offsetToPos(this.s.from), to = this.editor.offsetToPos(this.s.to);
    this.editor.replaceRange(text, from, to);
    this.editor.setCursor(this.editor.offsetToPos(this.s.from + text.length));
    this.close();
    this.editor.focus();
  }

  onClose() { this.contentEl.empty(); }
}
