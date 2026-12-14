// What a post looks like when it's shared: the social card (a likeness of what src/Og/OgCard.cs
// draws; the build's own picture when there is one) inside Facebook's, WhatsApp's and X's link previews.
import { esc } from "./render";

export interface Card {
  title: string;
  description: string;
  lang: "en" | "bn";
  /** "life · travel" */
  label: string;
  accent: string;
  warm: boolean;
  /** "14 Dec 2026" */
  meta: string;
  /** Up to three photos, the first on top; none draws the section's sticker. */
  photos: string[];
  caption: string;
  icon: string;
  brand: string;
  host: string;
  /** The card the last build made (output/og/…png), if there is one. */
  built: string | null;
  url: string;
}

const TILTS = [[0, 0, -3], [-14, 10, -7], [18, 14, 6]];

function cardHtml(c: Card): string {
  const bn = c.lang === "bn";
  const pile = c.photos.slice(0, 3).map((src, i) => ({ src, i })).reverse().map(({ src, i }) => {
    const [x, y, r] = TILTS[i];
    return `<div class="pol" style="transform:translate(${x}px,${y}px) rotate(${r}deg);z-index:${3 - i}">`
      + `<div class="pol-img" style="background-image:url('${src}')"></div>`
      + (i === 0 && c.caption ? `<div class="pol-cap">${esc(c.caption)}</div>` : "")
      + (i === 0 ? `<i class="tape t1"></i><i class="tape t2"></i>` : "") + `</div>`;
  }).join("");
  const right = c.photos.length
    ? `<div class="pile">${pile}</div>`
    : `<div class="sticker" style="color:${c.accent}"><i class="tape t1"></i><svg aria-hidden="true"><use href="#${esc(c.icon.replace(/^#/, ""))}"/></svg></div>`;
  return `<div class="og ${c.warm ? "warm" : ""} ${bn ? "bn" : ""}">
<div class="lines"></div>
<div class="col">
  <div class="label" style="color:${c.accent}">${esc(c.label)}</div>
  <div class="title">${esc(c.title)}</div>
  <div class="desc">${esc(c.description)}</div>
</div>
${right}
<div class="foot"><span class="mark"><i></i><b>✓</b></span><b class="brand">${esc(c.brand)}</b><span class="host">${esc(c.host)}</span><span class="meta">${esc(c.meta)}</span></div>
</div>`;
}

