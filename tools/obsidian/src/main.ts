import {
  App, Editor, FuzzySuggestModal, MarkdownView, Menu, Modal, normalizePath, Notice, parseYaml, Plugin,
  PluginSettingTab, Setting, TFile,
} from "obsidian";
import { BLOCKS, BlockTemplate, DIVIDERS, FRAMES, frameName, LAYOUTS, MOMENT_LOOKS } from "./catalog";
import { day, iso, Lang, time } from "./dates";
import { shortcodeHighlighter } from "./editor";
import { takenAt } from "./exif";
import { goodName, pickFiles, processPhoto, slugify } from "./images";

interface Settings {
  /** Where the site's repo sits inside the vault: "" when the vault is the repo itself. */
  siteRoot: string;
  defaultLang: Lang;
  maxSize: number;
  quality: number;
}

const DEFAULTS: Settings = { siteRoot: "", defaultLang: "bn", maxSize: 2400, quality: 0.85 };
const IMAGE = /\.(jpe?g|png|webp|gif)$/i;

/** A photo the modal works with: new from the phone (has data) or already in the post's folder. */
interface Pick {
  name: string;
  thumb: string;
  alt: string;
  note: string;
  data?: ArrayBuffer;
  taken?: Date | null;
}

/** The post being written, worked out from its path. */
interface Post {
  file: TFile;
  lang: Lang;
  section: string;
  folder: string;
}

const q = (s: string) => `"${s.replace(/"/g, "”")}"`;
const attr = (k: string, v: string) => (v.trim() ? ` ${k}=${q(v.trim())}` : "");

export default class SitePlugin extends Plugin {
  settings: Settings = DEFAULTS;

  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.addSettingTab(new SiteSettings(this.app, this));
    this.registerEditorExtension(shortcodeHighlighter((file, photo) => this.photoUrl(file, photo)));

    const actions: Action[] = [
      { id: "new-post", name: "New post", icon: "file-plus", run: () => new NewPostModal(this).open() },
      { id: "add-photos", name: "Add photos from the phone", icon: "image-plus", editor: true, run: e => this.addPhotos(e) },
      { id: "use-photos", name: "Use photos already in the post's folder", icon: "images", editor: true, run: e => this.usePhotos(e) },
      { id: "moment", name: "Add a moment (trip stop)", icon: "map-pin", editor: true, run: e => this.addMoment(e) },
      { id: "divider", name: "Add a divider line", icon: "minus", editor: true, run: e => new DividerModal(this.app, e).open() },
      { id: "block", name: "Add a block (tldr, quote, steps …)", icon: "blocks", editor: true, run: e => new BlockModal(this.app, e).open() },
      { id: "cover", name: "Choose the cover photo", icon: "image", editor: true, run: () => this.chooseCover() },
      { id: "pinned", name: "Pin or unpin this post", icon: "pin", editor: true, run: () => this.togglePinned() },
      { id: "updated", name: "Mark as updated today", icon: "calendar-check", editor: true, run: () => this.markUpdated() },
      { id: "publish", name: "Publish (remove Draft)", icon: "send", editor: true, run: () => this.publish() },
      { id: "push", name: "Commit and push (Obsidian Git)", icon: "upload-cloud", run: () => this.push() },
    ];

    for (const a of actions) {
      if (a.editor) this.addCommand({ id: a.id, name: a.name, icon: a.icon, editorCallback: e => a.run(e) });
      else this.addCommand({ id: a.id, name: a.name, icon: a.icon, callback: () => a.run(null!) });
    }
    this.addCommand({ id: "menu", name: "All post tools", icon: "pen-line", callback: () => this.openMenu(actions) });
    this.addRibbonIcon("pen-line", "Post tools", () => this.openMenu(actions));

