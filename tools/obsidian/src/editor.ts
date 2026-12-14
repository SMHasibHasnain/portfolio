// Shortcodes in the editor: each <?! ... ?> tag gets a coloured chip, and photo names get a small thumbnail,
// so a post full of tags still reads like a post. With live blocks on (the default), a phase-1
// shortcode standing alone in a post is drawn as the thing itself instead — the site's HTML in a
// shadow root (see liveblocks.ts) — and tapping it opens its form. Source mode, other blocks,
// inline shortcodes and the setting off all keep the chips exactly as before.
import { Range, StateEffect } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate, WidgetType } from "@codemirror/view";
import { editorInfoField, editorLivePreviewField, TFile } from "obsidian";
import { inRanges, isLiveBlock, quietRanges, standsAlone } from "./liveblocks";
import { findAll, get, Shortcode } from "./shortcodes";
import { looksFor, MOMENT_WIDE } from "./render";

const PHOTO_LAYOUTS = new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);
// A tag: <?! name ... ?>, <?! name ... /?> or <?!/ name ?>. Quoted values may hold "?" or ">".
const TAG = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
const PHOTO_ARG = /(?:^|\s)(?:photo=)?"?([\w.-]+\.(?:jpe?g|png|webp|gif))"?/i;
const PHOTO_LINE = /^(@ )?([\w.-]+\.(?:jpe?g|png|webp|gif))\s*(\||$)/i;

export type Resolver = (file: TFile | null, photo: string) => string | null;
/** Opens the form for the shortcode whose opening tag starts at this offset. */
export type Editing = (view: EditorView, at: number) => void;

/** What main.ts hands the widget: the block's site HTML plus everything the
 *  shadow root needs. Null means "not ready / not a post" — keep the chip. */
export interface LiveRender {
  html: string;
  /** The site's stylesheet, scoped for a shadow root; shared by every widget. */
  sheet: CSSStyleSheet | string;
  icons: string;
  lang: string;
  theme: "light" | "dark";
  section: string;
  /** Changes when the CSS/strings/theme do, so widgets redraw. */
  version: string;
}
export interface LiveHost {
  enabled: () => boolean;
  render: (file: TFile, s: Shortcode, momentLook: string | null) => LiveRender | null;
}

/** Dispatch to an editor to rebuild its decorations (setting, theme, assets). */
export const refreshLiveBlocks = StateEffect.define<null>();

/** Measured widget heights by content key, so a block coming back into view
 *  reserves its real height instead of jumping as it draws. */
const heights = new Map<string, number>();

class LiveBlock extends WidgetType {
  constructor(
    readonly at: number,
    readonly key: string,
    readonly live: LiveRender,
    readonly edit: Editing,
  ) { super(); }
  eq(other: LiveBlock) { return other.key === this.key && other.at === this.at; }
  get estimatedHeight() { return heights.get(this.key) ?? -1; }
  toDOM(view: EditorView) {
    const host = document.createElement("div");
    host.className = "hs-live-block";
    host.setAttribute("lang", this.live.lang);
    host.setAttribute("data-theme", this.live.theme);
    host.setAttribute("data-section", this.live.section);
    host.title = "Tap to change it";
    const root = host.attachShadow({ mode: "open" });
    if (typeof this.live.sheet === "string") {
      const style = document.createElement("style");
      style.textContent = this.live.sheet;
      root.appendChild(style);
    } else {
      root.adoptedStyleSheets = [this.live.sheet];
    }
    const wrap = document.createElement("div");
    wrap.className = "hs-live-root";
    wrap.innerHTML = `${this.live.icons}<div class="prose">${this.live.html}</div>`;
    for (const img of Array.from(wrap.querySelectorAll("img"))) {
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
    }
    root.appendChild(wrap);
    // A tap opens the form; a scroll swipe must not. Touch: fire on touchend
    // only if the finger stayed put (the toolbar lesson). Mouse: click.
    let down: { x: number; y: number } | null = null;
    host.addEventListener("touchstart", e => {
      const t = e.changedTouches[0];
      down = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    host.addEventListener("touchend", e => {
      const t = e.changedTouches[0];
      const tap = down && Math.hypot(t.clientX - down.x, t.clientY - down.y) <= 24;
      down = null;
      if (tap) { e.preventDefault(); e.stopPropagation(); this.edit(view, this.at); }
    });
    host.addEventListener("mousedown", e => { e.preventDefault(); e.stopPropagation(); });
    host.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); this.edit(view, this.at); });
    // Remember the drawn height for next time this block scrolls into view.
    requestAnimationFrame(() => {
      if (host.isConnected && host.offsetHeight) heights.set(this.key, host.offsetHeight);
    });
    return host;
  }
  ignoreEvent() { return true; }
}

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

