// Shortcodes in the editor: each <?! ... ?> tag gets a coloured chip, and photo names get a small thumbnail,
// so a post full of tags still reads like a post.
import { Range } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate, WidgetType } from "@codemirror/view";
import { editorInfoField, TFile } from "obsidian";

const PHOTO_LAYOUTS = new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);
// A tag: <?! name ... ?>, <?! name ... /?> or <?!/ name ?>. Quoted values may hold "?" or ">".
const TAG = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
const PHOTO_ARG = /(?:^|\s)(?:photo=)?"?([\w.-]+\.(?:jpe?g|png|webp|gif))"?/i;
const PHOTO_LINE = /^(@ )?([\w.-]+\.(?:jpe?g|png|webp|gif))\s*(\||$)/i;

export type Resolver = (file: TFile | null, photo: string) => string | null;
/** Opens the form for the shortcode whose opening tag starts at this offset. */
export type Editing = (view: EditorView, at: number) => void;

const EDITABLE = new Set(["photo", "moment", "divider"]);

class EditButton extends WidgetType {
  constructor(readonly at: number, readonly edit: Editing) { super(); }
  eq(other: EditButton) { return other.at === this.at; }
  toDOM(view: EditorView) {
    const b = document.createElement("button");
    b.className = "hs-edit";
    b.textContent = "✎";
    b.title = "Change it";
    b.setAttribute("aria-label", "Change it");
    // mousedown, not click: CodeMirror would move the cursor first and redraw the button away.
    b.addEventListener("mousedown", e => { e.preventDefault(); e.stopPropagation(); this.edit(view, this.at); });
    b.addEventListener("touchend", e => { e.preventDefault(); e.stopPropagation(); this.edit(view, this.at); });
    return b;
  }
  ignoreEvent() { return true; }
}

class Thumb extends WidgetType {
  constructor(readonly src: string) { super(); }
  eq(other: Thumb) { return other.src === this.src; }
  toDOM() {
    const img = document.createElement("img");
    img.src = this.src;
    img.className = "hs-thumb";
    img.alt = "";
    return img;
  }
  ignoreEvent() { return false; }
}

function kind(name: string): string {
  if (PHOTO_LAYOUTS.has(name)) return "photo";
  if (name === "moment") return "moment";
  if (name === "divider") return "divider";
  return "block";
}

function build(view: EditorView, resolve: Resolver, edit: Editing): DecorationSet {
  const all: Range<Decoration>[] = [];
  const file = view.state.field(editorInfoField, false)?.file ?? null;
  const thumb = (photo: string) => {
    const src = resolve(file, photo);
    return src ? Decoration.widget({ widget: new Thumb(src), side: 1 }) : null;
  };
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      const text = line.text;
      const found: { from: number; to: number; deco: Decoration }[] = [];

      const row = PHOTO_LINE.exec(text);
      if (row) {
        const t = thumb(row[2]);
        const start = line.from + (row[1]?.length ?? 0);
        if (t) found.push({ from: start, to: start, deco: t });
        found.push({ from: start, to: start + row[2].length, deco: Decoration.mark({ class: "hs-file" }) });
      }

      TAG.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = TAG.exec(text))) {
        const a = line.from + m.index, z = a + m[0].length;
        const k = kind(m[2]);
        const nameAt = a + m[0].indexOf(m[2], 3);
        found.push({ from: a, to: z, deco: Decoration.mark({ class: `hs-sc hs-sc--${k}${m[1] ? " hs-sc--close" : ""}` }) });
        found.push({ from: nameAt, to: nameAt + m[2].length, deco: Decoration.mark({ class: "hs-sc-name" }) });
        if (!m[1] && EDITABLE.has(k)) found.push({ from: z, to: z, deco: Decoration.widget({ widget: new EditButton(a, edit), side: 2 }) });
        if (!m[1] && (k === "photo" || k === "moment")) {
          const p = PHOTO_ARG.exec(m[3]);
          const t = p ? thumb(p[1]) : null;
          if (t) found.push({ from: z, to: z, deco: t });
        }
      }

      for (const f of found) all.push(f.deco.range(f.from, f.to));
      pos = line.to + 1;
    }
  }
  return Decoration.set(all, true);
}

export function shortcodeHighlighter(resolve: Resolver, edit: Editing) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      constructor(view: EditorView) { this.decorations = build(view, resolve, edit); }
      update(u: ViewUpdate) {
        if (u.docChanged || u.viewportChanged) this.decorations = build(u.view, resolve, edit);
      }
    },
    { decorations: v => v.decorations },
  );
}
