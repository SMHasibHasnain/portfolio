// Live blocks in the editor: a shortcode standing alone in a post is
// drawn as the thing itself — the site's HTML in a shadow root, dressed by the
// site's own CSS — instead of its <?! … ?> text. This file is the pure part:
// which blocks are drawn, when one stands alone, and how the site's stylesheet
// is bent to live inside a shadow root without leaking into Obsidian.
// editor.ts holds the CodeMirror widget; main.ts loads the CSS and renders.

/** Every block the site knows, drawn live when it stands alone: photo
 *  layouts, moment, and all 61 catalog blocks except keys (below). Embeds
 *  draw as their poster/facade — the renderer never emits a live player —
 *  and video/audio keep preload="none" with pointer events off in the
 *  scoped CSS, so nothing loads or plays in the editor; tap edits instead.
 *  No pullquote/callout block exists on the site; quote and tldr are the
 *  nearest things. Keep in step with catalog BLOCK_GROUPS — the test
 *  accounts for every catalog block. */
export const LIVE_BLOCKS = new Set([
  // photo layouts and moment (not catalog blocks)
  "photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story",
  "moment",
  // writing
  "tldr", "timeline", "steps", "proscons", "stats", "elevation", "receipt", "phone", "glossary",
  "flashcard", "ticket", "messages", "quote", "divider",
  // code & backend
  "endpoint", "http", "tests", "tree", "dbtable", "diff", "bench", "error", "commit", "adr",
  // research & AI (sparkline only reaches here standing alone; inline in a
  // sentence it keeps its chip, like everything else)
  "model", "results", "confusion", "sparkline", "chat", "prompt", "hypothesis",
  // objects
  "browser", "terminal", "spec", "folder", "poster", "lab", "paperpage",
  // media cards
  "movie", "book", "album", "podcast", "place", "certificate", "event", "app", "game",
  // social
  "social", "comments",
  // embeds (poster/facade only, never a live player)
  "yt", "spotify", "map", "pen", "figma", "frame", "video", "audio", "pdf", "repo", "linkcard",
]);

/** Catalog blocks that never draw live, with why. Everything else in
 *  BLOCK_GROUPS must be in LIVE_BLOCKS (the test checks). */
export const INLINE_ONLY: Record<string, string> = {
  keys: "a keyboard shortcut inside a sentence; a block widget would break the line it sits in",
};

export const isLiveBlock = (name: string) => LIVE_BLOCKS.has(name);

/** A shortcode is drawn only when it stands alone: nothing but whitespace
 *  before it on its first line and after it on its last. Inline in a sentence
 *  (or half-typed beside other text) it keeps its chip. */
export function standsAlone(text: string, from: number, to: number): boolean {
  const lineStart = text.lastIndexOf("\n", from - 1) + 1;
  if (text.slice(lineStart, from).trim()) return false;
  const lineEnd = text.indexOf("\n", to);
  return !text.slice(to, lineEnd < 0 ? undefined : lineEnd).trim();
}

/** Ranges a live block must not be drawn in: the front matter and code fences,
 *  where a shortcode is being talked about, not used. */
