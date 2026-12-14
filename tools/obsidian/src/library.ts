// Every photo the site has, folder by folder: which posts use it, which ones nobody uses,
// which have no alt text and which are too big. Tap one to rename, delete or put it in a post.
import { debounce, ItemView, Modal, Notice, parseYaml, Setting, TFile, WorkspaceLeaf } from "obsidian";
import { check } from "./check";
import { processPhoto, slugify } from "./images";
import type SitePlugin from "./main";
import { paneError } from "./page";

export const LIBRARY = "hs-library";
const IMAGE = /\.(jpe?g|png|webp|gif)$/i;
/** Photos bigger than this slow the build and the repo; the plugin saves them at well under 1 MB. */
const BIG = 3 * 1024 * 1024;

interface Use { post: TFile; title: string; line: number }

export interface Item {
  file: TFile;
  folder: string;
  uses: Use[];
  noAlt: boolean;
  big: boolean;
}

type Filter = "all" | "unused" | "alt" | "big";

/** Every photo, and where each is used. */
export async function survey(plugin: SitePlugin): Promise<Item[]> {
  const root = plugin.path("photos") + "/";
  const items = new Map<string, Item>();
  for (const f of plugin.app.vault.getFiles()) {
    if (!f.path.startsWith(root) || !IMAGE.test(f.name)) continue;
    const folder = f.path.slice(root.length, f.path.length - f.name.length - 1);
    if (!folder || folder.includes("/")) continue;
    items.set(f.path, { file: f, folder, uses: [], noAlt: false, big: f.stat.size > BIG });
  }
  for (const post of plugin.app.vault.getMarkdownFiles()) {
    const p = plugin.post(post);
    if (!p) continue;
    const text = await plugin.app.vault.cachedRead(post);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    let fm: Record<string, unknown> = {};
    try { fm = m ? parseYaml(m[1]) ?? {} : {}; } catch { /* the dashboard shows it */ }
    const folder = String(fm.Photos ?? post.basename);
    const prefix = `${root}${folder}/`;
    const mine = [...items.values()].filter(i => i.file.path.startsWith(prefix));
    if (!mine.length) continue;
    const lines = text.split("\n");
    const title = String(fm.Title ?? post.basename);
    for (const item of mine) {
      const re = new RegExp(`(^|[\\s"'|,\\[(=])${item.file.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[\\s"'|,\\])/])`);
      const line = lines.findIndex(l => re.test(l));
      if (line >= 0) item.uses.push({ post, title, line });
    }
    // Alt text is the post's business: the checklist knows which photo has none.
    const body = m ? text.slice(m[0].length) : text;
    for (const issue of check(fm, body, mine.map(i => i.file.name), null, false)) {
      if (issue.photo && /alt text/.test(issue.text)) {
        const item = mine.find(i => i.file.name === issue.photo);
        if (item) item.noAlt = true;
      }
    }
  }
  return [...items.values()];
}

export class LibraryView extends ItemView {
  private filter: Filter = "all";
  private search = "";
  private items: Item[] = [];
  private open = new Set<string>();

  constructor(leaf: WorkspaceLeaf, private plugin: SitePlugin) { super(leaf); }
  getViewType() { return LIBRARY; }
  getDisplayText() { return "Photos"; }
  getIcon() { return "images"; }

  async onOpen() {
    const soon = debounce(() => void this.reload(), 1500, true);
    this.registerEvent(this.app.vault.on("create", soon));
    this.registerEvent(this.app.vault.on("delete", soon));
    this.registerEvent(this.app.vault.on("rename", soon));
    this.registerEvent(this.app.vault.on("modify", f => { if (f.path.startsWith(this.plugin.path("input/"))) soon(); }));
    await this.reload();
  }

  async reload() {
    try {
      this.items = await survey(this.plugin);
      this.render();
    } catch (e) { paneError(this.contentEl, e); }
  }