    // Long-press (phone) or right click in the editor.
    this.registerEvent(this.app.workspace.on("editor-menu", (menu: Menu, editor: Editor) => {
      if (!this.post()) return;
      for (const a of actions.filter(x => x.editor)) menu.addItem(i => i.setTitle(a.name).setIcon(a.icon).setSection("site").onClick(() => a.run(editor)));
    }));
  }

  async saveSettings() { await this.saveData(this.settings); }

  // ------------------------------------------------------------------ paths
  path(p: string) { return normalizePath(this.settings.siteRoot ? `${this.settings.siteRoot}/${p}` : p); }

  post(file: TFile | null = this.app.workspace.getActiveFile()): Post | null {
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

  // ------------------------------------------------------------------ actions
  openMenu(actions: Action[]) {
    const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor ?? null;
    new ActionModal(this.app, actions.filter(a => !a.editor || (editor && this.post())), a => a.run(editor!)).open();
  }

  async importFromPhone(post: Post, multiple = true): Promise<Pick[]> {
    const files = await pickFiles(multiple);
    if (!files.length) return [];
    const note = new Notice(`Getting ${files.length} photo${files.length > 1 ? "s" : ""} ready…`, 0);
    const picks: Pick[] = [];
    try {
      for (const f of files) {
        const taken = await takenAt(f);
        const p = await processPhoto(f, this.settings.maxSize, this.settings.quality);
        picks.push({ name: goodName(f.name), thumb: p.thumb, alt: "", note: "", data: p.data, taken });
      }
    } catch (e) {
      new Notice(String((e as Error).message ?? e));
    } finally {
      note.hide();
    }
    return picks;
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

  chooseCover() {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new Notice("Add photos to the post first.");
    new PhotoChooser(this, files, false, ([f]) => this.setCover(post, f.name)).open();
  }

  async setCover(post: Post, name: string) {
    await this.app.fileManager.processFrontMatter(post.file, fm => { fm.CoverPhoto = name; });
    new Notice(`Cover: ${name}`);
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

  async publish() {
    const post = this.needPost();
    if (!post) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const missing = ["Title", "Description"].filter(k => !String(fm[k] ?? "").trim());
    if (missing.length) return new Notice(`Fill ${missing.join(" and ")} first.`);
    if (this.photosIn(post).length && !fm.CoverPhoto) new Notice("No cover photo: the lists and share card will use the first photo. Choose one with \"Choose the cover photo\".", 8000);
    await this.app.fileManager.processFrontMatter(post.file, f => { delete f.Draft; });
    new Notice("Draft removed. Commit and push to put it on the site.");
  }

  push() {
    const commands = (this.app as unknown as { commands: { commands: Record<string, unknown>; executeCommandById(id: string): boolean } }).commands;
    const id = ["obsidian-git:push", "obsidian-git:commit-push-specified-message"].find(c => c in commands.commands);
    if (!id) return new Notice("Install and set up the Obsidian Git plugin first.");
    commands.executeCommandById(id);
  }
}

interface Action { id: string; name: string; icon: string; editor?: boolean; run: (e: Editor) => unknown }

/** Puts text at the cursor on its own lines; "|" in the text marks where the cursor goes after. */
function insert(editor: Editor, text: string) {
  const cur = editor.getCursor();
  const line = editor.getLine(cur.line);
  const before = cur.ch > 0 || line.trim() ? (cur.ch > 0 ? "\n\n" : "") : "";
  const after = line.slice(cur.ch).trim() ? "\n\n" : "\n";
  const mark = text.indexOf("|");
  const clean = mark >= 0 ? text.slice(0, mark) + text.slice(mark + 1) : text;
  const full = before + clean + after;
  editor.replaceRange(full, cur);
  const target = before.length + (mark >= 0 ? mark : clean.length + after.length);
  editor.setCursor(editor.offsetToPos(editor.posToOffset(cur) + target));
  editor.focus();
}

// ==================================================================== modals

class ActionModal extends FuzzySuggestModal<Action> {
  constructor(app: App, private actions: Action[], private pick: (a: Action) => void) {
    super(app);
    this.setPlaceholder("What do you want to do?");
  }
  getItems() { return this.actions; }
  getItemText(a: Action) { return a.name; }
  onChooseItem(a: Action) { this.pick(a); }
}

class DividerModal extends FuzzySuggestModal<[string, string]> {
  constructor(app: App, private editor: Editor) { super(app); this.setPlaceholder("Which line?"); }
  getItems() { return DIVIDERS; }
  getItemText([id, look]: [string, string]) { return `${id}: ${look}`; }
  onChooseItem([id]: [string, string]) {
    if (id === "label") new TextModal(this.app, "Words in the middle of the line", "পরের দিন", t => insert(this.editor, `<?! divider label ${q(t)} /?>`)).open();
    else insert(this.editor, id === "stars" ? "<?! divider /?>" : `<?! divider ${id} /?>`);
  }
}

class BlockModal extends FuzzySuggestModal<BlockTemplate> {
  constructor(app: App, private editor: Editor) { super(app); this.setPlaceholder("Which block?"); }
  getItems() { return BLOCKS; }
  getItemText(b: BlockTemplate) { return b.name; }
  onChooseItem(b: BlockTemplate) { insert(this.editor, b.text); }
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
  private size = "";
  private side = "";
  private place = "";
  private date = "";
  private label = "";
  private cover: boolean;
  private options!: HTMLElement;

  constructor(private plugin: SitePlugin, private editor: Editor, private post: Post, private picks: Pick[]) {
    super(plugin.app);
    const n = picks.length;
    this.layout = n === 1 ? "photo" : n === 2 ? "pair" : "grid";
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    this.cover = !fm?.CoverPhoto;
    this.place = String(fm?.Place ?? "");
    const taken = picks.find(p => p.taken)?.taken;
    if (taken) this.date = day(taken, post.lang);
  }

  onOpen() {
    this.setTitle(`${this.picks.length} photo${this.picks.length > 1 ? "s" : ""}`);
    this.modalEl.addClass("hs-modal");
    const { contentEl } = this;

    const list = contentEl.createDiv("hs-picks");
    this.picks.forEach((p, i) => {
      const row = list.createDiv("hs-pick");
      row.createEl("img", { attr: { src: p.thumb, alt: "" } });
      const fields = row.createDiv("hs-pick-fields");
      if (p.data) {
        const name = fields.createEl("input", { type: "text", attr: { placeholder: "file name in English: bamboo-raft", value: p.name } });
        name.oninput = () => (p.name = name.value);
      } else fields.createDiv({ cls: "hs-pick-name", text: p.name });
      const alt = fields.createEl("textarea", { attr: { rows: "2", placeholder: "What's in it, for someone who can't see it (alt)" } });
      alt.oninput = () => (p.alt = alt.value);
      const note = fields.createEl("input", { type: "text", cls: "hs-note", attr: { placeholder: "" } });
      note.oninput = () => (p.note = note.value);
      row.dataset.i = String(i);
    });

    new Setting(contentEl).setName("Layout").addDropdown(d => {
      for (const l of LAYOUTS) d.addOption(l.id, l.name);
      d.setValue(this.layout).onChange(v => { this.layout = v; this.frame = ""; this.draw(); });
    });
    this.options = contentEl.createDiv();
    this.draw();

    new Setting(contentEl).addButton(b => b.setButtonText("Add to the post").setCta().onClick(() => this.finish()));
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
    this.contentEl.querySelectorAll<HTMLInputElement>(".hs-note").forEach(i => { i.placeholder = notePh; i.toggle(!!notePh); });

    if (layout.frames.length > 1) {
      new Setting(el).setName("Frame").setDesc("How the photo is dressed. A mood name works too.").addDropdown(d => {
        for (const f of layout.frames) d.addOption(f, frameName(f));
        d.setValue(this.frame).onChange(v => { this.frame = v; this.draw(); });
      });
      if (this.frame) this.preview(el, `frame-${this.frame}`);
    }

    new Setting(el).setName("Caption").addText(t => t.setValue(this.caption).onChange(v => (this.caption = v)));

    if (this.layout === "photo") {
      new Setting(el).setName("Size").addDropdown(d => d.addOptions({ "": "Normal", s: "Small", l: "Large" }).setValue(this.size).onChange(v => (this.size = v)));
      if (!["boarding-pass", "postcard"].includes(this.frame))
        new Setting(el).setName("Beside the text").setDesc("The text wraps around it; on a phone it sits on its own.")
          .addDropdown(d => d.addOptions({ "": "No", left: "Left", right: "Right" }).setValue(this.side).onChange(v => (this.side = v)));
    }

    const f = FRAMES.find(x => x.id === this.frame);
    const wants = new Set<string>(f?.wants ?? []);
    if (this.layout === "booth") { wants.add("place"); wants.add("date"); }
    if (f?.hint) el.createDiv({ cls: "hs-hint", text: f.hint });
    if (wants.has("place")) new Setting(el).setName("Place").addText(t => t.setValue(this.place).onChange(v => (this.place = v)));
    if (wants.has("date")) new Setting(el).setName("Date").addText(t => t.setValue(this.date).onChange(v => (this.date = v)));
    if (wants.has("label")) new Setting(el).setName("Label").addText(t => t.setValue(this.label).onChange(v => (this.label = v)));

    new Setting(el).setName("Make the first photo the cover").setDesc("Shown in the lists, the share card and Google; not on the page.")
      .addToggle(t => t.setValue(this.cover).onChange(v => (this.cover = v)));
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
    insert(this.editor, this.code());
    if (this.cover) await this.plugin.setCover(this.post, this.picks[0].name);
  }

  private code(): string {
    const l = this.layout;
    const opts = attr("frame", this.frame) + attr("size", this.size) + attr("side", this.side) +
      attr("place", this.place && this.wants("place") ? this.place : "") + attr("date", this.date && this.wants("date") ? this.date : "") +
      attr("label", this.label && this.wants("label") ? this.label : "");
    const cap = attr("caption", this.caption);
    if (l === "photo" || l === "wide") {
      const p = this.picks[0];
      return `<?! ${l} ${p.name}${opts}${attr("alt", p.alt)}${cap} /?>`;
    }
    const lines = this.picks.map(p => {
      if (l === "story") return `@ ${p.name} | ${p.alt.trim()}\n${p.note.trim() || "…"}`;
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

/** One stop on a trip: a heading in the margin with the date, time, place and a photo. */
class MomentModal extends Modal {
  private title = "";
  private date: string;
  private time: string;
  private place: string;
  private photo: Pick | null = null;
  private alt = "";
  private look = "";

  constructor(private plugin: SitePlugin, private editor: Editor, private post: Post) {
    super(plugin.app);
    const now = new Date();
    this.date = day(now, post.lang);
    this.time = time(now, post.lang);
    this.place = String(plugin.app.metadataCache.getFileCache(post.file)?.frontmatter?.Place ?? "");
  }

  onOpen() {
    this.setTitle("A moment");
    this.modalEl.addClass("hs-modal");
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    const bn = this.post.lang === "bn";
    new Setting(el).setName("Heading").addText(t => t.setPlaceholder(bn ? "বাঁশের ভেলায় কয়েক মিনিট" : "A few minutes on a raft").setValue(this.title).onChange(v => (this.title = v)));

    const photo = new Setting(el).setName("Photo");
    if (this.photo) {
      photo.controlEl.createEl("img", { cls: "hs-moment-thumb", attr: { src: this.photo.thumb, alt: "" } });
      photo.setDesc(this.photo.data ? "New, from the phone" : this.photo.name);
    }
    photo.addButton(b => b.setButtonText("From the phone").onClick(async () => {
      const [p] = await this.plugin.importFromPhone(this.post, false);
      if (!p) return;
      this.photo = p;
      if (p.taken) { this.date = day(p.taken, this.post.lang); this.time = time(p.taken, this.post.lang); }
      this.draw();
    }));
    const existing = this.plugin.photosIn(this.post);
    if (existing.length) photo.addButton(b => b.setButtonText("From the folder").onClick(() =>
      new PhotoChooser(this.plugin, existing, false, ([f]) => {
        this.photo = { name: f.name, thumb: this.plugin.app.vault.getResourcePath(f), alt: "", note: "" };
        this.draw();
      }).open()));
    if (this.photo?.data) {
      new Setting(el).setName("File name").setDesc("English, with dashes").addText(t => t.setPlaceholder("bamboo-raft").setValue(this.photo!.name).onChange(v => (this.photo!.name = v)));
    }
    if (this.photo) new Setting(el).setName("Alt text").addTextArea(t => t.setValue(this.alt).onChange(v => (this.alt = v)));

    new Setting(el).setName("Date").setDesc(this.photo?.taken ? "From the photo" : "").addText(t => t.setValue(this.date).onChange(v => (this.date = v)));
    new Setting(el).setName("Time").addText(t => t.setValue(this.time).onChange(v => (this.time = v)));
    new Setting(el).setName("Place").addText(t => t.setValue(this.place).onChange(v => (this.place = v)));
    if (this.photo) {
      new Setting(el).setName("Look").addDropdown(d => {
        for (const [id, name] of MOMENT_LOOKS) d.addOption(id, name);
        d.setValue(this.look).onChange(v => { this.look = v; this.draw(); });
      });
      const src = this.plugin.shot(`moment-${this.look || "polaroid"}`);
      if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
    }
    new Setting(el).addButton(b => b.setButtonText("Add to the post").setCta().onClick(() => this.finish()));
  }

  private async finish() {
    if (!this.title.trim()) return new Notice("Give the moment a heading.");
    if (this.photo && !this.alt.trim()) return new Notice("Write the alt text for the photo.");
    this.close();
    if (this.photo?.data) await this.plugin.save(this.post, [this.photo]);
    const photo = this.photo ? attr("photo", this.photo.name) + attr("alt", this.alt) + attr("look", this.look) : "";
    insert(this.editor, `<?! moment ${q(this.title.trim())}${attr("date", this.date)}${attr("time", this.time)}${attr("place", this.place)}${photo} /?>\n\n|`);
  }

  onClose() { this.contentEl.empty(); }
}

interface Topic { key: string; name: string; nameBn?: string }

class NewPostModal extends Modal {
  private lang: Lang;
  private section = "life";
  private title = "";
  private slug = "";
  private slugTouched = false;
  private description = "";
  private topic = "";
  private tags = "";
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
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    new Setting(el).setName("Language").addDropdown(d => d.addOptions({ bn: "বাংলা", en: "English" }).setValue(this.lang).onChange(v => { this.lang = v as Lang; this.draw(); }));
    new Setting(el).setName("Section").addDropdown(d => d.addOptions({ life: "Life", tech: "Tech" }).setValue(this.section).onChange(v => { this.section = v; this.topic = ""; this.draw(); }));
    let slugInput: { setValue(v: string): unknown } | undefined;
    new Setting(el).setName("Title").addText(t => t.setValue(this.title).onChange(v => {
      this.title = v;
      if (!this.slugTouched) { this.slug = slugify(v); slugInput?.setValue(this.slug); }
    }));
    new Setting(el).setName("Address").setDesc("English, with dashes: it becomes the link and the photo folder, e.g. thanchi-november-2026")
      .addText(t => { slugInput = t; t.setValue(this.slug).onChange(v => { this.slug = v; this.slugTouched = true; }); });
    new Setting(el).setName("Description").setDesc("One or two lines: shown in lists and on Google.").addTextArea(t => t.setValue(this.description).onChange(v => (this.description = v)));
    const topics = this.topics[this.section] ?? [];
    if (topics.length) new Setting(el).setName("Topic").addDropdown(d => {
      d.addOption("", "—");
      for (const t of topics) d.addOption(t.key, this.lang === "bn" && t.nameBn ? t.nameBn : t.name);
      d.setValue(this.topic).onChange(v => (this.topic = v));
    });
    new Setting(el).setName("Tags").setDesc("Comma separated, in English").addText(t => t.setValue(this.tags).onChange(v => (this.tags = v)));
    new Setting(el).addButton(b => b.setButtonText("Create").setCta().onClick(() => this.create()));
  }

  private async create() {
    const slug = slugify(this.slug);
    if (!this.title.trim()) return new Notice("Give it a title.");
    if (!slug) return new Notice("Give it an address in English letters.");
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
      "Draft: true",
      "---",
    ].filter(Boolean).join("\n") + "\n\n";
    await this.plugin.ensureFolder(dir);
    const file = await this.app.vault.create(path, fm);
    this.close();
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
    editor?.setCursor(editor.lastLine(), 0);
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
    new Setting(el).setName("Site folder").setDesc("Where the site's repo is in this vault. Empty when the vault is the repo itself.")
      .addText(t => t.setPlaceholder("portfolio").setValue(s.siteRoot).onChange(v => { s.siteRoot = v.trim().replace(/^\/+|\/+$/g, ""); save(); }));
    new Setting(el).setName("New posts in").addDropdown(d => d.addOptions({ bn: "বাংলা", en: "English" }).setValue(s.defaultLang).onChange(v => { s.defaultLang = v as Lang; save(); }));
    new Setting(el).setName("Longest side of a photo").setDesc("Photos are shrunk to this before they're saved. The site makes its own sizes from it; 2400 is plenty.")
      .addText(t => t.setValue(String(s.maxSize)).onChange(v => { const n = parseInt(v); if (n >= 800) { s.maxSize = n; save(); } }));
    new Setting(el).setName("JPEG quality").setDesc("0.5 to 1. 0.85 looks the same and is a third of the size.")
      .addSlider(sl => sl.setLimits(0.5, 1, 0.05).setValue(s.quality).setDynamicTooltip().onChange(v => { s.quality = v; save(); }));
  }
}