export function quietRanges(text: string): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  const fm = /^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/.exec(text);
  if (fm) out.push({ from: 0, to: fm[0].length });
  let fence: { mark: string; from: number } | null = null;
  let pos = 0;
  for (const line of text.split("\n")) {
    const m = /^\s*(```+|~~~+)/.exec(line);
    if (m) {
      if (!fence) fence = { mark: m[1][0], from: pos };
      else if (m[1][0] === fence.mark) { out.push({ from: fence.from, to: pos + line.length }); fence = null; }
    }
    pos += line.length + 1;
  }
  if (fence) out.push({ from: fence.from, to: text.length });
  return out;
}

export const inRanges = (ranges: { from: number; to: number }[], at: number) =>
  ranges.some(r => at >= r.from && at < r.to);

/**
 * The site's CSS, scoped for a shadow root. The widget host carries the
 * attributes the site puts on <html> (lang, data-theme, data-section), so:
 *   :root / html            -> :host
 *   html[lang="bn"]         -> :host([lang="bn"])
 *   [data-theme="dark"] …   -> :host([data-theme="dark"]) …
 *   body                    -> .hs-live-root (the wrapper inside the shadow)
 * Everything else is already class-scoped by the site, and the shadow root
 * keeps it from touching Obsidian. The overrides at the end undo the page
 * chrome the blocks don't want (the dotted paper backdrop is body::before,
 * position:fixed — inside the editor that would paint over everything; and
 * body is min-height:100vh, a full page — left alone, every block would sit
 * on a screen-tall sheet of dotted paper). The site also spaces blocks from
 * the text above them (.blk margin-top:1.8em, .ph 2.4em, .leg 4.2em,
 * .blk-rule 2.6em, a dossier frame 3.6em) — in the editor the widget's own
 * small margin does that, so the drawn block's outer top/bottom margins are
 * zeroed. Its inner padding is NOT touched: that is the card's own design
 * (zeroing it put the tldr/glossary label on the card's border).
 * The root's paper background goes transparent too: any spacing that
 * remains then shows the editor's own background instead of a dotted band,
 * and the text stays readable because the host's data-theme follows
 * Obsidian's theme, so the site's --ink is dark-on-light or light-on-dark
 * exactly as the editor around it.
 */
export function scopeSiteCss(css: string): string {
  const scoped = css
    .replace(/:root(?=[\s,{:.[])/g, ":host")
    .replace(/(?<![-\w.])html(\[[^\]]*\])?(?![-\w])/g, (_m, attr) => (attr ? `:host(${attr})` : ":host"))
    .replace(/(?<!\()\[(data-(?:theme|section)="[^"]*")\]/g, ":host([$1])")
    .replace(/(?<![-\w.])body(?![-\w])/g, ".hs-live-root");
  return scoped + `
:host{display:block;contain:content;height:auto;min-height:0}
.hs-live-root{font:400 17px/1.65 var(--sans);color:var(--ink);-webkit-font-smoothing:antialiased;height:auto;min-height:0!important;display:block}
.hs-live-root::before{display:none!important}
.hs-live-root{margin:0;padding:0;background:transparent!important;background-image:none!important}
.hs-live-root .prose{margin:0;padding:0}
.hs-live-root .prose>*{margin-top:0!important;margin-bottom:0!important}
.hs-live-root .prose>:is(.leg,.moment,.blk,.ph,figure,.blk-rule){margin-top:0!important;margin-bottom:0!important}
.hs-live-root .moment-head{margin-top:0;padding-top:0}
.hs-live-root .blk-quote{padding-top:14px}
.hs-live-root img{max-width:100%}
.hs-live-root a{pointer-events:none}
.hs-live-root .prose>*{max-width:100%}
.hs-live-root pre,.hs-live-root .blk-results,.hs-live-root .blk-confusion,.hs-live-root .blk-db{overflow-x:auto;max-width:100%}
.hs-live-root table{max-width:100%}
.hs-live-root video,.hs-live-root audio,.hs-live-root iframe{pointer-events:none;max-width:100%}
.hs-missing{border:2px dashed #c0392b;color:#c0392b;padding:18px;border-radius:8px;font:500 14px/1.4 system-ui;margin:1.4em 0;background:rgb(192 57 43/.06)}
`;
}

/** Every @font-face in the site's fonts.css (live blocks use the handwriting
 *  fonts the editor text doesn't), addresses rewritten into the vault.
 *  Injected at document level: @font-face inside a shadow root is unreliable. */
export function allFontCss(fontsCss: string, resourcePath: (sitePath: string) => string | null): string {
  const rules: string[] = [];
  for (const block of fontsCss.match(/@font-face\s*\{[^}]*\}/g) ?? []) {
    let missing = false;
    const rule = block.replace(/url\((["']?)\/([^)"']+)\1\)/g, (_m, _q, sitePath: string) => {
      const url = resourcePath(sitePath);
      if (!url) { missing = true; return "url()"; }
      return `url("${url.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
    });
    if (!missing) rules.push(rule);
  }
  return rules.join("\n");
}