  private render() {
    const el = this.contentEl;
    el.empty();
    el.addClass("hs-lib");
    const count = (f: Filter) => this.items.filter(i => this.passes(i, f)).length;
    const bar = el.createDiv("hs-dash-bar");
    for (const [k, label] of [["all", "All"], ["unused", "Not used"], ["alt", "No alt"], ["big", "Too big"]] as const) {
      const n = count(k);
      const b = bar.createEl("button", { text: k === "all" ? `${label} ${n}` : `${label} ${n}`, cls: this.filter === k ? "is-on" : "" });
      if (k !== "all" && n) b.addClass("has-some");
      b.onclick = () => { this.filter = k; this.render(); };
    }
    const find = el.createEl("input", { type: "search", cls: "hs-lib-search", attr: { placeholder: "Find a photo or a folder" } });
    find.value = this.search;
    find.oninput = () => { this.search = find.value.toLowerCase(); this.drawFolders(list); };
    const list = el.createDiv();
    this.drawFolders(list);
  }

  private passes(i: Item, f: Filter = this.filter) {
    if (f === "unused" && i.uses.length) return false;
    if (f === "alt" && !i.noAlt) return false;
    if (f === "big" && !i.big) return false;
    return true;
  }

  private drawFolders(list: HTMLElement) {
    list.empty();
    const shown = this.items.filter(i => this.passes(i) && (!this.search || i.file.path.toLowerCase().includes(this.search)));
    if (!shown.length) list.createDiv({ cls: "hs-hint", text: this.filter === "all" ? "No photos yet." : "Nothing here: all good." });
    const folders = [...new Set(shown.map(i => i.folder))].sort();
    for (const folder of folders) {
      const photos = shown.filter(i => i.folder === folder).sort((a, b) => a.file.name.localeCompare(b.file.name));
      const box = list.createEl("details", { cls: "hs-lib-folder" });
      // Open when filtering or searching (there's little to show), or when it was open before.
      box.open = this.filter !== "all" || !!this.search || this.open.has(folder) || folders.length === 1;
      box.ontoggle = () => { if (box.open) this.open.add(folder); else this.open.delete(folder); };
      const sum = box.createEl("summary");
      sum.createSpan({ text: folder });
      sum.createSpan({ cls: "hs-lib-count", text: String(photos.length) });
      const grid = box.createDiv("hs-choose");
      for (const item of photos) {
        const cell = grid.createDiv("hs-choose-cell");
        cell.createEl("img", { attr: { src: this.app.vault.getResourcePath(item.file), alt: "", loading: "lazy" } });
        const flags = cell.createDiv("hs-lib-flags");
        if (!item.uses.length) flags.createSpan({ cls: "is-warn", text: "not used" });
        if (item.noAlt) flags.createSpan({ cls: "is-error", text: "no alt" });
        if (item.big) flags.createSpan({ cls: "is-warn", text: mb(item.file.stat.size) });
        cell.createDiv({ cls: "hs-choose-name", text: item.file.name });
        cell.onclick = () => new PhotoInfo(this.plugin, item, () => void this.reload()).open();
      }
    }
  }

  static async open(plugin: SitePlugin) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(LIBRARY)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: LIBRARY, active: true });
    }
    await workspace.revealLeaf(leaf);
  }
}

const mb = (n: number) => n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;

/** One photo: where it's used, and what can be done with it. */
class PhotoInfo extends Modal {
  constructor(private plugin: SitePlugin, private item: Item, private changed: () => void) { super(plugin.app); }

