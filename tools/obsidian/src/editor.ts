// Shortcodes in the editor: each <?! ... ?> tag gets a coloured chip, and photo names get a small thumbnail,
// so a post full of tags still reads like a post. With live blocks on (the default), a phase-1
// shortcode standing alone in a post is drawn as the thing itself instead — the site's HTML in a
// shadow root (see liveblocks.ts) — and tapping it opens its form. Source mode, other blocks,
// inline shortcodes and the setting off all keep the chips exactly as before.
import { EditorState, Extension, Range, StateEffect, StateField } from "@codemirror/state";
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
    // Fail-safe: a widget that throws here can stop the whole file opening,
    // so any error degrades to a plain tappable placeholder instead.
    try {
      return this.build(view);
    } catch (e) {
      console.error("hasib site: live block widget", e);
      const host = document.createElement("div");
      host.className = "hs-live-block hs-missing";
      host.textContent = "Block — tap to change it";
      this.wireTap(host, view);
      return host;
    }
  }
  private build(view: EditorView) {
    const host = document.createElement("div");
    host.className = "hs-live-block";
    host.setAttribute("lang", this.live.lang);
    host.setAttribute("data-theme", this.live.theme);
    host.setAttribute("data-section", this.live.section);
    host.title = "Tap to change it";
    const wrap = document.createElement("div");
    wrap.className = "hs-live-root";
    wrap.innerHTML = `${this.live.icons}<div class="prose">${this.live.html}</div>`;
    for (const img of Array.from(wrap.querySelectorAll("img"))) {
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
    }
    // Shadow root keeps the site's CSS off Obsidian. If the WebView refuses
    // shadow DOM or adopted stylesheets, fall back rather than throw: a
    // <style> inside the shadow, or the bare HTML with no site CSS at all.
    let root: ShadowRoot | null = null;
    try { root = host.attachShadow({ mode: "open" }); } catch { root = null; }
    if (root) {
      let adopted = false;
      if (typeof this.live.sheet !== "string") {
        try { root.adoptedStyleSheets = [this.live.sheet]; adopted = true; } catch { adopted = false; }
      }
      if (!adopted) {
        const style = document.createElement("style");
        try {
          style.textContent = typeof this.live.sheet === "string"
            ? this.live.sheet
            : Array.from(this.live.sheet.cssRules).map(r => r.cssText).join("\n");
        } catch { style.textContent = ""; }
        root.appendChild(style);
      }
      root.appendChild(wrap);
    } else {
      host.appendChild(wrap);
    }
    this.wireTap(host, view);
    // Remember the drawn height for next time this block scrolls into view.
    requestAnimationFrame(() => {
      if (host.isConnected && host.offsetHeight) heights.set(this.key, host.offsetHeight);
    });
    return host;
  }
  private wireTap(host: HTMLElement, view: EditorView) {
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

/** Parsed shortcodes per document version: scrolling rebuilds chip
 *  decorations for the new viewport, but the parse only reruns when the
 *  text actually changes. */
const parsed = new WeakMap<object, { text: string; codes: Shortcode[]; quiet: { from: number; to: number }[] }>();

function parse(state: EditorState) {
  let hit = parsed.get(state.doc);
  if (!hit) {
    const text = state.doc.toString();
    hit = { text, codes: findAll(text), quiet: quietRanges(text) };
    parsed.set(state.doc, hit);
  }
  return hit;
}

/**
 * The live-block decorations for a document. These MUST come from a
 * StateField (see shortcodeHighlighter): CodeMirror throws "Block
 * decorations may not be specified via plugins" when a ViewPlugin provides
 * block:true decorations — which is what stopped files with blocks opening
 * at all. A StateField has no viewport, so every eligible block in the post
 * is decorated; rendering is cached in main.ts and CodeMirror only builds
 * DOM for the ones on screen.
 *
 * Fail-safe: any error returns no decorations, so the file still opens with
 * chips. A block whose render throws is skipped on its own.
 */
function liveDecorations(state: EditorState, edit: Editing, host: LiveHost): DecorationSet {
  try {
    const file = state.field(editorInfoField, false)?.file ?? null;
    const livePreview = state.field(editorLivePreviewField, false) ?? false;
    if (!host.enabled() || !livePreview || !file) return Decoration.none;
    const { text, codes, quiet } = parse(state);
    // A moment's look depends on the moments before it, as on the site.
    const moments = codes.filter(s => s.name === "moment");
    const looks = looksFor(moments.map(s => {
      const frame = get(s.args, "frame", 8)?.trim().toLowerCase();
      return { look: get(s.args, "look", 6)?.toLowerCase() ?? null, wide: !!frame && MOMENT_WIDE.includes(frame) };
    }), file.basename);
    const lookOf = new Map(moments.map((s, i) => [s.from, looks[i]]));
    const ranges: Range<Decoration>[] = [];
    for (const s of codes) {
      if (!isLiveBlock(s.name) || inRanges(quiet, s.from) || !standsAlone(text, s.from, s.to)) continue;
      try {
        const rendered = host.render(file, s, lookOf.get(s.from) ?? null);
        if (!rendered) continue;
        const key = `${file.path}|${rendered.version}|${rendered.theme}|${text.slice(s.from, s.to)}`;
        ranges.push(Decoration.replace({ widget: new LiveBlock(s.from, key, rendered, edit), block: true }).range(s.from, s.to));
      } catch (e) {
        console.error("hasib site: live block render", e);
      }
    }
    return Decoration.set(ranges, true);
  } catch (e) {
    console.error("hasib site: live blocks", e);
    return Decoration.none;
  }
}

/** Chips, thumbnails and ✎ buttons for the visible shortcodes that are not
 *  drawn as live blocks. Inline decorations only, so a ViewPlugin may
 *  provide them. Fail-safe like liveDecorations. */
function chipDecorations(view: EditorView, resolve: Resolver, edit: Editing, live: DecorationSet): DecorationSet {
  try {
    const file = view.state.field(editorInfoField, false)?.file ?? null;
    const drawn: { from: number; to: number }[] = [];
    live.between(0, view.state.doc.length, (from, to) => { drawn.push({ from, to }); });
    const isDrawn = (at: number) => drawn.some(d => at >= d.from && at < d.to);
    const all: Range<Decoration>[] = [];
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
    return Decoration.set(all, true);
  } catch (e) {
    console.error("hasib site: shortcode chips", e);
    return Decoration.none;
  }
}

export function shortcodeHighlighter(resolve: Resolver, edit: Editing, host: LiveHost): Extension {
  // Live blocks live in a StateField: block decorations from a ViewPlugin
  // throw in CodeMirror and the file fails to open. The field recomputes on
  // edits, on the refresh effect (setting, theme, assets, photo shapes),
  // and when the file or Live Preview/source mode changes under it.
  const liveField = StateField.define<DecorationSet>({
    create: state => liveDecorations(state, edit, host),
    update: (value, tr) => {
      const fileOf = (state: EditorState) => state.field(editorInfoField, false)?.file?.path ?? null;
      const previewOf = (state: EditorState) => state.field(editorLivePreviewField, false) ?? false;
      if (tr.docChanged
        || fileOf(tr.startState) !== fileOf(tr.state)
        || previewOf(tr.startState) !== previewOf(tr.state)
        || tr.effects.some(e => e.is(refreshLiveBlocks))) {
        return liveDecorations(tr.state, edit, host);
      }
      return value;
    },
    provide: field => [
      EditorView.decorations.from(field),
      // The cursor steps over a drawn block whole, and backspace takes it
      // whole, the way Obsidian treats its own embeds. Tap to change it;
      // source mode shows the text.
      EditorView.atomicRanges.of(view => view.state.field(field, false) ?? Decoration.none),
    ],
  });
  const chips = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      constructor(view: EditorView) {
        this.decorations = chipDecorations(view, resolve, edit, view.state.field(liveField, false) ?? Decoration.none);
      }
      update(u: ViewUpdate) {
        if (u.docChanged || u.viewportChanged
          || u.startState.field(liveField, false) !== u.state.field(liveField, false)
          || u.transactions.some(t => t.effects.some(e => e.is(refreshLiveBlocks)))) {
          this.decorations = chipDecorations(u.view, resolve, edit, u.state.field(liveField, false) ?? Decoration.none);
        }
      }
    },
    { decorations: v => v.decorations },
  );
  return [liveField, chips];
}
