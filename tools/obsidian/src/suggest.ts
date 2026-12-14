// Suggestions while typing a shortcode: its name after "<?!", then the values its options take
// (frame="…", look="…", a photo from the post's folder).
import { Editor, EditorPosition, EditorSuggest, EditorSuggestContext, EditorSuggestTriggerInfo, TFile } from "obsidian";
import { BLOCKS, CURSOR, DIVIDERS, FRAMES, LAYOUTS, MOMENT_LOOKS } from "./catalog";
import { MOMENT_FRAMES } from "./render";
import type SitePlugin from "./main";

interface Item {
  label: string;
  hint: string;
  /** What replaces the typed part; CURSOR is where the cursor ends up. */
  insert: string;
  thumb?: string;
  /** Instead of inserting text, run this (it gets the editor with the typed part already removed). */
  run?: (editor: Editor) => void;
}

const PHOTO_ROWS = ["pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"];

export class ShortcodeSuggest extends EditorSuggest<Item> {
  private kind = "";
  private tag = "";

  constructor(private plugin: SitePlugin) { super(plugin.app); }

  onTrigger(cursor: EditorPosition, editor: Editor, file: TFile | null): EditorSuggestTriggerInfo | null {
    if (!file || !this.plugin.post(file)) return null;
    const line = editor.getLine(cursor.line).slice(0, cursor.ch);
    const at = (query: string, kind: string, tag = ""): EditorSuggestTriggerInfo => {
      this.kind = kind;
      this.tag = tag;
      return { start: { line: cursor.line, ch: cursor.ch - query.length }, end: cursor, query };
    };

    let m: RegExpExecArray | null;
    // The value of an option, inside an open tag.
    if ((m = /<\?!\s*([a-z-]+)\b[^?]*?\b(frame|look|size|side|photo)="([^"]*)$/.exec(line))) return at(m[3], m[2], m[1]);
    // A photo or divider straight after the name.
    if ((m = /<\?!\s*(photo|wide)\s+([\w.-]*)$/.exec(line))) return at(m[2], "photo", m[1]);
    if ((m = /<\?!\s*divider\s+([a-z]*)$/.exec(line))) return at(m[1], "divider");
    // The name, right after "<?!".
    if ((m = /<\?!\s*([a-z-]*)$/.exec(line))) return at(m[0], "name");
    // A photo line inside pair, grid … ("file | alt").
    if ((m = /^(@ )?([\w.-]+)$/.exec(line)) && this.insideRows(editor, cursor.line)) return at(m[2], "row");
    return null;
  }

  /** Is this line inside an open photo block? */
  private insideRows(editor: Editor, lineNo: number) {
    for (let i = lineNo - 1; i >= Math.max(0, lineNo - 40); i--) {
      const l = editor.getLine(i);
      if (/<\?!\//.test(l)) return false;
      const open = /<\?!\s*([a-z-]+)/.exec(l);
      if (open) return PHOTO_ROWS.includes(open[1]) && !/\/\?>\s*$/.test(l);
    }
    return false;
  }

  private photos(): Item[] {
    const post = this.plugin.post();
    if (!post) return [];
    return this.plugin.photosIn(post).map(f => ({ label: f.name, hint: "", insert: f.name, thumb: this.app.vault.getResourcePath(f) }));
  }

  getSuggestions(ctx: EditorSuggestContext): Item[] {
    const q = ctx.query.toLowerCase().replace(/^<\?!\s*/, "");
    let items: Item[] = [];
    switch (this.kind) {
      case "name":
        items = [
          ...LAYOUTS.map(l => ({ label: l.id, hint: l.name.split(": ")[1] ?? "", insert: "", run: (e: Editor) => this.plugin.photosFor(e, l.id) })),
          { label: "moment", hint: "a stop on a trip", insert: "", run: (e: Editor) => this.plugin.addMoment(e) },
          { label: "divider", hint: "a line between parts", insert: `<?! divider ${CURSOR}/?>` },
          ...BLOCKS.map(b => ({ label: b.id, hint: b.name.split(": ")[1] ?? "", insert: b.text })),
        ];
        break;
      case "frame": {
        const layout = LAYOUTS.find(l => l.id === this.tag);
        const allowed = (id: string) => this.tag === "moment" ? MOMENT_FRAMES.includes(id) : !layout || layout.frames.includes(id);
        items = FRAMES.filter(f => f.id && allowed(f.id)).flatMap(f => [
          { label: f.id, hint: f.look, insert: f.id + CURSOR },
          ...(f.mood ? [{ label: f.mood, hint: `mood → ${f.id}`, insert: f.mood + CURSOR }] : []),
        ]);
        break;
      }
      case "look":
        items = MOMENT_LOOKS.filter(([id]) => id).map(([id, name]) => ({ label: id, hint: name.split(": ")[1] ?? "", insert: id + CURSOR }));
        break;
      case "size":
        items = [["s", "small"], ["m", "medium (the default)"], ["l", "large"]].map(([id, hint]) => ({ label: id, hint, insert: id + CURSOR }));
        break;
      case "side":
        items = [["left", "beside the text, on the left"], ["right", "beside the text, on the right"]].map(([id, hint]) => ({ label: id, hint, insert: id + CURSOR }));
        break;
      case "divider":
        items = DIVIDERS.map(([id, hint]) => ({ label: id, hint, insert: id === "label" ? `label "${CURSOR}"` : id + " " + CURSOR }));
        break;
      case "photo":
        items = this.photos().map(p => ({ ...p, insert: p.insert + (this.tag === "photo" || this.tag === "wide" ? ` alt="${CURSOR}"` : CURSOR) }));
        break;
      case "row":
        items = this.photos().map(p => ({ ...p, insert: p.insert + " | " + CURSOR }));
        break;
    }
    return items.filter(i => i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q)).slice(0, 60);
  }

  renderSuggestion(item: Item, el: HTMLElement) {
    el.addClass("hs-suggest");
    if (item.thumb) el.createEl("img", { attr: { src: item.thumb, alt: "" } });
    const t = el.createDiv();
    t.createDiv({ cls: "hs-suggest-label", text: item.label });
    if (item.hint) t.createDiv({ cls: "hs-suggest-hint", text: item.hint });
  }

  selectSuggestion(item: Item) {
    const ctx = this.context;
    if (!ctx) return;
    const { editor, start, end } = ctx;
    if (item.run) {
      editor.replaceRange("", start, end);
      this.close();
      item.run(editor);
      return;
    }
    const mark = item.insert.indexOf(CURSOR);
    const text = mark >= 0 ? item.insert.slice(0, mark) + item.insert.slice(mark + CURSOR.length) : item.insert;
    editor.replaceRange(text, start, end);
    const offset = editor.posToOffset(start) + (mark >= 0 ? mark : text.length);
    editor.setCursor(editor.offsetToPos(offset));
  }
}