const CSS = `
body{margin:0;padding:16px;background:#eceae6;font-family:"IBM Plex Sans","Hind Siliguri",system-ui,sans-serif;color:#23201b}
h3{font:600 13px system-ui;letter-spacing:.02em;color:#6b655c;margin:22px 0 8px}
h3:first-child{margin-top:0}
.scale{width:100%;max-width:600px;aspect-ratio:1200/630;position:relative;overflow:hidden;border-radius:6px;box-shadow:0 1px 3px rgb(0 0 0/.15)}
.scale>.og,.scale>img{position:absolute;inset:0;width:1200px;height:630px;transform-origin:0 0}
.scale>img{width:100%;height:100%;object-fit:cover}
.og{background:#faf6ee radial-gradient(circle,rgb(35 32 27/.09) 1.4px,transparent 1.6px) 0 0/28px 28px;font-family:"IBM Plex Sans","Hind Siliguri",sans-serif}
.og.warm{background-color:#f7ede0}
.og .lines{position:absolute;left:98px;top:0;bottom:0;width:7px;border-left:2px solid rgb(212 87 74/.45);border-right:2px solid rgb(212 87 74/.45)}
.og .col{position:absolute;left:150px;top:84px;width:560px}
.og .label{font:600 38px/1 "Caveat","Hind Siliguri",cursive;margin-bottom:22px}
.og.bn .label{font:700 30px/1.2 "Hind Siliguri",sans-serif}
.og .title{font:640 62px/1.08 "Fraunces",Georgia,serif;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.og.bn .title{font:700 56px/1.3 "Hind Siliguri",sans-serif}
.og .desc{margin-top:26px;font-size:25px;max-width:500px;line-height:1.4;color:#57514a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.og .pile{position:absolute;right:92px;top:140px;width:350px;height:330px}
.og .pol{position:absolute;left:0;top:0;width:350px;padding:16px 16px 0;background:#fffdf8;box-shadow:6px 14px 24px -8px rgb(35 32 27/.35)}
.og .pol-img{height:232px;background:#ccc center 40%/cover}
.og .pol-cap{font:600 30px/1 "Caveat","Hind Siliguri",cursive;text-align:center;padding:14px 0 18px;color:#2b2722}
.og.bn .pol-cap{font:600 24px/1.2 "Hind Siliguri",sans-serif}
.og .pol:not(:has(.pol-cap)){padding-bottom:46px}
.og .tape{position:absolute;width:108px;height:30px;background:rgb(214 87 74/.28);top:-10px}
.og:not(.warm) .tape{background:rgb(38 82 184/.2)}
.og .tape.t1{left:-40px;rotate:-30deg}.og .tape.t2{right:-40px;rotate:30deg}
.og .sticker{position:absolute;right:120px;top:120px;width:260px;height:260px;background:#fffdf8;border-radius:26px;box-shadow:0 14px 30px -10px rgb(35 32 27/.3);rotate:4deg;display:grid;place-items:center}
.og .sticker svg{width:150px;height:150px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.og .foot{position:absolute;left:150px;right:92px;bottom:46px;display:flex;align-items:center;gap:14px;font-size:26px;color:#706a60}
.og .mark{width:34px;height:40px;border:3px solid #23201b;border-radius:6px;position:relative}
.og .mark i{position:absolute;left:8px;top:0;bottom:0;border-left:2px solid #d4574a}
.og .mark b{position:absolute;left:10px;top:2px;color:#1d7f45;font-size:24px}
.og .brand{font:700 32px "Fraunces",serif;color:#23201b}
.og .host{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:22px}
.og .meta{margin-left:auto}
/* the platforms */
.fb,.wa,.x{max-width:600px;font-family:system-ui,sans-serif}
.fb{background:#fff;border:1px solid #dadde1}
.fb .scale,.x .scale{border-radius:0;box-shadow:none;max-width:none}
.fb .t{background:#f0f2f5;padding:10px 12px}
.fb .d{font-size:12px;text-transform:uppercase;color:#65676b}
.fb .h{font-weight:600;font-size:16px;color:#050505;margin:3px 0}
.fb .s{font-size:14px;color:#65676b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wa{background:#e5ddd5;padding:12px;border-radius:8px}
.wa .b{background:#d9fdd3;border-radius:8px;padding:4px;max-width:340px;margin-left:auto;box-shadow:0 1px .5px rgb(0 0 0/.13)}
.wa .p{background:#cfe9c7;border-radius:6px;overflow:hidden}
.wa .p .scale{border-radius:0;box-shadow:none}
.wa .p .t{padding:6px 8px}
.wa .h{font-weight:600;font-size:14px}.wa .s{font-size:12.5px;color:#4a5a4a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wa .d{font-size:12px;color:#667}
.wa .u{color:#027eb5;font-size:14px;padding:6px 6px 2px;word-break:break-all}
.wa .tm{text-align:right;font-size:11px;color:#667;padding:0 6px 2px}
.x{border:1px solid #cfd9de;border-radius:16px;overflow:hidden;position:relative;background:#fff}
.x .tag{position:absolute;left:12px;bottom:12px;background:rgb(0 0 0/.77);color:#fff;font-size:13px;padding:2px 6px;border-radius:4px;max-width:80%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.x .src{padding:4px 2px 0;font-size:13px;color:#536471}
.note{font:13px system-ui;color:#6b655c;margin:6px 0 0}
`;

export function sharePage(c: Card, fonts: string, icons: string): string {
  const card = c.built ? `<img src="${c.built}" alt="">` : cardHtml(c);
  const domain = c.host;
  const scaled = `<div class="scale">${card}</div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts}${CSS}</style></head><body>${icons}
<h3>THE CARD</h3>${scaled}
<p class="note">${c.built ? "The card from the last build." : "A close likeness: the real card is drawn when the site builds."}</p>
<h3>FACEBOOK</h3><div class="fb">${scaled}<div class="t"><div class="d">${esc(domain)}</div><div class="h">${esc(c.title)}</div><div class="s">${esc(c.description)}</div></div></div>
<h3>WHATSAPP</h3><div class="wa"><div class="b"><div class="p">${scaled}<div class="t"><div class="h">${esc(c.title)}</div><div class="s">${esc(c.description)}</div><div class="d">${esc(domain)}</div></div></div><div class="u">${esc(c.url)}</div><div class="tm">10:42 ✓✓</div></div></div>
<h3>X</h3><div class="x">${scaled}<span class="tag">${esc(c.title)}</span></div><div class="src">From ${esc(domain)}</div>
<script>
const fit = () => document.querySelectorAll(".scale").forEach(s => { const og = s.querySelector(".og"); if (og) og.style.transform = "scale(" + s.clientWidth / 1200 + ")"; });
fit(); addEventListener("resize", fit);
</script></body></html>`;
}