  onOpen() {
    const { item } = this;
    this.setTitle(item.file.name);
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    el.createEl("img", { cls: "hs-lib-big", attr: { src: this.app.vault.getResourcePath(item.file), alt: "" } });
    el.createDiv({ cls: "hs-hint", text: `photos/${item.folder} · ${mb(item.file.stat.size)}${item.big ? " · bigger than it needs to be" : ""}` });

    el.createEl("h4", { text: item.uses.length ? "Used in" : "Not used in any post" });
    const ul = el.createEl("ul", { cls: "hs-dash-list" });
    for (const u of item.uses) {
      const li = ul.createEl("li");
      li.createDiv({ cls: "hs-dash-title", text: u.title });
      li.createDiv({ cls: "hs-dash-meta", text: `${u.post.path} · line ${u.line + 1}${item.noAlt ? " · needs alt text" : ""}` });
      li.onclick = () => { this.close(); void this.plugin.jumpTo(u.post, u.line); };
    }

    const actions = new Setting(el);
    if (item.big && /^(jpe?g|png|webp)$/i.test(item.file.extension)) actions.addButton(b => b.setButtonText("Make it smaller").setCta().onClick(() => this.shrink()));
    actions.addButton(b => b.setButtonText("Rename").onClick(() => this.rename()));
    const editor = this.plugin.editorFor(item.folder);
    if (editor) actions.addButton(b => b.setButtonText("Put in the open post").onClick(() => {
      this.close();
      this.plugin.placePhotos(editor, [item.file]);
    }));
    actions.addButton(b => {
      b.setButtonText("Delete").setWarning().onClick(async () => {
        if (item.uses.length && !confirm(`${item.file.name} is used in ${item.uses.length} post(s). Delete it anyway? The posts will show it as missing.`)) return;
        await this.app.fileManager.trashFile(item.file);
        new Notice(`${item.file.name} moved to the trash.`);
        this.close();
        this.changed();
      });
    });
  }

  /** Saves it again the way Add photos does: at most the longest side in the settings, as JPEG. */
  private async shrink() {
    const { item } = this;
    const note = new Notice("Making it smaller…", 0);
    try {
      const raw = await this.app.vault.readBinary(item.file);
      const type = item.file.extension === "png" ? "image/png" : item.file.extension === "webp" ? "image/webp" : "image/jpeg";
      const out = await processPhoto(new File([raw], item.file.name, { type }), this.plugin.settings.maxSize, this.plugin.settings.quality);
      if (/^jpe?g$/i.test(item.file.extension)) {
        await this.app.vault.modifyBinary(item.file, out.data);
      } else {
        // Now a JPEG: a new name, and the posts told.
        const name = `${item.file.basename}.jpg`;
        const to = `${item.file.parent!.path}/${name}`;
        if (await this.app.vault.adapter.exists(to)) throw new Error(`${name} is already in the folder.`);
        await this.app.vault.createBinary(to, out.data);
        await this.retell(item.file.name, name);
        await this.app.fileManager.trashFile(item.file);
      }
      new Notice(`${mb(item.file.stat.size)} → ${mb(out.data.byteLength)}`);
      this.close();
      this.changed();
    } catch (e) {
      new Notice(`Couldn't: ${(e as Error).message}`);
    } finally { note.hide(); }
  }

  /** Changes a photo's name in every post that uses it. */
  private async retell(old: string, name: string) {
    const re = new RegExp(`(^|[\\s"'|,\\[(=])${old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s"'|,\\])/])`, "gm");
    for (const post of new Set(this.item.uses.map(u => u.post))) await this.app.vault.process(post, t => t.replace(re, `$1${name}`));
  }

  /** A new name, changed in every post that uses it too. */
  private rename() {
    const { item } = this;
    const ext = item.file.extension;
    const el = this.contentEl;
    el.empty();
    this.setTitle(`Rename ${item.file.name}`);
    let value = item.file.basename;
    new Setting(el).setName("New name").setDesc("English, with dashes. The posts that use it are changed too.")
      .addText(t => { t.setValue(value).onChange(v => (value = v)); window.setTimeout(() => t.inputEl.select(), 50); });
    new Setting(el).addButton(b => b.setButtonText("Rename").setCta().onClick(async () => {
      const name = `${slugify(value)}.${ext}`;
      if (!slugify(value)) return new Notice("Use English letters.");
      if (name === item.file.name) return this.close();
      const to = `${item.file.parent!.path}/${name}`;
      if (await this.app.vault.adapter.exists(to)) return new Notice(`${name} is already in the folder.`);
      const old = item.file.name;
      await this.app.fileManager.renameFile(item.file, to);
      await this.retell(old, name);
      new Notice(`Renamed to ${name}${item.uses.length ? `, in ${new Set(item.uses.map(u => u.post)).size} post(s) too` : ""}.`);
      this.close();
      this.changed();
    }));
  }

  onClose() { this.contentEl.empty(); }
}
