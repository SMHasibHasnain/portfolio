// The preview page: a shell with the site's CSS and icons, loaded once, and the post inside it,
// swapped on every change (so the fonts and CSS aren't parsed again and the scroll stays put).
import { esc, Renderer, RenderInput } from "./render";
import { resolveChapterIds } from "./chapters";

export interface PostInput extends RenderInput {
  title: string;
  description: string;
  published: Date | null;
  section: string;
  draft: boolean;
  story?: string;
  place?: string;
  when?: string;
}

const EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

// Things only the preview needs: a missing photo, a block the preview can't draw, no page chrome.
const EXTRA = `
.hs-missing{border:2px dashed #c0392b;color:#c0392b;padding:18px;border-radius:8px;font:500 14px/1.4 system-ui;margin:1.4em 0;background:rgb(192 57 43/.06)}
.hs-other{border:1px dashed var(--rule-2,#bbb);padding:12px 14px;border-radius:8px;font:13px/1.4 var(--mono,monospace);color:var(--ink-3,#777);margin:1.4em 0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.hs-other b{color:var(--margin,#a33)}
main{padding-top:28px}
`;

/** The page with no post in it yet. */
export function shell(css: string, icons: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}${EXTRA}</style></head><body>${icons}<main id="main"></main>
<script>
// Links (and the photos, which link to themselves) stay put: this is a preview.
document.addEventListener("click", e => { const a = e.target.closest("a"); if (a && !(a.getAttribute("href") || "").startsWith("#")) e.preventDefault(); });
</script></body></html>`;
}

/** The article for one post. */
export function article(p: PostInput): string {
  const r = new Renderer(p);
  let body: string;
  try { body = r.body(); } catch (e) { body = `<div class="hs-missing">${esc(String(e))}</div>`; }
  const d = p.published;
  const date = d && !isNaN(+d) ? (p.lang === "bn" ? `${r.digits(d.getDate())} ${BN[d.getMonth()]} ${r.digits(d.getFullYear())}` : `${d.getDate()} ${EN[d.getMonth()]} ${d.getFullYear()}`) : "";
  const moments = body.includes(`class="leg `);
  const novel = (p.story ?? "").trim().toLowerCase() === "novel";
  // Story: novel in the preview, as on the site (_post.cshtml): the ## chapters
  // as a pill index under the description, and a reading time in the meta line.
  // Moment headings (class moment-h) are scenes inside chapters, not chapters.
  let chapterNav = "", chapterToc = "", meta = "";
  if (novel) {
    // Chapter ids are generated (prologue, chapter-1, …) unless the heading
    // carried an explicit {#id} — the same rule as the site, so the pills
    // jump to the headings below. Moment headings are scenes, not chapters.
    const found = [...body.matchAll(/<h2(?![^>]*class="[^"]*moment-h)([^>]*)>([\s\S]*?)<\/h2>/g)]
      .map(m => ({
        explicit: /\sid="([^"]+)"/.exec(m[1])?.[1],
        title: m[2].replace(/<[^>]+>/g, "").replace(/\{#[^}]*\}/g, "")
          .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').trim(),
      }))
      .filter(c => c.title);
    const ids = resolveChapterIds(found);
    let at = 0;
    body = body.replace(/<h2(?![^>]*class="[^"]*moment-h)([^>]*)>([\s\S]*?)<\/h2>/g,
      (m, attrs, inner) => {
        if (!inner.replace(/<[^>]+>/g, "").replace(/\{#[^}]*\}/g, "").trim()) return m;
        const id = ids[at++];
        const clean = inner.replace(/\s*\{#[^}]*\}\s*$/, "");
        return /\sid="/.test(attrs)
          ? `<h2${attrs.replace(/\sid="[^"]*"/, ` id="${id}"`)}>${clean}</h2>`
          : `<h2${attrs} id="${id}">${clean}</h2>`;
      });
    const chapters = found.map((c, i) => ({ id: ids[i], title: c.title }));
    if (chapters.length > 1) {
      const href = (c: { id: string }) => `#${esc(c.id)}`;
      chapterNav = `<nav class="chapter-nav" aria-label="${esc(r.T("novel.chapters"))}"><ol>${chapters.map(c => `<li><a href="${href(c)}">${esc(c.title)}</a></li>`).join("")}</ol></nav>`;
      // PC width hides the pills and shows the margin index, as on the site (_post.cshtml).
      chapterToc = `<nav class="toc" aria-label="${esc(r.T("novel.chapters"))}"><p class="toc-title">${esc(r.T("novel.chapters"))}</p><ol>${chapters.map(c => `<li class="toc-l2"><a href="${href(c)}">${esc(c.title)}</a></li>`).join("")}</ol></nav>`;
    }
  }
  // The meta line, as on the site (_post.cshtml): shown for a novel, for a
  // post without moments, or when Place/When is set; reading time only for
  // a novel or a post without moments (a trip in moments is looked at).
  if (novel || !moments || p.place || p.when) {
    const timed = novel || !moments;
    // Captions and credits aren't reading: drop figcaptions before counting.
    const words = body.replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<figcaption[\s\S]*?<\/figcaption>/g, " ")
      .replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    const wpm = parseInt(r.T("wordsPerMinute"), 10) || 200;
    const minutes = Math.max(1, Math.round(words / wpm));
    meta = `<p class="post-meta">${timed ? `<span>${r.digits(minutes)} ${esc(r.T("min"))}</span>` : ""}${p.place ? `<span class="post-place"><svg class="i" aria-hidden="true"><use href="#i-pin"/></svg>${esc(p.place)}</span>` : ""}${p.when ? `<span>${esc(p.when)}</span>` : ""}</p>`;
  }
  return `<article class="sheet post post--${esc(p.section)}${moments ? " post--moments" : ""}${novel ? " post--novel" : ""}" lang="${p.lang}">
<aside class="sheet-margin">${chapterToc}</aside>
<div class="sheet-main"><header class="post-head">
<p class="kicker"><span class="cat cat--${esc(p.section)}">${esc(r.T("sec." + p.section))}</span>${p.draft ? ` <span class="pill pill--draft">${esc(r.T("post.draft"))}</span>` : ""}</p>
<h1>${esc(p.title)}</h1>
${date ? `<p class="post-date"><time>${date}</time></p>` : ""}
${p.description ? `<p class="post-desc">${esc(p.description)}</p>` : ""}
${chapterNav}${meta}
</header>
<div class="prose">${body}</div></div></article>`;
}

/** The labels the stylesheets draw (Lang.StyleText): "css.*" strings as --t-* properties. */
export function styleText(strings: Record<string, string>): string {
  const css = (s: string) => '"' + [...s].map(c => (c === "\\" ? "\\\\" : c === '"' ? '\\"' : c === "<" ? "\\3c " : c === "\n" ? "\\a " : c)).join("") + '"';
  return ":root{" + Object.entries(strings).filter(([k]) => k.startsWith("css.")).map(([k, v]) => `--t-${k.slice(4)}:${css(String(v))}`).join(";") + "}";
}

/** A pane that couldn't draw says why, instead of staying blank. */
export function paneError(el: HTMLElement, e: unknown) {
  console.error("hasib site", e);
  el.createDiv({ cls: "hs-hint is-warn", text: `hasib site couldn't draw this: ${(e as Error)?.message ?? e}` });
}
