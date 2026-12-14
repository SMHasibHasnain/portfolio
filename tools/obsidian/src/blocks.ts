// The rest of the site's blocks, for the preview: a port of src/Blocks (EmbedBlocks, MediaBlocks,
// SocialBlocks, Objects, CodeBlocks, ResearchBlocks). Keep in step when those change.
// Embeds show their poster and play button, as the site does before a click; nothing loads from YouTube or Spotify
// except the YouTube poster image.
import { marked } from "marked";
import { Arg, get, sections, splitPipe } from "./shortcodes";

export interface BlockContext {
  T: (key: string) => string;
  author: string;
}

// ------------------------------------------------------------------ Kit
const esc = (s: string | null | undefined) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v: number) => String(Number(v.toFixed(2)));
const icon = (id: string, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const link = (href: string | undefined, inner: string, cls?: string) => (href ? `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ""}>${inner}</a>` : inner);

function dedent(s: string): string {
  const lines = s.replace(/\r/g, "").split("\n");
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.length - l.trimStart().length), 999);
  return lines.map(l => (l.length >= indent ? l.slice(indent) : l.trimStart())).join("\n");
}
function trim(s: string): string {
  const lines = s.replace(/\r/g, "").split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return dedent(lines.join("\n"));
}
const prose = (md: string | undefined) => (md && md.trim() ? (marked.parse(dedent(md), { async: false, gfm: true }) as string).trim() : "");
function inline(md: string | undefined): string {
  const html = prose(md);
  return html.startsWith("<p>") && html.endsWith("</p>") && html.indexOf("<p>", 1) < 0 ? html.slice(3, -4) : html;
}
const nonEmpty = (c: string) => c.replace(/\r/g, "").split("\n").map(l => l.trimEnd()).filter(l => l.trim());
const FACT = /^\s*([^:\n]{1,40}?)\s*:\s+(.*)$/;
const facts = (c: string): [string, string][] => nonEmpty(c).map(l => { const m = FACT.exec(l); return m ? [m[1].trim(), m[2].trim()] : ["", l.trim()]; });
const looksLikeFacts = (c: string) => { const l = nonEmpty(c); return l.length > 0 && l.every(x => FACT.test(x) && !x.trimStart().startsWith("- ")); };
const dl = (f: [string, string][], cls = "facts") => `<dl class="${cls}">` + f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${inline(v)}</dd></div>`).join("") + "</dl>";
const code = (text: string, lang = "plaintext") => `<pre class="blk-code"><code class="language-${esc(lang)}">${esc(trim(text))}</code></pre>`;
const list = (a: Arg[], key: string) => (get(a, key) ?? "").split(";").map(s => s.trim()).filter(Boolean);
const tryNum = (s: string): number | null => { const v = parseFloat(s.replace(/,/g, "").replace(/[%x×]+$/, "").trim()); return isNaN(v) ? null : v; };
const numArg = (a: Arg[], key: string) => { const v = get(a, key); return v === undefined ? null : tryNum(v); };
const heads = (c: string) => sections(c).filter(s => s.head !== null) as { head: string; body: string }[];

/** Kit.Hash: the site's stable number from a string (int arithmetic that wraps, then made positive). */
export function hash(s: string): number {
  let h = 23;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
const hue = (t: string) => hash(t) % 360;

// ------------------------------------------------------------------ pieces
function facade(kind: string, title: string, ratio: string, poster: string, label: string, caption: string | undefined, via: string, x: BlockContext) {
  return `<div class="blk blk-embed embed--${kind}" style="--ratio:${esc(ratio)}">`
    + `<div class="embed-stage">${poster}<a class="embed-go" href="#"><span class="embed-play" aria-hidden="true">${icon("i-play")}</span><span class="embed-label">${esc(label)}</span></a></div>`
    + `<p class="embed-cap">${caption ? `<span>${inline(caption)}</span>` : ""}<span class="embed-via">${esc(x.T("block.embed-loads-from").replace("{via}", via))} · <a href="#">${esc(x.T("block.open"))}</a></span></p></div>`;
}

function cover(image: string | undefined, title: string, sub: string, cls: string, alt = "") {
  return !image
    ? `<div class="${cls} md-standin" style="--h:${hue(title)}" aria-hidden="true"><span class="md-standin-t">${esc(title)}</span>${sub ? `<span class="md-standin-s">${esc(sub)}</span>` : ""}</div>`
    : `<img class="${cls}" src="${esc(image)}" alt="${esc(alt || title)}" loading="lazy">`;
}

function stars(rating: string | undefined, x: BlockContext) {
  if (!rating) return "";
  const p = rating.split("/");
  const v = tryNum(p[0]);
  if (v === null) return "";
  const o = p.length > 1 ? tryNum(p[1]) : null;
  const five = Math.round(v / (o && o > 0 ? o : 5) * 5 * 2) / 2;
  let s = `<span class="md-stars" role="img" aria-label="${esc(rating)} ${x.T("block.stars")}">`;
  for (let i = 1; i <= 5; i++) s += five >= i ? `<i class="on">★</i>` : five >= i - 0.5 ? `<i class="half">★</i>` : "<i>★</i>";
  return s + "</span>";
}
const meta = (...bits: (string | undefined)[]) => bits.filter(b => b && b.trim()).map(b => `<span>${esc(b)}</span>`).join(`<span class="md-dot" aria-hidden="true">·</span>`);
const note = (c: string) => (c.trim() ? `<div class="md-note blk-prose">${prose(c)}</div>` : "");

const PLATFORMS: Record<string, [string, string, string, string]> = {
  x: ["x", "X", "b-x", "micro"], twitter: ["x", "X", "b-x", "micro"], threads: ["threads", "Threads", "b-threads", "micro"],
  bluesky: ["bluesky", "Bluesky", "b-bluesky", "micro"], mastodon: ["mastodon", "Mastodon", "b-mastodon", "micro"],
  facebook: ["facebook", "Facebook", "b-facebook", "feed"], linkedin: ["linkedin", "LinkedIn", "b-linkedin", "feed"],
  reddit: ["reddit", "Reddit", "b-reddit", "reddit"], instagram: ["instagram", "Instagram", "b-instagram", "photo"],
  youtube: ["youtube", "YouTube", "b-youtube", "thread"], github: ["github", "GitHub", "b-github", "thread"],
  hackernews: ["hackernews", "Hacker News", "b-ycombinator", "thread"], devto: ["devto", "DEV", "b-devdotto", "thread"],
  discord: ["discord", "Discord", "b-discord", "thread"], stackoverflow: ["stackoverflow", "Stack Overflow", "b-stackoverflow", "thread"],
  blog: ["blog", "", "i-chat", "thread"],
};
const platform = (k?: string) => { const [key, name, ic, layout] = PLATFORMS[(k ?? "blog").toLowerCase()] ?? PLATFORMS.blog; return { key, name, icon: ic, layout }; };
const avatar = (img: string | undefined, name: string, cls = "so-avatar") => (!img
  ? `<span class="${cls} so-avatar--letter" style="--h:${hue(name)}" aria-hidden="true">${esc(name ? name[0].toUpperCase() : "?")}</span>`
  : `<img class="${cls}" src="${esc(img)}" alt="" loading="lazy">`);
function count(v?: string) {
  if (!v) return esc(v);
  const n = Number(v);
  if (isNaN(n)) return esc(v);
  return n >= 1e6 ? num(Math.round(n / 1e5) / 10) + "M" : n >= 1e4 ? num(Math.round(n / 1000)) + "K" : n >= 1000 ? num(Math.round(n / 100) / 10) + "K" : num(n);
}
const stat = (ic: string, v: string | undefined, label: string) => (!v ? "" : `<span class="so-stat" title="${esc(label)}">${icon(ic)}<span>${count(v)}</span><span class="sr"> ${esc(label)}</span></span>`);
const verified = (on: boolean, label: string) => (on ? `<svg class="so-check" viewBox="0 0 24 24" aria-label="${esc(label)}"><path d="M12 2l2.4 2.1 3.2-.4.9 3.1 2.9 1.5-1 3.1 1 3.1-2.9 1.5-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.9-1.5 1-3.1-1-3.1 2.9-1.5.9-3.1 3.2.4z"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2"/></svg>` : "");