interface Built { decorations: DecorationSet; live: DecorationSet }

/** Parsed shortcodes per document version: scrolling rebuilds decorations for
 *  the new viewport, but the parse only reruns when the text actually changes. */
const parsed = new WeakMap<object, { text: string; codes: Shortcode[]; quiet: { from: number; to: number }[] }>();

function build(view: EditorView, resolve: Resolver, edit: Editing, host: LiveHost): Built {
  const all: Range<Decoration>[] = [];
  const liveRanges: Range<Decoration>[] = [];
  const file = view.state.field(editorInfoField, false)?.file ?? null;

  // Live blocks first: the ranges they replace get no chips. Only in Live
  // Preview, only in a post (host.render says no otherwise), only phase-1
  // blocks standing alone outside front matter and code fences.
  const drawn: { from: number; to: number }[] = [];
  const livePreview = view.state.field(editorLivePreviewField, false) ?? false;
  if (host.enabled() && livePreview && file) {
    let hit = parsed.get(view.state.doc);
    if (!hit) {
      const text = view.state.doc.toString();
      hit = { text, codes: findAll(text), quiet: quietRanges(text) };
      parsed.set(view.state.doc, hit);
    }
    const { text, codes, quiet } = hit;
    // A moment's look depends on the moments before it, as on the site.
    const moments = codes.filter(s => s.name === "moment");
    const looks = looksFor(moments.map(s => {
      const frame = get(s.args, "frame", 8)?.trim().toLowerCase();
      return { look: get(s.args, "look", 6)?.toLowerCase() ?? null, wide: !!frame && MOMENT_WIDE.includes(frame) };
    }), file.basename);
    const lookOf = new Map(moments.map((s, i) => [s.from, looks[i]]));
    for (const s of codes) {
      if (!isLiveBlock(s.name) || inRanges(quiet, s.from) || !standsAlone(text, s.from, s.to)) continue;
      if (!view.visibleRanges.some(r => s.to >= r.from && s.from <= r.to)) continue;
      const rendered = host.render(file, s, lookOf.get(s.from) ?? null);
      if (!rendered) continue;
      const key = `${file.path}|${rendered.version}|${rendered.theme}|${text.slice(s.from, s.to)}`;
      const deco = Decoration.replace({ widget: new LiveBlock(s.from, key, rendered, edit), block: true });
      liveRanges.push(deco.range(s.from, s.to));
      drawn.push({ from: s.from, to: s.to });
    }
  }
  const isDrawn = (at: number) => drawn.some(d => at >= d.from && at < d.to);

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
      if (row && !isDrawn(line.from)) {
        const t = thumb(row[2]);
        const start = line.from + (row[1]?.length ?? 0);
        if (t) found.push({ from: start, to: start, deco: t });
        found.push({ from: start, to: start + row[2].length, deco: Decoration.mark({ class: "hs-file" }) });
      }

      TAG.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = TAG.exec(text))) {
        const a = line.from + m.index, z = a + m[0].length;
        if (isDrawn(a)) continue;
        const k = kind(m[2]);
        const nameAt = a + m[0].indexOf(m[2], 3);
        found.push({ from: a, to: z, deco: Decoration.mark({ class: `hs-sc hs-sc--${k}${m[1] ? " hs-sc--close" : ""}` }) });
        found.push({ from: nameAt, to: nameAt + m[2].length, deco: Decoration.mark({ class: "hs-sc-name" }) });
        if (!m[1]) found.push({ from: z, to: z, deco: Decoration.widget({ widget: new EditButton(a, edit), side: 2 }) });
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
  return {
    decorations: Decoration.set([...all, ...liveRanges], true),
    live: Decoration.set(liveRanges, true),
  };
}

export function shortcodeHighlighter(resolve: Resolver, edit: Editing, host: LiveHost) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      live: DecorationSet;
      constructor(view: EditorView) {
        const built = build(view, resolve, edit, host);
        this.decorations = built.decorations;
        this.live = built.live;
      }
      update(u: ViewUpdate) {
        if (u.docChanged || u.viewportChanged
          || u.transactions.some(t => t.effects.some(e => e.is(refreshLiveBlocks)))) {
          const built = build(u.view, resolve, edit, host);
          this.decorations = built.decorations;
          this.live = built.live;
        }
      }
    },
    {
      decorations: v => v.decorations,
      // The cursor steps over a drawn block whole, and backspace takes it
      // whole, the way Obsidian treats its own embeds. Tap to change it;
      // source mode shows the text.
      provide: plugin => EditorView.atomicRanges.of(view => view.plugin(plugin)?.live ?? Decoration.none),
    },
  );
}