const LANG_COLOR: Record<string, string> = {
  "c#": "#178600", typescript: "#3178c6", javascript: "#f1e05a", python: "#3572A5", go: "#00ADD8", rust: "#dea584",
  java: "#b07219", php: "#4F5D95", html: "#e34c26", css: "#563d7c", "jupyter notebook": "#DA5B0B",
};

// ------------------------------------------------------------------ the blocks
export function renderBlock(name: string, a: Arg[], content: string | null, x: BlockContext): string | null {
  const c = content ?? "";
  const T = x.T;
  switch (name) {
    // ---- embeds
    case "yt": {
      const raw = get(a, "id", 0) ?? get(a, "url") ?? "";
      const m = /(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})|^([\w-]{11})$/.exec(raw);
      const id = m ? m[1] ?? m[2] : raw;
      const title = get(a, "title") ?? T("block.youtube-video");
      return facade("youtube", title, get(a, "ratio") ?? "16 / 9", `<img class="embed-poster" src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy">`, title, get(a, "caption"), "YouTube", x);
    }
    case "spotify": {
      const url = get(a, "url", 0) ?? "";
      const m = /open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|episode|show)\/(\w+)/.exec(url);
      const kind = m ? m[1] : "track";
      const title = get(a, "title") ?? "Spotify";
      const poster = `<div class="embed-poster spotify-poster" aria-hidden="true">${icon("b-spotify", "m")}<span class="sp-text"><b>${esc(title)}</b><span>${esc(get(a, "artist") ?? kind)}</span></span></div>`;
      return facade("spotify", title, get(a, "ratio") ?? (kind === "track" || kind === "episode" ? "5 / 1" : "5 / 3"), poster, title, get(a, "caption"), "Spotify", x);
    }
    case "map": {
      const title = get(a, "title") ?? get(a, "q", 0) ?? "Map";
      const via = numArg(a, "lat") !== null && numArg(a, "lon") !== null ? "OpenStreetMap" : "Google Maps";
      return facade("map", title, get(a, "ratio") ?? "16 / 9", `<div class="embed-poster map-poster" aria-hidden="true"><span class="map-pin">${icon("i-pin")}</span></div>`, title, get(a, "caption"), via, x);
    }
    case "pen": {
      const title = get(a, "title") ?? "CodePen";
      return facade("codepen", title, get(a, "ratio") ?? "16 / 10", `<div class="embed-poster code-poster" aria-hidden="true">${icon("b-codepen", "m")}<code>&lt;/&gt;</code></div>`, title, get(a, "caption"), "CodePen", x);
    }
    case "figma": {
      const title = get(a, "title") ?? "Figma";
      return facade("figma", title, get(a, "ratio") ?? "16 / 10", `<div class="embed-poster figma-poster" aria-hidden="true">${icon("b-figma", "m")}</div>`, title, get(a, "caption"), "Figma", x);
    }
    case "frame": {
      const src = get(a, "src", 0) ?? "";
      let host = src;
      try { host = new URL(src).host; } catch { /* keep as written */ }
      const title = get(a, "title") ?? src;
      return facade("frame", title, get(a, "ratio") ?? "16 / 10", `<div class="embed-poster frame-poster" aria-hidden="true"><span class="dots"><i></i><i></i><i></i></span><code>${esc(host)}</code></div>`, title, get(a, "caption"), get(a, "via") ?? host, x);
    }
    case "video": {
      const poster = get(a, "poster");
      return `<div class="blk blk-video"><video src="${esc(get(a, "src", 0))}"${poster ? ` poster="${esc(poster)}"` : ""} controls preload="none"></video>` + (get(a, "caption") ? `<p class="embed-cap"><span>${inline(get(a, "caption"))}</span></p>` : "") + "</div>";
    }
    case "audio": {
      const title = get(a, "title") ?? T("block.listen");
      return `<div class="blk blk-audio" style="--h:${hue(title)}"><div class="tape" aria-hidden="true"><i></i><i></i></div><div class="audio-main"><p class="audio-title">${esc(title)}</p>`
        + (get(a, "by") ? `<p class="md-meta">${esc(get(a, "by"))}</p>` : "") + `<audio controls preload="none"></audio></div></div>`;
    }
    case "pdf": {
      const src = get(a, "src", 0) ?? "";
      const title = get(a, "title") ?? src.split("/").pop() ?? "";
      return `<div class="blk blk-pdf"><div class="pdf-bar"><span class="pdf-tag">PDF</span><span class="pdf-title">${esc(title)}</span>`
        + (get(a, "pages") ? `<span class="pdf-pages">${esc(get(a, "pages"))} ${T("block.pages")}</span>` : "")
        + `<a class="pdf-dl" href="#">${icon("i-download")}${T("block.download")}</a></div><div class="pdf-view" style="display:grid;place-items:center;min-height:200px;color:var(--ink-3)">${esc(src)}</div></div>`;
    }
    case "repo": {
      const repo = get(a, "repo", 0) ?? "owner/name";
      const [owner, rname = ""] = repo.split(/\/(.*)/s);
      const lang = get(a, "lang") ?? "";
      let s = `<div class="blk blk-repo"><p class="repo-name">${icon("b-github", "m")}<a href="#"><span>${esc(owner)}/</span><b>${esc(rname)}</b></a><span class="repo-vis">${esc(get(a, "visibility") ?? "Public")}</span></p>`;
      if (c.trim()) s += `<p class="repo-desc">${inline(c.trim())}</p>`;
      const topics = list(a, "topics");
      if (topics.length) s += `<p class="repo-topics">${topics.map(t => `<span>${esc(t)}</span>`).join("")}</p>`;
      s += `<p class="repo-stats">`;
      if (lang) s += `<span><i class="repo-dot" style="background:${LANG_COLOR[lang.toLowerCase()] ?? "#8f877a"}"></i>${esc(lang)}</span>`;
      s += stat("i-star", get(a, "stars"), "stars") + stat("i-fork", get(a, "forks"), "forks");
      if (get(a, "updated")) s += `<span>${T("block.updated")} ${esc(get(a, "updated"))}</span>`;
      return s + "</p></div>";
    }
    case "linkcard": {
      const url = get(a, "url", 0) ?? "#";
      let host = url;
      try { host = new URL(url).host.replace("www.", ""); } catch { /* keep */ }
      const img = get(a, "image") ? `<img class="lc-img" src="${esc(get(a, "image"))}" alt="" loading="lazy">` : `<span class="lc-img lc-img--none" style="--h:${hue(host)}" aria-hidden="true">${icon("i-link")}</span>`;
      return `<a class="blk blk-linkcard" href="#"><span class="lc-text"><span class="lc-site">${esc(get(a, "site") ?? host)}</span><span class="lc-title">${esc(get(a, "title") ?? host)}</span>`
        + (c.trim() ? `<span class="lc-desc">${esc(c.trim())}</span>` : "") + `<span class="lc-url">${esc(host)}</span></span>${img}</a>`;
    }

    // ---- media
    case "movie": {
      const title = get(a, "title", 0) ?? "";
      const kind = get(a, "kind") ?? "film";
      const kindLabel = kind === "series" ? T("block.series") : kind === "anime" ? "anime" : kind === "documentary" ? T("block.documentary") : kind === "short" ? T("block.short-film") : T("block.film");
      let s = `<div class="blk blk-movie" style="--h:${hue(title)}"><div class="mv-poster-wrap">${cover(get(a, "poster"), title, get(a, "year") ?? "", "mv-poster")}</div>`;
      s += `<div class="mv-info"><p class="mv-kind"><span class="mv-ticket">${esc(kindLabel)}</span>${get(a, "watched") ? `<span class="mv-watched">${T("block.watched")} ${esc(get(a, "watched"))}</span>` : ""}</p>`;
      s += `<p class="mv-title">${link(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "year"), get(a, "runtime"), get(a, "genre"), get(a, "seasons"))}</p>`;
      if (get(a, "director")) s += `<p class="mv-credit"><span>${T("block.directed-by")}</span> ${esc(get(a, "director"))}</p>`;
      if (get(a, "cast")) s += `<p class="mv-credit"><span>${T("block.with")}</span> ${esc(get(a, "cast"))}</p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "book": {
      const title = get(a, "title", 0) ?? "";
      const status = get(a, "status") ?? "read";
      const label = status === "reading" ? T("block.reading-now") : status === "want" ? T("block.want-to-read") : status === "dropped" ? T("block.put-down") : T("block.read");
      let s = `<div class="blk blk-book"><div class="bk-cover-wrap">${cover(get(a, "cover"), title, get(a, "author") ?? "", "bk-cover")}</div><div class="bk-info">`;
      s += `<p class="bk-status bk-status--${esc(status)}">${esc(label)}</p><p class="bk-title">${link(get(a, "link"), esc(title))}</p>`;
      s += `<p class="md-meta">${meta(get(a, "author"), get(a, "year"), get(a, "pages") ? get(a, "pages") + " " + T("block.pages") : undefined)}</p>`;
      const prog = numArg(a, "progress");
      if (prog !== null) s += `<p class="bk-progress"><span style="width:${num(Math.min(100, Math.max(0, prog)))}%"></span><em>${num(prog)}%</em></p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "album": {
      const title = get(a, "title", 0) ?? "";
      let s = `<div class="blk blk-album" style="--h:${hue(title)}"><div class="al-deck"><div class="al-vinyl" aria-hidden="true"><span class="al-label"></span></div>${cover(get(a, "cover"), title, get(a, "artist") ?? "", "al-cover")}</div>`;
      s += `<div class="al-info"><p class="al-now">${T("block.on-repeat")}</p><p class="al-title">${link(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "artist"), get(a, "year"), get(a, "genre"))}</p>`;
      if (get(a, "track")) s += `<p class="al-track"><span aria-hidden="true">♪</span> ${esc(get(a, "track"))}</p>`;
      return s + note(c) + "</div></div>";
    }
    case "podcast": {
      const show = get(a, "show", 0) ?? "";
      let s = `<div class="blk blk-podcast" style="--h:${hue(show)}">${cover(get(a, "cover"), show, "", "pc-cover")}<div class="pc-info"><p class="pc-show">${esc(show)}</p><p class="pc-ep">${link(get(a, "link"), esc(get(a, "episode") ?? ""))}</p><p class="pc-wave" aria-hidden="true">`;
      const seed = hash(show + (get(a, "episode") ?? ""));
      for (let i = 0; i < 48; i++) s += `<i style="height:${Math.min(100, 18 + ((seed >> (i % 24)) & 7) * 9 + i * 37 % 19)}%"></i>`;
      return s + `</p><p class="md-meta">${meta(get(a, "host"), get(a, "length"), get(a, "date"))}</p>` + note(c) + "</div></div>";
    }
    case "place": {
      const name = get(a, "name", 0) ?? "";
      return `<div class="blk blk-postcard" style="--h:${hue(name)}"><div class="post-front">${cover(get(a, "photo"), name, get(a, "where") ?? "", "post-photo", get(a, "alt") ?? "")}<span class="post-greet">${esc(T("block.greetings-from"))} <b>${esc(name)}</b></span></div>`
        + `<div class="post-back"><div class="post-msg blk-prose">${prose(c)}</div><div class="post-addr"><span class="post-stamp" aria-hidden="true">${icon("i-pin")}</span><span class="post-mark" aria-hidden="true">${esc(get(a, "date") ?? "")}</span>`
        + `<p>${link(get(a, "map"), esc(get(a, "where") ?? name))}</p></div></div></div>`;
    }
    case "certificate": {
      let s = `<div class="blk blk-cert"><div class="cert-inner"><p class="cert-kicker">${esc(get(a, "kind") ?? T("block.certificate-of-completion"))}</p><p class="cert-title">${esc(get(a, "title", 0) ?? "")}</p><p class="cert-to">${esc(get(a, "to") ?? x.author)}</p>`;
      s += note(c) + `<div class="cert-foot"><span>${esc(get(a, "issuer") ?? "")}</span><span class="cert-seal" aria-hidden="true">★</span><span>${esc(get(a, "date") ?? "")}</span></div>`;
      if (get(a, "link")) s += `<p class="cert-verify"><a href="#">${T("block.verify")}${get(a, "id") ? " · " + esc(get(a, "id")) : ""}</a></p>`;
      return s + "</div></div>";
    }
    case "event": {
      const name = get(a, "name", 0) ?? "";
      let s = `<div class="blk blk-event" style="--h:${hue(name)}"><div class="ev-main"><p class="ev-kind">${esc(get(a, "kind") ?? T("block.admit-one"))}</p><p class="ev-name">${link(get(a, "link"), esc(name))}</p><p class="md-meta">${meta(get(a, "date"), get(a, "place"))}</p>` + note(c) + `</div><div class="ev-stub">`;
      if (get(a, "role")) s += `<p><span>${T("block.role")}</span>${esc(get(a, "role"))}</p>`;
      if (get(a, "result")) s += `<p class="ev-result"><span>${T("block.result")}</span>${esc(get(a, "result"))}</p>`;
      return s + `<p class="ev-no">№ ${hash(name) % 90000 + 10000}</p></div></div>`;
    }
    case "app": {
      const name = get(a, "name", 0) ?? "";
      const ic = !get(a, "icon") ? `<span class="app-icon app-icon--letter" style="--h:${hue(name)}" aria-hidden="true">${esc(name ? name[0] : "?")}</span>` : `<img class="app-icon" src="${esc(get(a, "icon"))}" alt="" loading="lazy">`;
      return `<div class="blk blk-app">${ic}<div class="app-info"><p class="app-name">${esc(name)}</p><p class="md-meta">${meta(get(a, "platform"), get(a, "category"))}</p>${note(c)}</div>`
        + (get(a, "link") ? `<a class="app-get" href="#">${esc(get(a, "price") ?? T("block.get"))}</a>` : "") + "</div>";
    }
    case "game": {
      const title = get(a, "title", 0) ?? "";
      let s = `<div class="blk blk-game" style="--h:${hue(title)}"><div class="gm-cart">${cover(get(a, "cover"), title, get(a, "platform") ?? "", "gm-cover")}</div><div class="gm-info"><p class="gm-press">${T("block.press-start")}</p><p class="gm-title">${link(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "studio"), get(a, "year"), get(a, "platform"))}</p>`;
      if (get(a, "hours")) s += `<p class="gm-hours">⏱ ${esc(get(a, "hours"))} ${T("block.hours-played")}</p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "phone": {
      const cap = get(a, "caption") ?? c.trim();
      return `<div class="blk blk-phone"><div class="phone-body"><span class="phone-notch" aria-hidden="true"></span><img src="${esc(get(a, "image", 0))}" alt="${esc(get(a, "alt"))}" loading="lazy"></div>` + (cap ? `<p class="phone-cap">${inline(cap)}</p>` : "") + "</div>";
    }

    // ---- social
    case "social": {
      const p = platform(get(a, "platform", 0));
      const name = get(a, "name") ?? x.author;
      const handle = get(a, "handle") ?? "";
      const when = link(get(a, "link") ? "#" : undefined, esc(get(a, "date") ?? ""), "so-date");
      const body = prose(c);
      const image = get(a, "image");
      const img = image ? `<img class="so-media" src="${esc(image)}" alt="${esc(get(a, "alt") ?? "")}" loading="lazy">` : "";
      const brand = `<span class="so-brand" title="${esc(p.name)}">${icon(p.icon, "m")}</span>`;
      const ver = verified(get(a, "verified") === "true", T("block.verified"));
      const shown = handle ? handle.replace(/^@+/, "") : name;
      let s = `<div class="blk blk-social so--${p.key} so-layout--${p.layout}">`;
      if (p.layout === "reddit") {
        s += `<div class="rd-votes" aria-label="${T("block.score")}">${icon("i-up")}<b>${count(get(a, "score") ?? get(a, "likes") ?? "")}</b>${icon("i-up", "i rd-down")}</div><div class="rd-main">`;
        s += `<p class="rd-meta">${brand}<b>r/${esc(get(a, "sub") ?? "programming")}</b><span>· u/${esc(handle ? handle.replace(/^@+/, "").replace("u/", "") : name)}</span><span>· ${when}</span></p>`;
        if (get(a, "title")) s += `<p class="rd-title">${esc(get(a, "title"))}</p>`;
        s += `<div class="so-text blk-prose">${body}</div>${img}<p class="so-actions">${stat("i-chat", get(a, "comments") ?? get(a, "replies"), T("block.comments"))}${stat("i-share", get(a, "shares"), T("block.shares"))}</p></div>`;
      } else if (p.layout === "photo") {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name)}<b>${esc(shown)}</b>${ver}${brand}</div>`;
        s += image ? img : `<div class="so-media so-media--empty" style="--h:${hue(name + c)}"></div>`;
        s += `<p class="so-actions">${stat("i-heart", get(a, "likes"), T("block.likes"))}${stat("i-chat", get(a, "comments") ?? get(a, "replies"), T("block.comments"))}<span class="so-save">${icon("i-bookmark")}</span></p>`;
        s += `<div class="so-text blk-prose"><b>${esc(shown)}</b> ${inline(c)}</div><p class="so-foot">${when}</p>`;
      } else if (p.layout === "feed") {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name)}<div class="so-who"><b>${esc(name)}${ver}</b>`;
        if (get(a, "role")) s += `<span class="so-role">${esc(get(a, "role"))}</span>`;
        s += `<span class="so-sub">${when}</span></div>${brand}</div><div class="so-text blk-prose">${body}</div>${img}`;
        const likes = get(a, "likes") ?? "", comments = get(a, "comments") ?? get(a, "replies") ?? "", shares = get(a, "reposts") ?? get(a, "shares") ?? "";
        s += `<p class="so-counts">`;
        if (likes) s += `<span class="so-reacts" aria-hidden="true"><i class="r-like">👍</i><i class="r-love">❤</i></span><span>${count(likes)}</span>`;
        s += `<span class="so-right">`;
        if (comments) s += `<span>${count(comments)} ${T("block.comments")}</span>`;
        if (shares) s += `<span>${count(shares)} ${p.key === "linkedin" ? T("block.reposts") : T("block.shares")}</span>`;
        s += `</span></p><p class="so-bar" aria-hidden="true"><span>${icon("i-heart")}${T("block.like")}</span><span>${icon("i-chat")}${T("block.comment")}</span><span>${icon(p.key === "linkedin" ? "i-repeat" : "i-share")}${p.key === "linkedin" ? T("block.repost") : T("block.share")}</span></p>`;
      } else {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name)}<div class="so-who"><b>${esc(name)}${ver}</b><span class="so-sub">${esc(handle)}</span></div>${brand}</div>`;
        s += `<div class="so-text blk-prose">${body}</div>${img}<p class="so-foot">${when}</p>`;
        s += `<p class="so-actions">${stat("i-chat", get(a, "replies"), T("block.replies"))}${stat("i-repeat", get(a, "reposts"), T("block.reposts"))}${stat("i-heart", get(a, "likes"), T("block.likes"))}${stat("i-eye", get(a, "views"), T("block.views"))}</p>`;
      }
      return s + "</div>";
    }
    case "comments": {
      const p = platform(get(a, "platform", 0));
      let s = `<div class="blk blk-comments so--${p.key}"><p class="cm-top">${p.name ? icon(p.icon, "m") : ""}<span>${esc(get(a, "title") ?? T("block.comments-label"))}</span></p><ol class="cm-list">`;
      for (const sec of heads(c)) {
        let depth = 0;
        while (depth < sec.head.length && sec.head[depth] === ">") depth++;
        const f = splitPipe(sec.head.slice(depth), 6);
        const name = f[0];
        const flags = new Set(f.slice(3).flatMap(v => v.split(/[ ,]/)).map(v => v.trim().toLowerCase()));
        const author = flags.has("author") || flags.has("op");
        const score = f[2] ?? "";
        const scoreHtml = !score ? "" : ["reddit", "hackernews", "stackoverflow"].includes(p.key) ? `<span class="cm-score">${icon("i-up")}${count(score)}</span>` : `<span class="cm-score">${icon("i-heart")}${count(score)}</span>`;
        s += `<li class="cm d${Math.min(depth, 4)}${author ? " is-author" : ""}${flags.has("accepted") ? " is-accepted" : ""}">${avatar(undefined, name, "so-avatar cm-avatar")}<div class="cm-main"><p class="cm-head"><b>${esc(name)}</b>`;
        if (author) s += `<span class="cm-badge">${T("block.author")}</span>`;
        if (flags.has("pinned")) s += `<span class="cm-pin">${icon("i-pin")}${T("block.pinned")}</span>`;
        if (flags.has("accepted")) s += `<span class="cm-ok">✓ ${T("block.accepted")}</span>`;
        s += `<span class="cm-when">${esc(f[1] ?? "")}</span></p><div class="cm-text blk-prose">${prose(sec.body)}</div><p class="cm-foot">${scoreHtml}<span class="cm-reply">${T("block.reply")}</span></p></div></li>`;
      }
      return s + "</ol></div>";
    }

    // ---- objects
    case "browser": {
      const url = get(a, "url", 0) ?? "localhost";
      const image = get(a, "image");
      const inner = looksLikeFacts(c) ? dl(facts(c), "facts facts--plain") : `<div class="blk-prose">${prose(c)}</div>`;
      return `<div class="sheet-browser blk"><div class="browser-bar"><span class="dots"><i></i><i></i><i></i></span><span class="url">${esc(url.replace(/^https?:\/\//, "").replace(/\/+$/, ""))}</span></div>`
        + (image ? `<div class="browser-view browser-view--img"><img src="${esc(image)}" alt="${esc(get(a, "alt") ?? "")}" loading="lazy"></div>` : `<div class="browser-view">${inner}</div>`) + "</div>";
    }
    case "terminal": {
      let out = "";
      for (const line of trim(c).split("\n")) {
        if (line.startsWith("$ ")) out += `<span class="pr">$</span> ${esc(line.slice(2))}\n`;
        else if (line.startsWith("# ")) out += `<span class="dim">${esc(line)}</span>\n`;
        else out += esc(line) + "\n";
      }
      if (get(a, "cursor") !== "false") out += `<span class="pr">$</span> <span class="cursor"></span>`;
      return `<div class="sheet-term blk"><div class="term-bar"><span class="dots"><i></i><i></i><i></i></span><span>${esc(get(a, "title", 0) ?? T("block.terminal"))}</span></div><pre class="term-out">${out.replace(/\n+$/, "")}</pre></div>`;
    }
    case "spec": {
      const stamp = get(a, "stamp");
      return `<div class="sheet-spec blk"><div class="spec-head"><span>${esc(get(a, "title") ?? T("block.spec"))}</span><span>${esc(get(a, "name", 0) ?? "")}</span></div>${dl(facts(c), "facts facts--spec")}` + (stamp ? `<span class="stamp stamp--pass">✓ ${esc(stamp)}</span>` : "") + "</div>";
    }
    case "folder": {
      const q = get(a, "quote");
      return `<div class="sheet-folder blk"><span class="folder-tab">${esc(get(a, "tab", 0) ?? T("block.file"))}</span>${dl(facts(c), "facts facts--form")}` + (q ? `<blockquote class="testimonial taped"><p>“${esc(q)}”</p><footer>${esc(get(a, "by"))}</footer></blockquote>` : "") + "</div>";
    }
    case "poster": {
      const kicker = get(a, "kicker") ?? "", q = get(a, "quote");
      return `<div class="sheet-poster blk">${kicker ? `<p class="poster-kicker">${esc(kicker)}</p>` : ""}<p class="poster-title">${esc(get(a, "title", 0) ?? "")}</p>${dl(facts(c), "credits")}`
        + (q ? `<blockquote class="laurel"><p>“${esc(q)}”</p><footer>${esc(get(a, "by"))}</footer></blockquote>` : "") + "</div>";
    }
    case "lab":
      return `<div class="sheet-lab blk">` + facts(c).map(([k, v]) => `<div class="lab-row"><span class="hand">${esc(k.toLowerCase())}</span><p>${inline(v)}</p></div>`).join("") + "</div>";
    case "paperpage": {
      const status = get(a, "status") ?? "";
      const authors = list(a, "authors");
      let s = `<div class="sheet-paper blk"><p class="paper-masthead"><span>${esc(get(a, "venue") ?? T("paper.working"))}</span>${status ? `<span class="paper-status paper-status--${esc(status)}">${esc(x.T("paper.status." + status) !== "paper.status." + status ? x.T("paper.status." + status) : status)}</span>` : ""}</p>`;
      if (authors.length) s += `<ul class="paper-authors">` + authors.map(n => (x.author && n.toLowerCase().includes(x.author.split(" ").pop()!.toLowerCase()) ? `<li><strong>${esc(n)}</strong></li>` : `<li>${esc(n)}</li>`)).join("") + "</ul>";
      if (c.trim()) s += `<div class="paper-abstract"><p class="paper-abstract-h">${esc(T("block.abstract"))}</p>${prose(c)}</div>`;
      return s + "</div>";
    }

    // ---- code
    case "endpoint": {
      const method = (get(a, "method", 0) ?? "GET").toUpperCase();
      const status = get(a, "status", 2);
      const secs = sections(c);
      const intro = secs.find(s => s.head === null)?.body ?? "";
      let s = `<div class="blk blk-endpoint"><div class="ep-head"><span class="ep-method ep-method--${method.toLowerCase()}">${esc(method)}</span><code class="ep-path">${esc(get(a, "path", 1) ?? "/")}</code>`;
      if (get(a, "auth")) s += `<span class="ep-auth">${icon("i-check")}${esc(get(a, "auth"))}</span>`;
      if (status) s += `<span class="ep-status ep-status--${status[0]}xx">${esc(status)}</span>`;
      s += "</div>";
      if (intro) s += `<div class="ep-desc">${inline(intro)}</div>`;
      for (const sec of heads(c)) s += `<div class="ep-part"><span class="ep-label">${esc(sec.head)}</span>${code(sec.body, get(a, "lang") ?? "json")}</div>`;
      return s + "</div>";
    }
    case "http":
      return `<div class="blk blk-http">` + heads(c).map(sec => {
        const first = sec.body.split("\n")[0];
        const st = first.startsWith("HTTP/") ? first.split(" ")[1] : "";
        return `<div class="http-pane${st && st.length === 3 ? ` http-pane--${st[0]}xx` : ""}"><span class="ep-label">${esc(sec.head)}</span>${code(sec.body)}</div>`;
      }).join("") + "</div>";
    case "tests": {
      const lines = nonEmpty(c).map(l => l.trim()).filter(l => l.length > 1 && "+-~".includes(l[0]));
      const passed = numArg(a, "passed") ?? lines.filter(l => l[0] === "+").length;
      const failed = numArg(a, "failed") ?? lines.filter(l => l[0] === "-").length;
      const skipped = numArg(a, "skipped") ?? lines.filter(l => l[0] === "~").length;
      const green = failed === 0;
      let s = `<div class="blk blk-tests ${green ? "is-pass" : "is-fail"}"><div class="tests-head"><span class="tests-title">${icon("i-flask")}${esc(get(a, "title", 0) ?? "dotnet test")}</span>`;
      if (get(a, "time")) s += `<span class="tests-time">${esc(get(a, "time"))}</span>`;
      s += `</div><div class="tests-bar"><i class="t-pass" style="flex:${passed}"></i><i class="t-fail" style="flex:${failed}"></i><i class="t-skip" style="flex:${skipped}"></i></div>`;
      s += `<p class="tests-sum"><b class="t-pass">${passed} ${T("block.passed")}</b><b class="t-fail">${failed} ${T("block.failed")}</b>`;
      if (skipped > 0) s += `<b class="t-skip">${skipped} ${T("block.skipped")}</b>`;
      s += `<span>${esc(green ? T("block.all-green") : T("block.needs-work"))}</span></p>`;
      if (lines.length) s += `<ul class="tests-list">` + lines.map(l => {
        const [cls, mark] = l[0] === "+" ? ["t-pass", "✓"] : l[0] === "-" ? ["t-fail", "✗"] : ["t-skip", "–"];
        return `<li class="${cls}"><span aria-hidden="true">${mark}</span><code>${esc(l.slice(1).trim())}</code></li>`;
      }).join("") + "</ul>";
      return s + "</div>";
    }
    case "tree": {
      const items = nonEmpty(trim(c)).map(l => {
        const depth = Math.floor((l.length - l.trimStart().length) / 2);
        let text = l.trim();
        const mark = text.startsWith("*");
        if (mark) text = text.slice(1).trim();
        let n: string | null = null;
        const h = text.indexOf(" #");
        if (h > 0) { n = text.slice(h + 2).trim(); text = text.slice(0, h).trim(); }
        return { depth, name: text, note: n, mark };
      });
      let s = `<div class="blk blk-tree">`;
      if (get(a, "title", 0)) s += `<p class="tree-title">${icon("i-layers")}${esc(get(a, "title", 0))}</p>`;
      s += `<pre class="tree-body">`;
      items.forEach((it, i) => {
        let prefix = "";
        for (let d = 0; d < it.depth; d++) {
          let more = false;
          for (let j = i + 1; j < items.length && items[j].depth > d; j++) if (items[j].depth === d + 1) { more = true; break; }
          prefix += d === it.depth - 1 ? (more ? "├── " : "└── ") : (more ? "│   " : "    ");
        }
        s += `<span class="tree-line${it.mark ? " is-mark" : ""}"><span class="tree-guide">${prefix}</span><span class="${it.name.endsWith("/") ? "tree-dir" : "tree-file"}">${esc(it.name)}</span>`
          + (it.note !== null ? `<span class="tree-note">  # ${esc(it.note)}</span>` : "") + "</span>" + (i < items.length - 1 ? "\n" : "");
      });
      return s + "</pre></div>";
    }
    case "dbtable": {
      let s = `<div class="blk blk-db"><p class="db-name">${icon("d-database")}<span>${esc(get(a, "name", 0) ?? "table")}</span>${get(a, "note") ? `<em>${esc(get(a, "note"))}</em>` : ""}</p><table class="db-cols"><tbody>`;
      for (const raw of nonEmpty(c)) {
        let line = raw.trim(), n: string | null = null;
        const h = line.indexOf(" #");
        if (h > 0) { n = line.slice(h + 2).trim(); line = line.slice(0, h).trim(); }
        const w = line.split(" ").filter(Boolean);
        if (!w.length) continue;
        const tags: string[] = [];
        for (let i = 2; i < w.length; i++) {
          const t = w[i].toLowerCase();
          if (t === "fk" && i + 1 < w.length) { tags.push(`<span class="db-tag db-fk">→ ${esc(w[i + 1])}</span>`); i++; }
          else if (t === "pk") tags.push(`<span class="db-tag db-pk">PK</span>`);
          else if (t === "null" || t === "nullable") tags.push(`<span class="db-tag">null</span>`);
          else if (t === "unique") tags.push(`<span class="db-tag">unique</span>`);
          else tags.push(`<span class="db-tag">${esc(w[i])}</span>`);
        }
        s += `<tr><th scope="row">${esc(w[0])}</th><td class="db-type">${esc(w[1] ?? "")}</td><td>${tags.join("")}${n === null ? "" : `<span class="db-note">${esc(n)}</span>`}</td></tr>`;
      }
      return s + "</tbody></table></div>";
    }
    case "diff": {
      const lang = get(a, "lang", 0) ?? "plaintext";
      const secs = heads(c);
      let s = `<div class="blk blk-diff">`;
      if (get(a, "title")) s += `<p class="diff-title">${esc(get(a, "title"))}</p>`;
      if (secs.length >= 2) s += `<div class="diff-split">` + secs.map((sec, i) => `<div class="${i === 0 ? "diff-old" : "diff-new"}"><span class="ep-label">${esc(sec.head)}</span>${code(sec.body, lang)}</div>`).join("") + "</div>";
      else s += `<pre class="blk-code diff-unified">` + trim(c).split("\n").map(l => `<span class="${l.startsWith("+") ? "d-add" : l.startsWith("-") ? "d-del" : "d-ctx"}">${l ? esc(l) : " "}</span>`).join("") + "</pre>";
      return s + "</div>";
    }
    case "bench": {
      const unit = get(a, "unit") ?? "";
      const lower = (get(a, "better") ?? "lower") === "lower";
      const rows = nonEmpty(c).map(l => splitPipe(l, 3)).map(p => ({ label: p[0], value: tryNum(p[1] ?? "") ?? 0, raw: p[1] ?? "", note: p[2] }));
      const max = rows.length ? Math.max(...rows.map(r => r.value), 1e-9) : 1;
      const best = rows.length ? (lower ? Math.min(...rows.map(r => r.value)) : Math.max(...rows.map(r => r.value))) : 0;
      let s = `<div class="blk blk-bench">`;
      if (get(a, "title", 0)) s += `<p class="bench-title">${esc(get(a, "title", 0))}<span>${esc(lower ? T("block.lower-is-better") : T("block.higher-is-better"))}</span></p>`;
      s += `<ul class="bench-rows">` + rows.map(r => `<li class="${r.value === best ? "is-best" : ""}"><span class="bench-label">${inline(r.label)}</span><span class="bench-track"><i style="width:${num(r.value / max * 100)}%"></i></span>`
        + `<span class="bench-val">${esc(r.raw)}${unit ? " " + esc(unit) : ""}</span>${r.note === undefined ? "" : `<span class="bench-note">${esc(r.note)}</span>`}</li>`).join("");
      return s + "</ul></div>";
    }
    case "error":
      return `<div class="blk blk-error"><div class="err-head"><span class="err-x" aria-hidden="true">✗</span>${esc(get(a, "title", 0) ?? T("block.unhandled-exception"))}</div>`
        + sections(c).map(s => (s.head === null ? `<pre class="err-msg">${esc(s.body)}</pre>` : `<div class="err-part"><span class="hand">${esc(s.head)}</span><div class="blk-prose">${prose(s.body)}</div></div>`)).join("") + "</div>";
    case "commit": {
      const lines = trim(c).split("\n");
      const body = lines.slice(1).join("\n").trim();
      const h = get(a, "hash", 0) ?? "0000000";
      let s = `<div class="blk blk-commit"><div class="commit-dot" aria-hidden="true"></div><div class="commit-main"><p class="commit-meta"><code>${esc(h.slice(0, 7))}</code>`;
      if (get(a, "branch")) s += `<span class="commit-branch">${esc(get(a, "branch"))}</span>`;
      if (get(a, "date")) s += `<span>${esc(get(a, "date"))}</span>`;
      if (get(a, "add")) s += `<span class="d-add">+${esc(get(a, "add"))}</span>`;
      if (get(a, "del")) s += `<span class="d-del">−${esc(get(a, "del"))}</span>`;
      s += `</p><p class="commit-subject">${esc(lines[0] ?? "")}</p>`;
      if (body) s += `<pre class="commit-body">${esc(body)}</pre>`;
      return s + "</div></div>";
    }
    case "adr": {
      const status = (get(a, "status") ?? "accepted").toLowerCase();
      let s = `<div class="blk blk-adr"><div class="adr-head"><span class="adr-id">${esc(get(a, "id") ?? "ADR")}</span><span class="adr-title">${esc(get(a, "title", 0) ?? "")}</span><span class="adr-status adr-status--${esc(status)}">${esc(status)}</span></div>`;
      if (get(a, "date")) s += `<p class="adr-date">${esc(get(a, "date"))}</p>`;
      return s + `<dl class="adr-body">` + heads(c).map(sec => `<div><dt>${esc(sec.head)}</dt><dd>${prose(sec.body)}</dd></div>`).join("") + "</dl></div>";
    }

    // ---- research
    case "model":
      return `<div class="blk blk-model"><div class="model-head"><span class="model-glyph" aria-hidden="true">${icon("b-huggingface", "m")}</span><div><p class="model-kicker">${esc(get(a, "kind") ?? T("block.model-card"))}</p><p class="model-name">${link(get(a, "link"), esc(get(a, "name", 0) ?? "model"))}</p></div></div>${dl(facts(c), "facts facts--model")}</div>`;
    case "results": {
      const rows = nonEmpty(c).map(l => l.trim().replace(/^\||\|$/g, "").split("|").map(v => v.trim())).filter(r => !r.every(v => v.length > 0 && /^[-:]+$/.test(v)));
      if (!rows.length) return "";
      const [headRow, ...body] = rows;
      const better = list(a, "better");
      const B = (col: number) => (!better.length ? "higher" : better.length === 1 ? better[0] : better[col - 1] ?? "higher");
      const baseRow = body.find(r => r[0] === get(a, "baseline"));
      const best = new Map<number, number>();
      for (let col = 1; col < headRow.length; col++) {
        const nums = body.map(r => tryNum(r[col] ?? "")).filter((v): v is number => v !== null);
        if (nums.length > 1) best.set(col, B(col) === "lower" ? Math.min(...nums) : Math.max(...nums));
      }
      let s = `<div class="blk blk-results"><table>`;
      if (get(a, "caption", 0)) s += `<caption>${inline(get(a, "caption", 0))}</caption>`;
      s += "<thead><tr>" + headRow.map((h, col) => `<th scope="col">${inline(h)}${col === 0 || !best.has(col) ? "" : B(col) === "lower" ? ` <span class="res-dir">↓</span>` : ` <span class="res-dir">↑</span>`}</th>`).join("") + "</tr></thead><tbody>";
      for (const r of body) {
        const isBase = r === baseRow;
        s += `<tr${isBase ? ` class="is-base"` : ""}><th scope="row">${inline(r[0])}${isBase ? `<span class="res-tag">${T("block.baseline")}</span>` : ""}</th>`;
        for (let col = 1; col < headRow.length; col++) {
          const cell = r[col] ?? "";
          const v = tryNum(cell);
          const isBest = v !== null && best.get(col) === v;
          let delta = "";
          const bv = baseRow ? tryNum(baseRow[col] ?? "") : null;
          if (v !== null && baseRow && !isBase && bv !== null && v !== bv) {
            const d = v - bv;
            delta = `<span class="res-delta ${(B(col) === "lower" ? d < 0 : d > 0) ? "is-up" : "is-down"}">${d > 0 ? "▲" : "▼"} ${num(Math.abs(d))}</span>`;
          }
          s += `<td${isBest ? ` class="is-best"` : ""}>${isBest ? "<strong>" : ""}${inline(cell)}${isBest ? "</strong>" : ""}${delta}</td>`;
        }
        s += "</tr>";
      }
      return s + "</tbody></table></div>";
    }
    case "chat": {
      const mine = new Set(["user", "you", "me", "আমি"]);
      let s = `<div class="blk blk-chat">`;
      if (get(a, "model", 0)) s += `<p class="chat-top">${icon("d-sparkles")}${esc(get(a, "model", 0))}</p>`;
      return s + heads(c).map(sec => `<div class="chat-msg ${mine.has(sec.head.toLowerCase()) ? "is-me" : "is-ai"}"><span class="chat-who">${esc(sec.head)}</span><div class="chat-bubble">${prose(sec.body)}</div></div>`).join("") + "</div>";
    }
    case "prompt":
      return `<div class="blk blk-prompt"><p class="prompt-title"><span class="hand">${esc(T("block.prompt"))}</span>${esc(get(a, "title", 0) ?? "")}</p>`
        + sections(c).map(sec => `<div class="prompt-part"><div class="prompt-bar"><span class="prompt-role">${esc(sec.head ?? "prompt")}</span></div><pre class="prompt-text">${esc(sec.body)}</pre></div>`).join("") + "</div>";
    case "hypothesis": {
      const verdict = get(a, "verdict", 0) ?? "";
      const stamp = verdict === "right" || verdict === "confirmed" ? T("block.confirmed") : verdict === "wrong" ? T("block.wrong") : verdict === "mixed" ? T("block.partly") : "";
      let s = `<div class="blk blk-hypo hypo--${esc(verdict)}">`;
      if (get(a, "date")) s += `<p class="hypo-date">${esc(get(a, "date"))}</p>`;
      s += heads(c).map(sec => `<div class="hypo-row"><span class="hand">${esc(sec.head)}</span><div class="blk-prose">${prose(sec.body)}</div></div>`).join("");
      return s + (stamp ? `<span class="stamp hypo-stamp">${esc(stamp)}</span>` : "") + "</div>";
    }
    case "confusion": {
      const labels = list(a, "labels");
      const grid = nonEmpty(c).map(l => l.split(/[ \t,]+/).filter(Boolean).map(v => tryNum(v) ?? 0));
      const max = Math.max(1, ...grid.flat());
      let s = `<div class="blk blk-confusion"><table><caption>${esc(get(a, "caption") ?? T("block.rows-true-columns-predicted"))}</caption><thead><tr><td></td>`;
      for (let col = 0; col < (grid[0]?.length ?? 0); col++) s += `<th scope="col">${esc(labels[col] ?? String(col + 1))}</th>`;
      s += "</tr></thead><tbody>";
      grid.forEach((row, r) => {
        s += `<tr><th scope="row">${esc(labels[r] ?? String(r + 1))}</th>` + row.map((v, col) => `<td class="${r === col ? "is-diag" : "is-off"}" style="--v:${Math.round(v / max * 100)}%">${num(v)}</td>`).join("") + "</tr>";
      });
      return s + "</tbody></table></div>";
    }
    case "sparkline": {
      const vals = (get(a, "values", 0) ?? c).split(/[, \n]+/).map(v => tryNum(v)).filter((v): v is number => v !== null);
      if (vals.length < 2) return "";
      const large = get(a, "size") === "large";
      const w = large ? 560 : 96, h = large ? 120 : 22, pad = large ? 8 : 2;
      const min = Math.min(...vals), span = Math.max(...vals) - min || 1;
      const pts = vals.map((v, i) => `${num(pad + i * (w - 2 * pad) / (vals.length - 1))},${num(h - pad - (v - min) / span * (h - 2 * pad))}`);
      const [lx, ly] = pts[pts.length - 1].split(",");
      const label = get(a, "label") ?? "";
      const svg = `<svg class="spark-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><polyline points="${pts.join(" ")}"/><circle cx="${lx}" cy="${ly}" r="${large ? 4 : 2.2}"/></svg>`;
      if (!large) return `<span class="blk-spark">${svg}${label ? `<span class="spark-label">${esc(label)}</span>` : ""}</span>`;
      return `<div class="blk blk-spark blk-spark--large"><p class="spark-head"><span>${esc(label)}</span><span class="spark-range">${num(vals[0])} → <b>${num(vals[vals.length - 1])}</b></span></p>${svg}</div>`;
    }
  }
  return null;
}
