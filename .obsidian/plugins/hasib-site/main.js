"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => SitePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/catalog.ts
var NONE = "";
var FOR_PHOTO = [
  NONE,
  "boarding-pass",
  "postcard",
  "window",
  "dossier",
  "evidence",
  "classified",
  "surveillance",
  "caution",
  "cracked",
  "glitch",
  "stained",
  "gilded",
  "newspaper",
  "magazine",
  "gazette",
  "receipt",
  "deckle",
  "corners",
  "torn",
  "matted",
  "ambient",
  "washi"
];
var FOR_WIDE = [NONE, "ambient", "gilded", "caution", "cracked", "glitch", "surveillance", "corners", "torn"];
var FOR_ROWS = [NONE, "deckle", "corners"];
var FOR_SCATTER = ["deckle", "corners", NONE];
var FOR_STORY = [NONE, "deckle", "corners", "window"];
var LAYOUTS = [
  { id: "photo", name: "photo: one photo", count: [1, 1], frames: FOR_PHOTO, hint: "One photo in the text. Can take any frame, a size and a side." },
  { id: "wide", name: "wide: full width", count: [1, 1], frames: FOR_WIDE, hint: "One photo, wider than the text." },
  { id: "pair", name: "pair: two side by side", count: [2, 2], frames: FOR_ROWS, hint: "Two photos next to each other." },
  { id: "grid", name: "grid: an even grid", count: [3, 12], frames: FOR_ROWS, hint: "Three or more, the same size." },
  { id: "scatter", name: "scatter: prints on a table", count: [2, 5], frames: FOR_SCATTER, hint: "Loose prints, each with a handwritten note." },
  { id: "mosaic", name: "mosaic: a magazine page", count: [3, 6], frames: [NONE], hint: "The first photo big, the rest around it." },
  { id: "stack", name: "stack: a pile of prints", count: [2, 6], frames: [NONE], hint: "Prints on top of each other; tap to go through." },
  { id: "booth", name: "booth: photo booth strip", count: [3, 4], frames: [NONE], hint: "A strip of 3 or 4. Takes place and date." },
  { id: "collage", name: "collage: a scrapbook page", count: [3, 5], frames: [NONE], hint: "Taped onto a page at angles." },
  { id: "story", name: "story: step by step", count: [2, 8], frames: FOR_STORY, hint: "Each photo with a few lines of text; the photo stays while you read." }
];
var FRAMES = [
  { id: "", mood: "", look: "No frame", wants: [], hint: "" },
  { id: "boarding-pass", mood: "travel", look: "Boarding pass: route, seat, barcode", wants: ["place", "date"], hint: "place = the route, e.g. Dhaka \u2192 Thanchi" },
  { id: "postcard", mood: "arrival", look: "Postcard: stamp and postmark", wants: ["place", "date"], hint: "caption = the message on the back" },
  { id: "window", mood: "relax", look: "Seen through a plane window", wants: [], hint: "" },
  { id: "dossier", mood: "mission", look: "Case file, paper clip, red stamp", wants: ["place", "date", "label"], hint: "label = the stamp" },
  { id: "evidence", mood: "", look: "Pinned on a cork board, red string", wants: ["place", "label"], hint: "label = the card title" },
  { id: "classified", mood: "", look: "Top secret file, redactions", wants: ["place", "date"], hint: "" },
  { id: "surveillance", mood: "", look: "CCTV still: REC and the time", wants: ["place", "date"], hint: "date = the time stamp" },
  { id: "caution", mood: "trouble", look: "Yellow and black caution tape", wants: ["label"], hint: "label = the word on the tape" },
  { id: "cracked", mood: "", look: "Cracked glass", wants: [], hint: "" },
  { id: "glitch", mood: "", look: "Broken signal, colours slipping", wants: ["label"], hint: "label = the error text" },
  { id: "stained", mood: "struggle", look: "Crumpled paper, coffee ring", wants: [], hint: "" },
  { id: "gilded", mood: "success", look: "Gold museum frame and plaque", wants: ["place", "date"], hint: "caption = the plaque" },
  { id: "newspaper", mood: "milestone", look: "Newspaper cutting, black and white", wants: ["place", "date", "label"], hint: "label = the paper's name" },
  { id: "magazine", mood: "", look: "Magazine cover", wants: ["place", "date", "label"], hint: "label = the name, place = the issue" },
  { id: "gazette", mood: "", look: "Old yellowed newspaper", wants: ["place", "date", "label"], hint: "label = the paper's name" },
  { id: "receipt", mood: "everyday", look: "Shop receipt", wants: ["place", "date", "label"], hint: "place = the shop, label = the total" },
  { id: "ambient", mood: "peaceful", look: "The photo's own colour glows around it", wants: [], hint: "" },
  { id: "matted", mood: "calm", look: "Wide gallery mat", wants: ["place"], hint: "" },
  { id: "washi", mood: "cozy", look: "Two patterned washi tapes", wants: [], hint: "" },
  { id: "deckle", mood: "nostalgia", look: "Old print with a cut edge", wants: [], hint: "" },
  { id: "corners", mood: "family", look: "Album photo corners", wants: [], hint: "" },
  { id: "torn", mood: "rough", look: "Torn scrap of paper", wants: [], hint: "" }
];
var frameName = (id) => {
  const f = FRAMES.find((x) => x.id === id);
  if (!f) return id;
  if (!f.id) return f.look;
  return `${f.id}${f.mood ? ` (${f.mood})` : ""}: ${f.look}`;
};
var MOMENT_LOOKS = [
  ["", "Default (polaroid in the margin)"],
  ["polaroid", "polaroid: a polaroid in the margin"],
  ["split", "split: photo beside the text"],
  ["full", "full: a big photo across the page"],
  ["taped", "taped: taped into the page"]
];
var DIVIDERS = [
  ["stars", "\u273B \u273B \u273B the site's usual line"],
  ["wave", "A hand-drawn wave"],
  ["pen", "One pen stroke, thick in the middle"],
  ["stitch", "Stitches"],
  ["scissors", "Scissors and a cut line"],
  ["holes", "Ticket perforation"],
  ["torn", "Torn paper edge"],
  ["ledger", "Ledger double line"],
  ["fleuron", "\u2766 a flower with lines"],
  ["trail", "Dotted trail ending in a pin"],
  ["label", "Handwritten words in the middle"],
  ["fade", "A thin line fading at both ends"]
];
var CURSOR = "\u2038";
var BLOCKS = [
  { id: "tldr", name: "tldr: the point first", text: "<?! tldr ?>\n- \u2038\n<?!/ tldr ?>" },
  { id: "quote", name: "quote: a big pull quote", text: '<?! quote by="" ?>\n\u2038\n<?!/ quote ?>' },
  { id: "steps", name: "steps: numbered steps", text: "<?! steps ?>\n@ \u2038\n\n@ \n<?!/ steps ?>" },
  { id: "timeline", name: "timeline: when | what", text: "<?! timeline ?>\n@ \u2038 | \n<?!/ timeline ?>" },
  { id: "proscons", name: "proscons: pros and cons", text: "<?! proscons ?>\n@ pros\n- \u2038\n\n@ cons\n- \n<?!/ proscons ?>" },
  { id: "stats", name: "stats: big numbers", text: "<?! stats ?>\n\u2038 | label | note\n<?!/ stats ?>" },
  { id: "receipt", name: "receipt: a till receipt", text: '<?! receipt title="" date="" ?>\n\u2038: \nTotal: \n<?!/ receipt ?>' },
  { id: "glossary", name: "glossary: Term: meaning", text: "<?! glossary ?>\n\u2038: \n<?!/ glossary ?>" },
  { id: "flashcard", name: "flashcard: question and answer", text: '<?! flashcard q="\u2038" ?>\n\n<?!/ flashcard ?>' },
  { id: "messages", name: "messages: a chat thread", text: '<?! messages title="" ?>\n@ me 10:42\n\u2038\n\n@ Friend 10:43\n\n<?!/ messages ?>' },
  { id: "ticket", name: "ticket: bug or postmortem", text: "<?! ticket ?>\n@ symptom\n\u2038\n\n@ cause\n\n@ fix\n\n@ lesson\n\n<?!/ ticket ?>" },
  { id: "keys", name: "keys: keyboard keys", text: "<?! keys \u2038Ctrl+K /?>" },
  { id: "map", name: "map: a place on a map", text: '<?! map q="\u2038" /?>' },
  { id: "yt", name: "yt: YouTube video", text: '<?! yt \u2038 title="" /?>' },
  { id: "spotify", name: "spotify: a track or playlist", text: "<?! spotify \u2038 /?>" },
  { id: "linkcard", name: "linkcard: link preview", text: '<?! linkcard \u2038 title="" site="" ?>\n\n<?!/ linkcard ?>' },
  { id: "terminal", name: "terminal: commands and output", text: '<?! terminal title="" ?>\n$ \u2038\n<?!/ terminal ?>' },
  { id: "browser", name: "browser: a browser window", text: '<?! browser url="\u2038" ?>\n\n<?!/ browser ?>' },
  { id: "tests", name: "tests: a test run", text: '<?! tests title="" ?>\n+ \u2038\n<?!/ tests ?>' },
  { id: "tree", name: "tree: a folder tree", text: '<?! tree title="\u2038" ?>\nsrc/\n  Program.cs\n<?!/ tree ?>' },
  { id: "commit", name: "commit: a commit", text: "<?! commit ?>\n\u2038\n<?!/ commit ?>" },
  { id: "error", name: "error: an error and its fix", text: "<?! error ?>\n\u2038\n\n@ the fix\n\n<?!/ error ?>" },
  { id: "chat", name: "chat: talking to a model", text: "<?! chat ?>\n@ me\n\u2038\n\n@ Claude\n\n<?!/ chat ?>" }
];
var SHORTCODE_NAMES = [
  "photo",
  "wide",
  "pair",
  "grid",
  "scatter",
  "mosaic",
  "stack",
  "booth",
  "collage",
  "story",
  "moment",
  "divider",
  ...BLOCKS.map((b) => b.id)
];

// src/dates.ts
var BN_DIGITS = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";
var BN_MONTHS = ["\u099C\u09BE\u09A8\u09C1\u09AF\u09BC\u09BE\u09B0\u09BF", "\u09AB\u09C7\u09AC\u09CD\u09B0\u09C1\u09AF\u09BC\u09BE\u09B0\u09BF", "\u09AE\u09BE\u09B0\u09CD\u099A", "\u098F\u09AA\u09CD\u09B0\u09BF\u09B2", "\u09AE\u09C7", "\u099C\u09C1\u09A8", "\u099C\u09C1\u09B2\u09BE\u0987", "\u0986\u0997\u09B8\u09CD\u099F", "\u09B8\u09C7\u09AA\u09CD\u099F\u09C7\u09AE\u09CD\u09AC\u09B0", "\u0985\u0995\u09CD\u099F\u09CB\u09AC\u09B0", "\u09A8\u09AD\u09C7\u09AE\u09CD\u09AC\u09B0", "\u09A1\u09BF\u09B8\u09C7\u09AE\u09CD\u09AC\u09B0"];
var EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var digits = (s, lang) => lang === "bn" ? String(s).replace(/\d/g, (d) => BN_DIGITS[+d]) : String(s);
var pad = (n) => String(n).padStart(2, "0");
var iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function day(d, lang) {
  return lang === "bn" ? `${digits(d.getDate(), lang)} ${BN_MONTHS[d.getMonth()]} ${digits(d.getFullYear(), lang)}` : `${d.getDate()} ${EN_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function time(d, lang) {
  const h = d.getHours(), m = pad(d.getMinutes());
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (lang === "en") return `${h12}:${m} ${h < 12 ? "am" : "pm"}`;
  const part = h < 4 ? "\u09B0\u09BE\u09A4" : h < 6 ? "\u09AD\u09CB\u09B0" : h < 12 ? "\u09B8\u0995\u09BE\u09B2" : h < 15 ? "\u09A6\u09C1\u09AA\u09C1\u09B0" : h < 18 ? "\u09AC\u09BF\u0995\u09C7\u09B2" : h < 20 ? "\u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE" : "\u09B0\u09BE\u09A4";
  return `${part} ${digits(`${h12}:${m}`, lang)}`;
}

// src/shortcodes.ts
var TAG = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
var ARG = /\s*(?:([A-Za-z][\w-]*)=)?(?:"([^"]*)"|([^\s"]+))/g;
function parseArgs(raw) {
  const s = raw.replace(/\/\s*$/, "");
  const out = [];
  ARG.lastIndex = 0;
  let m;
  while (m = ARG.exec(s)) {
    if (!m[0].trim()) break;
    out.push({ key: (m[1] ?? "").toLowerCase(), value: m[2] ?? m[3] ?? "" });
  }
  return out;
}
function findAll(text2) {
  const tags = [];
  TAG.lastIndex = 0;
  let m;
  while (m = TAG.exec(text2)) tags.push({ close: !!m[1], name: m[2], raw: m[3], from: m.index, to: m.index + m[0].length });
  const out = [];
  const used = /* @__PURE__ */ new Set();
  for (let i = 0; i < tags.length; i++) {
    const t = tags[i];
    if (t.close || used.has(i)) continue;
    const self = /\/\s*$/.test(t.raw);
    let close = -1;
    if (!self) {
      for (let j = i + 1; j < tags.length; j++) {
        if (tags[j].close && tags[j].name === t.name && !used.has(j)) {
          close = j;
          break;
        }
        if (!tags[j].close && tags[j].name === t.name) break;
      }
    }
    if (close >= 0) {
      used.add(close);
      const c = tags[close];
      out.push({ name: t.name, args: parseArgs(t.raw), content: text2.slice(t.to, c.from).replace(/^\r?\n/, "").replace(/\r?\n$/, ""), from: t.from, to: c.to, openTo: t.to });
    } else {
      out.push({ name: t.name, args: parseArgs(t.raw), content: null, from: t.from, to: t.to, openTo: t.to });
    }
  }
  out.sort((a, b) => a.from - b.from);
  const top = [];
  for (const s of out) if (!top.length || s.from >= top[top.length - 1].to) top.push(s);
  return top;
}
function get(args, key, position = -1) {
  const k = args.find((a) => a.key === key.toLowerCase());
  if (k && k.value.trim()) return k.value.trim();
  if (position < 0) return void 0;
  const v = args.filter((a) => !a.key)[position]?.value;
  return v && v.trim() ? v.trim() : void 0;
}
function photoLines(content) {
  return (content ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [file, alt = "", note = ""] = splitPipe(l, 3);
    return { file, alt, note };
  });
}
function splitPipe(s, max) {
  const parts = s.split("|");
  const head = parts.slice(0, max - 1);
  const rest = parts.slice(max - 1);
  return [...head, ...rest.length ? [rest.join("|")] : []].map((p) => p.trim());
}
function storySteps(content) {
  const steps = [];
  for (const line of (content ?? "").replace(/\r/g, "").split("\n")) {
    if (line.trimStart().startsWith("@")) {
      const [file, alt = ""] = splitPipe(line.trimStart().slice(1).trim(), 2);
      steps.push({ file, alt, text: "" });
    } else if (steps.length) steps[steps.length - 1].text += line + "\n";
  }
  return steps;
}
function sections(content) {
  const out = [];
  let head = null, body = [], started = false;
  for (const line of (content ?? "").replace(/\r/g, "").split("\n")) {
    if (line.startsWith("@ ") || line === "@") {
      if (started || body.join("\n").trim()) out.push({ head, body: body.join("\n").trim() });
      head = line.length > 1 ? line.slice(2).trim() : "";
      body = [];
      started = true;
    } else body.push(line);
  }
  if (started || body.join("\n").trim()) out.push({ head, body: body.join("\n").trim() });
  return out;
}

// src/check.ts
var MOODS = Object.fromEntries(FRAMES.filter((f) => f.mood).map((f) => [f.mood, f.id]));
var COUNTS = { mosaic: [2, 99], stack: [2, 99], booth: [2, 99], collage: [2, 6] };
function check(fm, body, folderFiles, known, isPost = true) {
  const out = [];
  const err = (text2) => out.push({ level: "error", text: text2 });
  const warn = (text2) => out.push({ level: "warn", text: text2 });
  const title = String(fm.Title ?? "").trim();
  const desc = String(fm.Description ?? "").trim();
  if (!title) err("No Title.");
  if (!isPost) {
  } else if (!desc) err("No Description: it shows in the lists and on Google.");
  else if (desc.length < 50) warn(`The description is short (${desc.length} characters). Around 100\u2013160 reads best on Google.`);
  else if (desc.length > 170) warn(`The description is long (${desc.length} characters): Google cuts it after about 160.`);
  const have = new Set(folderFiles);
  const used = /* @__PURE__ */ new Set();
  const need = (file, where) => {
    if (!file) return;
    used.add(file);
    if (!have.has(file)) err(`${where}: "${file}" is not in the photo folder.`);
  };
  const alt = (a, file, where) => {
    if (!a || !a.trim()) err(`${where}: "${file}" has no alt text.`);
  };
  for (const s of findAll(body)) {
    const where = `<?! ${s.name} ?>`;
    if (known && !known.has(s.name)) {
      err(`${where}: the site has no shortcode called "${s.name}".`);
      continue;
    }
    const layout = LAYOUTS.find((l) => l.id === s.name);
    if (s.name === "photo" || s.name === "wide") {
      const file = get(s.args, "src", 0) ?? "";
      if (!file) err(`${where}: no file name.`);
      need(file, where);
      alt(get(s.args, "alt", 1), file, where);
      const side = get(s.args, "side");
      if (side && !["left", "right"].includes(side)) err(`${where}: side="${side}" should be left or right.`);
      const size = get(s.args, "size");
      if (size && !["s", "m", "l", "small", "medium", "large"].includes(size)) err(`${where}: size="${size}" should be s, m or l.`);
      if (s.name === "wide" && (size || side)) err(`${where}: wide is always full width; size= and side= are for photo.`);
      if (side && ["boarding-pass", "postcard", "travel", "arrival"].includes(get(s.args, "frame") ?? "")) err(`${where}: a ${get(s.args, "frame")} is too wide to sit beside the text.`);
    } else if (s.name === "moment") {
      if (!get(s.args, "title", 0)) err(`${where}: a moment needs a heading.`);
      const file = get(s.args, "photo", 4);
      if (file) {
        need(file, where);
        alt(get(s.args, "alt", 5), file, where);
      }
      const look = get(s.args, "look", 6);
      if (look && !MOMENT_LOOKS.some(([id]) => id === look)) err(`${where}: look="${look}" should be polaroid, split, full or taped.`);
    } else if (s.name === "story") {
      const steps = storySteps(s.content);
      if (!steps.length) err(`${where}: no steps. Start each with "@ file | alt".`);
      for (const st of steps) {
        need(st.file, where);
        alt(st.alt, st.file, where);
      }
    } else if (layout) {
      const lines2 = photoLines(s.content);
      if (!lines2.length) err(`${where}: no photos. One "file | alt" a line.`);
      for (const l of lines2) {
        need(l.file, where);
        alt(l.alt, l.file, where);
      }
      const [min, max] = COUNTS[s.name] ?? [1, 99];
      if (lines2.length && (lines2.length < min || lines2.length > max)) err(`${where}: takes ${min}${max < 99 ? ` to ${max}` : " or more"} photos, not ${lines2.length}.`);
    }
    if (layout) {
      const asked = get(s.args, "frame");
      if (asked) {
        const frame = MOODS[asked] ?? asked;
        if (!layout.frames.includes(frame)) err(`${where}: can't use frame="${asked}". It takes: ${layout.frames.filter(Boolean).join(", ") || "no frame"}.`);
      }
    }
  }
  const cover = String(fm.CoverPhoto ?? "");
  if (cover) need(cover, "CoverPhoto");
  for (const p of Array.isArray(fm.PilePhotos) ? fm.PilePhotos.map(String) : []) need(p, "PilePhotos");
  if (!cover && folderFiles.length) out.push({ level: "warn", text: "No cover photo: the lists and share card will use the first photo in the post.", cover: true });
  for (const f of folderFiles) if (!used.has(f)) out.push({ level: "warn", text: `"${f}" is in the folder but not in the post. It still goes into the repo.`, unused: f });
  return out;
}

// src/editor.ts
var import_view = require("@codemirror/view");
var import_obsidian = require("obsidian");
var PHOTO_LAYOUTS = /* @__PURE__ */ new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);
var TAG2 = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
var PHOTO_ARG = /(?:^|\s)(?:photo=)?"?([\w.-]+\.(?:jpe?g|png|webp|gif))"?/i;
var PHOTO_LINE = /^(@ )?([\w.-]+\.(?:jpe?g|png|webp|gif))\s*(\||$)/i;
var EDITABLE = /* @__PURE__ */ new Set(["photo", "moment", "divider"]);
var EditButton = class extends import_view.WidgetType {
  constructor(at, edit2) {
    super();
    this.at = at;
    this.edit = edit2;
  }
  eq(other2) {
    return other2.at === this.at;
  }
  toDOM(view) {
    const b = document.createElement("button");
    b.className = "hs-edit";
    b.textContent = "\u270E";
    b.title = "Change it";
    b.setAttribute("aria-label", "Change it");
    b.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.edit(view, this.at);
    });
    b.addEventListener("touchend", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.edit(view, this.at);
    });
    return b;
  }
  ignoreEvent() {
    return true;
  }
};
var Thumb = class extends import_view.WidgetType {
  constructor(src) {
    super();
    this.src = src;
  }
  eq(other2) {
    return other2.src === this.src;
  }
  toDOM() {
    const img = document.createElement("img");
    img.src = this.src;
    img.className = "hs-thumb";
    img.alt = "";
    return img;
  }
  ignoreEvent() {
    return false;
  }
};
function kind(name) {
  if (PHOTO_LAYOUTS.has(name)) return "photo";
  if (name === "moment") return "moment";
  if (name === "divider") return "divider";
  return "block";
}
function build(view, resolve, edit2) {
  const all = [];
  const file = view.state.field(import_obsidian.editorInfoField, false)?.file ?? null;
  const thumb = (photo) => {
    const src = resolve(file, photo);
    return src ? import_view.Decoration.widget({ widget: new Thumb(src), side: 1 }) : null;
  };
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      const text2 = line.text;
      const found = [];
      const row = PHOTO_LINE.exec(text2);
      if (row) {
        const t = thumb(row[2]);
        const start = line.from + (row[1]?.length ?? 0);
        if (t) found.push({ from: start, to: start, deco: t });
        found.push({ from: start, to: start + row[2].length, deco: import_view.Decoration.mark({ class: "hs-file" }) });
      }
      TAG2.lastIndex = 0;
      let m;
      while (m = TAG2.exec(text2)) {
        const a = line.from + m.index, z = a + m[0].length;
        const k = kind(m[2]);
        const nameAt = a + m[0].indexOf(m[2], 3);
        found.push({ from: a, to: z, deco: import_view.Decoration.mark({ class: `hs-sc hs-sc--${k}${m[1] ? " hs-sc--close" : ""}` }) });
        found.push({ from: nameAt, to: nameAt + m[2].length, deco: import_view.Decoration.mark({ class: "hs-sc-name" }) });
        if (!m[1] && EDITABLE.has(k)) found.push({ from: z, to: z, deco: import_view.Decoration.widget({ widget: new EditButton(a, edit2), side: 2 }) });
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
  return import_view.Decoration.set(all, true);
}
function shortcodeHighlighter(resolve, edit2) {
  return import_view.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view, resolve, edit2);
      }
      update(u) {
        if (u.docChanged || u.viewportChanged) this.decorations = build(u.view, resolve, edit2);
      }
    },
    { decorations: (v) => v.decorations }
  );
}

// src/preview.ts
var import_obsidian2 = require("obsidian");

// node_modules/marked/lib/marked.esm.js
function _getDefaults() {
  return {
    async: false,
    breaks: false,
    extensions: null,
    gfm: true,
    hooks: null,
    pedantic: false,
    renderer: null,
    silent: false,
    tokenizer: null,
    walkTokens: null
  };
}
var _defaults = _getDefaults();
function changeDefaults(newDefaults) {
  _defaults = newDefaults;
}
var noopTest = { exec: () => null };
function edit(regex, opt = "") {
  let source = typeof regex === "string" ? regex : regex.source;
  const obj = {
    replace: (name, val) => {
      let valSource = typeof val === "string" ? val : val.source;
      valSource = valSource.replace(other.caret, "$1");
      source = source.replace(name, valSource);
      return obj;
    },
    getRegex: () => {
      return new RegExp(source, opt);
    }
  };
  return obj;
}
var other = {
  codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
  outputLinkReplace: /\\([\[\]])/g,
  indentCodeCompensation: /^(\s+)(?:```)/,
  beginningSpace: /^\s+/,
  endingHash: /#$/,
  startingSpaceChar: /^ /,
  endingSpaceChar: / $/,
  nonSpaceChar: /[^ ]/,
  newLineCharGlobal: /\n/g,
  tabCharGlobal: /\t/g,
  multipleSpaceGlobal: /\s+/g,
  blankLine: /^[ \t]*$/,
  doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
  blockquoteStart: /^ {0,3}>/,
  blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
  blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
  listReplaceTabs: /^\t+/,
  listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
  listIsTask: /^\[[ xX]\] /,
  listReplaceTask: /^\[[ xX]\] +/,
  anyLine: /\n.*\n/,
  hrefBrackets: /^<(.*)>$/,
  tableDelimiter: /[:|]/,
  tableAlignChars: /^\||\| *$/g,
  tableRowBlankLine: /\n[ \t]*$/,
  tableAlignRight: /^ *-+: *$/,
  tableAlignCenter: /^ *:-+: *$/,
  tableAlignLeft: /^ *:-+ *$/,
  startATag: /^<a /i,
  endATag: /^<\/a>/i,
  startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
  endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
  startAngleBracket: /^</,
  endAngleBracket: />$/,
  pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
  unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
  escapeTest: /[&<>"']/,
  escapeReplace: /[&<>"']/g,
  escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
  escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
  unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,
  caret: /(^|[^\[])\^/g,
  percentDecode: /%25/g,
  findPipe: /\|/g,
  splitPipe: / \|/,
  slashPipe: /\\\|/g,
  carriageReturn: /\r\n|\r/g,
  spaceLine: /^ +$/gm,
  notSpaceStart: /^\S*/,
  endingNewline: /\n$/,
  listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
  nextBulletRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
  hrRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
  fencesBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:\`\`\`|~~~)`),
  headingBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}#`),
  htmlBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}<(?:[a-z].*>|!--)`, "i")
};
var newline = /^(?:[ \t]*(?:\n|$))+/;
var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var bullet = /(?:[*+-]|\d{1,9}[.)])/;
var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var lheading = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var lheadingGfm = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
var blockText = /^[^\n]+/;
var _blockLabel = /(?!\s*\])(?:\\.|[^\[\]\\])+/;
var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var list = edit(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var html = edit(
  "^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))",
  "i"
).replace("comment", _comment).replace("tag", _tag).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var paragraph = edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockquote = edit(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", paragraph).getRegex();
var blockNormal = {
  blockquote,
  code: blockCode,
  def,
  fences,
  heading,
  hr,
  html,
  lheading,
  list,
  newline,
  paragraph,
  table: noopTest,
  text: blockText
};
var gfmTable = edit(
  "^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)"
).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockGfm = {
  ...blockNormal,
  lheading: lheadingGfm,
  table: gfmTable,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", gfmTable).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex()
};
var blockPedantic = {
  ...blockNormal,
  html: edit(
    `^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`
  ).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
  heading: /^(#{1,6})(.*)(?:\n+|$)/,
  fences: noopTest,
  // fences not supported
  lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("lheading", lheading).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
};
var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var br = /^( {2,}|\\)\n(?!\s*$)/;
var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var _punctuation = /[\p{P}\p{S}]/u;
var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
var blockSkip = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g;
var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;
var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimUnd = edit(
  "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)",
  "gu"
).replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var anyPunctuation = edit(/\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
var autolink = edit(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
var tag = edit(
  "^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>"
).replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var _inlineLabel = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
var link = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
var reflinkSearch = edit("reflink|nolink(?!\\()", "g").replace("reflink", reflink).replace("nolink", nolink).getRegex();
var inlineNormal = {
  _backpedal: noopTest,
  // only used for GFM url
  anyPunctuation,
  autolink,
  blockSkip,
  br,
  code: inlineCode,
  del: noopTest,
  emStrongLDelim,
  emStrongRDelimAst,
  emStrongRDelimUnd,
  escape,
  link,
  nolink,
  punctuation,
  reflink,
  reflinkSearch,
  tag,
  text: inlineText,
  url: noopTest
};
var inlinePedantic = {
  ...inlineNormal,
  link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
  reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
};
var inlineGfm = {
  ...inlineNormal,
  emStrongRDelimAst: emStrongRDelimAstGfm,
  emStrongLDelim: emStrongLDelimGfm,
  url: edit(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
  _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
  del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
  text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
};
var inlineBreaks = {
  ...inlineGfm,
  br: edit(br).replace("{2,}", "*").getRegex(),
  text: edit(inlineGfm.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
};
var block = {
  normal: blockNormal,
  gfm: blockGfm,
  pedantic: blockPedantic
};
var inline = {
  normal: inlineNormal,
  gfm: inlineGfm,
  breaks: inlineBreaks,
  pedantic: inlinePedantic
};
var escapeReplacements = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
var getEscapeReplacement = (ch) => escapeReplacements[ch];
function escape2(html2, encode) {
  if (encode) {
    if (other.escapeTest.test(html2)) {
      return html2.replace(other.escapeReplace, getEscapeReplacement);
    }
  } else {
    if (other.escapeTestNoEncode.test(html2)) {
      return html2.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
    }
  }
  return html2;
}
function cleanUrl(href) {
  try {
    href = encodeURI(href).replace(other.percentDecode, "%");
  } catch {
    return null;
  }
  return href;
}
function splitCells(tableRow, count) {
  const row = tableRow.replace(other.findPipe, (match, offset, str) => {
    let escaped = false;
    let curr = offset;
    while (--curr >= 0 && str[curr] === "\\") escaped = !escaped;
    if (escaped) {
      return "|";
    } else {
      return " |";
    }
  }), cells = row.split(other.splitPipe);
  let i = 0;
  if (!cells[0].trim()) {
    cells.shift();
  }
  if (cells.length > 0 && !cells.at(-1)?.trim()) {
    cells.pop();
  }
  if (count) {
    if (cells.length > count) {
      cells.splice(count);
    } else {
      while (cells.length < count) cells.push("");
    }
  }
  for (; i < cells.length; i++) {
    cells[i] = cells[i].trim().replace(other.slashPipe, "|");
  }
  return cells;
}
function rtrim(str, c, invert) {
  const l = str.length;
  if (l === 0) {
    return "";
  }
  let suffLen = 0;
  while (suffLen < l) {
    const currChar = str.charAt(l - suffLen - 1);
    if (currChar === c && !invert) {
      suffLen++;
    } else if (currChar !== c && invert) {
      suffLen++;
    } else {
      break;
    }
  }
  return str.slice(0, l - suffLen);
}
function findClosingBracket(str, b) {
  if (str.indexOf(b[1]) === -1) {
    return -1;
  }
  let level = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "\\") {
      i++;
    } else if (str[i] === b[0]) {
      level++;
    } else if (str[i] === b[1]) {
      level--;
      if (level < 0) {
        return i;
      }
    }
  }
  if (level > 0) {
    return -2;
  }
  return -1;
}
function outputLink(cap, link2, raw, lexer2, rules) {
  const href = link2.href;
  const title = link2.title || null;
  const text2 = cap[1].replace(rules.other.outputLinkReplace, "$1");
  lexer2.state.inLink = true;
  const token = {
    type: cap[0].charAt(0) === "!" ? "image" : "link",
    raw,
    href,
    title,
    text: text2,
    tokens: lexer2.inlineTokens(text2)
  };
  lexer2.state.inLink = false;
  return token;
}
function indentCodeCompensation(raw, text2, rules) {
  const matchIndentToCode = raw.match(rules.other.indentCodeCompensation);
  if (matchIndentToCode === null) {
    return text2;
  }
  const indentToCode = matchIndentToCode[1];
  return text2.split("\n").map((node) => {
    const matchIndentInNode = node.match(rules.other.beginningSpace);
    if (matchIndentInNode === null) {
      return node;
    }
    const [indentInNode] = matchIndentInNode;
    if (indentInNode.length >= indentToCode.length) {
      return node.slice(indentToCode.length);
    }
    return node;
  }).join("\n");
}
var _Tokenizer = class {
  // set by the lexer
  constructor(options2) {
    __publicField(this, "options");
    __publicField(this, "rules");
    // set by the lexer
    __publicField(this, "lexer");
    this.options = options2 || _defaults;
  }
  space(src) {
    const cap = this.rules.block.newline.exec(src);
    if (cap && cap[0].length > 0) {
      return {
        type: "space",
        raw: cap[0]
      };
    }
  }
  code(src) {
    const cap = this.rules.block.code.exec(src);
    if (cap) {
      const text2 = cap[0].replace(this.rules.other.codeRemoveIndent, "");
      return {
        type: "code",
        raw: cap[0],
        codeBlockStyle: "indented",
        text: !this.options.pedantic ? rtrim(text2, "\n") : text2
      };
    }
  }
  fences(src) {
    const cap = this.rules.block.fences.exec(src);
    if (cap) {
      const raw = cap[0];
      const text2 = indentCodeCompensation(raw, cap[3] || "", this.rules);
      return {
        type: "code",
        raw,
        lang: cap[2] ? cap[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : cap[2],
        text: text2
      };
    }
  }
  heading(src) {
    const cap = this.rules.block.heading.exec(src);
    if (cap) {
      let text2 = cap[2].trim();
      if (this.rules.other.endingHash.test(text2)) {
        const trimmed = rtrim(text2, "#");
        if (this.options.pedantic) {
          text2 = trimmed.trim();
        } else if (!trimmed || this.rules.other.endingSpaceChar.test(trimmed)) {
          text2 = trimmed.trim();
        }
      }
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[1].length,
        text: text2,
        tokens: this.lexer.inline(text2)
      };
    }
  }
  hr(src) {
    const cap = this.rules.block.hr.exec(src);
    if (cap) {
      return {
        type: "hr",
        raw: rtrim(cap[0], "\n")
      };
    }
  }
  blockquote(src) {
    const cap = this.rules.block.blockquote.exec(src);
    if (cap) {
      let lines2 = rtrim(cap[0], "\n").split("\n");
      let raw = "";
      let text2 = "";
      const tokens = [];
      while (lines2.length > 0) {
        let inBlockquote = false;
        const currentLines = [];
        let i;
        for (i = 0; i < lines2.length; i++) {
          if (this.rules.other.blockquoteStart.test(lines2[i])) {
            currentLines.push(lines2[i]);
            inBlockquote = true;
          } else if (!inBlockquote) {
            currentLines.push(lines2[i]);
          } else {
            break;
          }
        }
        lines2 = lines2.slice(i);
        const currentRaw = currentLines.join("\n");
        const currentText = currentRaw.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
        raw = raw ? `${raw}
${currentRaw}` : currentRaw;
        text2 = text2 ? `${text2}
${currentText}` : currentText;
        const top = this.lexer.state.top;
        this.lexer.state.top = true;
        this.lexer.blockTokens(currentText, tokens, true);
        this.lexer.state.top = top;
        if (lines2.length === 0) {
          break;
        }
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "code") {
          break;
        } else if (lastToken?.type === "blockquote") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines2.join("\n");
          const newToken = this.blockquote(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.text.length) + newToken.text;
          break;
        } else if (lastToken?.type === "list") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines2.join("\n");
          const newToken = this.list(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.raw.length) + newToken.raw;
          lines2 = newText.substring(tokens.at(-1).raw.length).split("\n");
          continue;
        }
      }
      return {
        type: "blockquote",
        raw,
        tokens,
        text: text2
      };
    }
  }
  list(src) {
    let cap = this.rules.block.list.exec(src);
    if (cap) {
      let bull = cap[1].trim();
      const isordered = bull.length > 1;
      const list2 = {
        type: "list",
        raw: "",
        ordered: isordered,
        start: isordered ? +bull.slice(0, -1) : "",
        loose: false,
        items: []
      };
      bull = isordered ? `\\d{1,9}\\${bull.slice(-1)}` : `\\${bull}`;
      if (this.options.pedantic) {
        bull = isordered ? bull : "[*+-]";
      }
      const itemRegex = this.rules.other.listItemRegex(bull);
      let endsWithBlankLine = false;
      while (src) {
        let endEarly = false;
        let raw = "";
        let itemContents = "";
        if (!(cap = itemRegex.exec(src))) {
          break;
        }
        if (this.rules.block.hr.test(src)) {
          break;
        }
        raw = cap[0];
        src = src.substring(raw.length);
        let line = cap[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (t) => " ".repeat(3 * t.length));
        let nextLine = src.split("\n", 1)[0];
        let blankLine = !line.trim();
        let indent = 0;
        if (this.options.pedantic) {
          indent = 2;
          itemContents = line.trimStart();
        } else if (blankLine) {
          indent = cap[1].length + 1;
        } else {
          indent = cap[2].search(this.rules.other.nonSpaceChar);
          indent = indent > 4 ? 1 : indent;
          itemContents = line.slice(indent);
          indent += cap[1].length;
        }
        if (blankLine && this.rules.other.blankLine.test(nextLine)) {
          raw += nextLine + "\n";
          src = src.substring(nextLine.length + 1);
          endEarly = true;
        }
        if (!endEarly) {
          const nextBulletRegex = this.rules.other.nextBulletRegex(indent);
          const hrRegex = this.rules.other.hrRegex(indent);
          const fencesBeginRegex = this.rules.other.fencesBeginRegex(indent);
          const headingBeginRegex = this.rules.other.headingBeginRegex(indent);
          const htmlBeginRegex = this.rules.other.htmlBeginRegex(indent);
          while (src) {
            const rawLine = src.split("\n", 1)[0];
            let nextLineWithoutTabs;
            nextLine = rawLine;
            if (this.options.pedantic) {
              nextLine = nextLine.replace(this.rules.other.listReplaceNesting, "  ");
              nextLineWithoutTabs = nextLine;
            } else {
              nextLineWithoutTabs = nextLine.replace(this.rules.other.tabCharGlobal, "    ");
            }
            if (fencesBeginRegex.test(nextLine)) {
              break;
            }
            if (headingBeginRegex.test(nextLine)) {
              break;
            }
            if (htmlBeginRegex.test(nextLine)) {
              break;
            }
            if (nextBulletRegex.test(nextLine)) {
              break;
            }
            if (hrRegex.test(nextLine)) {
              break;
            }
            if (nextLineWithoutTabs.search(this.rules.other.nonSpaceChar) >= indent || !nextLine.trim()) {
              itemContents += "\n" + nextLineWithoutTabs.slice(indent);
            } else {
              if (blankLine) {
                break;
              }
              if (line.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4) {
                break;
              }
              if (fencesBeginRegex.test(line)) {
                break;
              }
              if (headingBeginRegex.test(line)) {
                break;
              }
              if (hrRegex.test(line)) {
                break;
              }
              itemContents += "\n" + nextLine;
            }
            if (!blankLine && !nextLine.trim()) {
              blankLine = true;
            }
            raw += rawLine + "\n";
            src = src.substring(rawLine.length + 1);
            line = nextLineWithoutTabs.slice(indent);
          }
        }
        if (!list2.loose) {
          if (endsWithBlankLine) {
            list2.loose = true;
          } else if (this.rules.other.doubleBlankLine.test(raw)) {
            endsWithBlankLine = true;
          }
        }
        let istask = null;
        let ischecked;
        if (this.options.gfm) {
          istask = this.rules.other.listIsTask.exec(itemContents);
          if (istask) {
            ischecked = istask[0] !== "[ ] ";
            itemContents = itemContents.replace(this.rules.other.listReplaceTask, "");
          }
        }
        list2.items.push({
          type: "list_item",
          raw,
          task: !!istask,
          checked: ischecked,
          loose: false,
          text: itemContents,
          tokens: []
        });
        list2.raw += raw;
      }
      const lastItem = list2.items.at(-1);
      if (lastItem) {
        lastItem.raw = lastItem.raw.trimEnd();
        lastItem.text = lastItem.text.trimEnd();
      } else {
        return;
      }
      list2.raw = list2.raw.trimEnd();
      for (let i = 0; i < list2.items.length; i++) {
        this.lexer.state.top = false;
        list2.items[i].tokens = this.lexer.blockTokens(list2.items[i].text, []);
        if (!list2.loose) {
          const spacers = list2.items[i].tokens.filter((t) => t.type === "space");
          const hasMultipleLineBreaks = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
          list2.loose = hasMultipleLineBreaks;
        }
      }
      if (list2.loose) {
        for (let i = 0; i < list2.items.length; i++) {
          list2.items[i].loose = true;
        }
      }
      return list2;
    }
  }
  html(src) {
    const cap = this.rules.block.html.exec(src);
    if (cap) {
      const token = {
        type: "html",
        block: true,
        raw: cap[0],
        pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
        text: cap[0]
      };
      return token;
    }
  }
  def(src) {
    const cap = this.rules.block.def.exec(src);
    if (cap) {
      const tag2 = cap[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " ");
      const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
      const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
      return {
        type: "def",
        tag: tag2,
        raw: cap[0],
        href,
        title
      };
    }
  }
  table(src) {
    const cap = this.rules.block.table.exec(src);
    if (!cap) {
      return;
    }
    if (!this.rules.other.tableDelimiter.test(cap[2])) {
      return;
    }
    const headers = splitCells(cap[1]);
    const aligns = cap[2].replace(this.rules.other.tableAlignChars, "").split("|");
    const rows = cap[3]?.trim() ? cap[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [];
    const item = {
      type: "table",
      raw: cap[0],
      header: [],
      align: [],
      rows: []
    };
    if (headers.length !== aligns.length) {
      return;
    }
    for (const align of aligns) {
      if (this.rules.other.tableAlignRight.test(align)) {
        item.align.push("right");
      } else if (this.rules.other.tableAlignCenter.test(align)) {
        item.align.push("center");
      } else if (this.rules.other.tableAlignLeft.test(align)) {
        item.align.push("left");
      } else {
        item.align.push(null);
      }
    }
    for (let i = 0; i < headers.length; i++) {
      item.header.push({
        text: headers[i],
        tokens: this.lexer.inline(headers[i]),
        header: true,
        align: item.align[i]
      });
    }
    for (const row of rows) {
      item.rows.push(splitCells(row, item.header.length).map((cell, i) => {
        return {
          text: cell,
          tokens: this.lexer.inline(cell),
          header: false,
          align: item.align[i]
        };
      }));
    }
    return item;
  }
  lheading(src) {
    const cap = this.rules.block.lheading.exec(src);
    if (cap) {
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[2].charAt(0) === "=" ? 1 : 2,
        text: cap[1],
        tokens: this.lexer.inline(cap[1])
      };
    }
  }
  paragraph(src) {
    const cap = this.rules.block.paragraph.exec(src);
    if (cap) {
      const text2 = cap[1].charAt(cap[1].length - 1) === "\n" ? cap[1].slice(0, -1) : cap[1];
      return {
        type: "paragraph",
        raw: cap[0],
        text: text2,
        tokens: this.lexer.inline(text2)
      };
    }
  }
  text(src) {
    const cap = this.rules.block.text.exec(src);
    if (cap) {
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        tokens: this.lexer.inline(cap[0])
      };
    }
  }
  escape(src) {
    const cap = this.rules.inline.escape.exec(src);
    if (cap) {
      return {
        type: "escape",
        raw: cap[0],
        text: cap[1]
      };
    }
  }
  tag(src) {
    const cap = this.rules.inline.tag.exec(src);
    if (cap) {
      if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) {
        this.lexer.state.inLink = true;
      } else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) {
        this.lexer.state.inLink = false;
      }
      if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = true;
      } else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = false;
      }
      return {
        type: "html",
        raw: cap[0],
        inLink: this.lexer.state.inLink,
        inRawBlock: this.lexer.state.inRawBlock,
        block: false,
        text: cap[0]
      };
    }
  }
  link(src) {
    const cap = this.rules.inline.link.exec(src);
    if (cap) {
      const trimmedUrl = cap[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
        if (!this.rules.other.endAngleBracket.test(trimmedUrl)) {
          return;
        }
        const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
        if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) {
          return;
        }
      } else {
        const lastParenIndex = findClosingBracket(cap[2], "()");
        if (lastParenIndex === -2) {
          return;
        }
        if (lastParenIndex > -1) {
          const start = cap[0].indexOf("!") === 0 ? 5 : 4;
          const linkLen = start + cap[1].length + lastParenIndex;
          cap[2] = cap[2].substring(0, lastParenIndex);
          cap[0] = cap[0].substring(0, linkLen).trim();
          cap[3] = "";
        }
      }
      let href = cap[2];
      let title = "";
      if (this.options.pedantic) {
        const link2 = this.rules.other.pedanticHrefTitle.exec(href);
        if (link2) {
          href = link2[1];
          title = link2[3];
        }
      } else {
        title = cap[3] ? cap[3].slice(1, -1) : "";
      }
      href = href.trim();
      if (this.rules.other.startAngleBracket.test(href)) {
        if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) {
          href = href.slice(1);
        } else {
          href = href.slice(1, -1);
        }
      }
      return outputLink(cap, {
        href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
        title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
      }, cap[0], this.lexer, this.rules);
    }
  }
  reflink(src, links) {
    let cap;
    if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
      const linkString = (cap[2] || cap[1]).replace(this.rules.other.multipleSpaceGlobal, " ");
      const link2 = links[linkString.toLowerCase()];
      if (!link2) {
        const text2 = cap[0].charAt(0);
        return {
          type: "text",
          raw: text2,
          text: text2
        };
      }
      return outputLink(cap, link2, cap[0], this.lexer, this.rules);
    }
  }
  emStrong(src, maskedSrc, prevChar = "") {
    let match = this.rules.inline.emStrongLDelim.exec(src);
    if (!match) return;
    if (match[3] && prevChar.match(this.rules.other.unicodeAlphaNumeric)) return;
    const nextChar = match[1] || match[2] || "";
    if (!nextChar || !prevChar || this.rules.inline.punctuation.exec(prevChar)) {
      const lLength = [...match[0]].length - 1;
      let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0;
      const endReg = match[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      endReg.lastIndex = 0;
      maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
      while ((match = endReg.exec(maskedSrc)) != null) {
        rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
        if (!rDelim) continue;
        rLength = [...rDelim].length;
        if (match[3] || match[4]) {
          delimTotal += rLength;
          continue;
        } else if (match[5] || match[6]) {
          if (lLength % 3 && !((lLength + rLength) % 3)) {
            midDelimTotal += rLength;
            continue;
          }
        }
        delimTotal -= rLength;
        if (delimTotal > 0) continue;
        rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
        const lastCharLength = [...match[0]][0].length;
        const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
        if (Math.min(lLength, rLength) % 2) {
          const text22 = raw.slice(1, -1);
          return {
            type: "em",
            raw,
            text: text22,
            tokens: this.lexer.inlineTokens(text22)
          };
        }
        const text2 = raw.slice(2, -2);
        return {
          type: "strong",
          raw,
          text: text2,
          tokens: this.lexer.inlineTokens(text2)
        };
      }
    }
  }
  codespan(src) {
    const cap = this.rules.inline.code.exec(src);
    if (cap) {
      let text2 = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
      const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text2);
      const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text2) && this.rules.other.endingSpaceChar.test(text2);
      if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) {
        text2 = text2.substring(1, text2.length - 1);
      }
      return {
        type: "codespan",
        raw: cap[0],
        text: text2
      };
    }
  }
  br(src) {
    const cap = this.rules.inline.br.exec(src);
    if (cap) {
      return {
        type: "br",
        raw: cap[0]
      };
    }
  }
  del(src) {
    const cap = this.rules.inline.del.exec(src);
    if (cap) {
      return {
        type: "del",
        raw: cap[0],
        text: cap[2],
        tokens: this.lexer.inlineTokens(cap[2])
      };
    }
  }
  autolink(src) {
    const cap = this.rules.inline.autolink.exec(src);
    if (cap) {
      let text2, href;
      if (cap[2] === "@") {
        text2 = cap[1];
        href = "mailto:" + text2;
      } else {
        text2 = cap[1];
        href = text2;
      }
      return {
        type: "link",
        raw: cap[0],
        text: text2,
        href,
        tokens: [
          {
            type: "text",
            raw: text2,
            text: text2
          }
        ]
      };
    }
  }
  url(src) {
    let cap;
    if (cap = this.rules.inline.url.exec(src)) {
      let text2, href;
      if (cap[2] === "@") {
        text2 = cap[0];
        href = "mailto:" + text2;
      } else {
        let prevCapZero;
        do {
          prevCapZero = cap[0];
          cap[0] = this.rules.inline._backpedal.exec(cap[0])?.[0] ?? "";
        } while (prevCapZero !== cap[0]);
        text2 = cap[0];
        if (cap[1] === "www.") {
          href = "http://" + cap[0];
        } else {
          href = cap[0];
        }
      }
      return {
        type: "link",
        raw: cap[0],
        text: text2,
        href,
        tokens: [
          {
            type: "text",
            raw: text2,
            text: text2
          }
        ]
      };
    }
  }
  inlineText(src) {
    const cap = this.rules.inline.text.exec(src);
    if (cap) {
      const escaped = this.lexer.state.inRawBlock;
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        escaped
      };
    }
  }
};
var _Lexer = class __Lexer {
  constructor(options2) {
    __publicField(this, "tokens");
    __publicField(this, "options");
    __publicField(this, "state");
    __publicField(this, "tokenizer");
    __publicField(this, "inlineQueue");
    this.tokens = [];
    this.tokens.links = /* @__PURE__ */ Object.create(null);
    this.options = options2 || _defaults;
    this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
    this.tokenizer = this.options.tokenizer;
    this.tokenizer.options = this.options;
    this.tokenizer.lexer = this;
    this.inlineQueue = [];
    this.state = {
      inLink: false,
      inRawBlock: false,
      top: true
    };
    const rules = {
      other,
      block: block.normal,
      inline: inline.normal
    };
    if (this.options.pedantic) {
      rules.block = block.pedantic;
      rules.inline = inline.pedantic;
    } else if (this.options.gfm) {
      rules.block = block.gfm;
      if (this.options.breaks) {
        rules.inline = inline.breaks;
      } else {
        rules.inline = inline.gfm;
      }
    }
    this.tokenizer.rules = rules;
  }
  /**
   * Expose Rules
   */
  static get rules() {
    return {
      block,
      inline
    };
  }
  /**
   * Static Lex Method
   */
  static lex(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.lex(src);
  }
  /**
   * Static Lex Inline Method
   */
  static lexInline(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.inlineTokens(src);
  }
  /**
   * Preprocessing
   */
  lex(src) {
    src = src.replace(other.carriageReturn, "\n");
    this.blockTokens(src, this.tokens);
    for (let i = 0; i < this.inlineQueue.length; i++) {
      const next = this.inlineQueue[i];
      this.inlineTokens(next.src, next.tokens);
    }
    this.inlineQueue = [];
    return this.tokens;
  }
  blockTokens(src, tokens = [], lastParagraphClipped = false) {
    if (this.options.pedantic) {
      src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
    }
    while (src) {
      let token;
      if (this.options.extensions?.block?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.space(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.raw.length === 1 && lastToken !== void 0) {
          lastToken.raw += "\n";
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.code(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.fences(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.heading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.hr(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.blockquote(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.list(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.html(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.def(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.raw;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else if (!this.tokens.links[token.tag]) {
          this.tokens.links[token.tag] = {
            href: token.href,
            title: token.title
          };
        }
        continue;
      }
      if (token = this.tokenizer.table(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.lheading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startBlock) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startBlock.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
        const lastToken = tokens.at(-1);
        if (lastParagraphClipped && lastToken?.type === "paragraph") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        lastParagraphClipped = cutSrc.length !== src.length;
        src = src.substring(token.raw.length);
        continue;
      }
      if (token = this.tokenizer.text(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    this.state.top = true;
    return tokens;
  }
  inline(src, tokens = []) {
    this.inlineQueue.push({ src, tokens });
    return tokens;
  }
  /**
   * Lexing/Compiling
   */
  inlineTokens(src, tokens = []) {
    let maskedSrc = src;
    let match = null;
    if (this.tokens.links) {
      const links = Object.keys(this.tokens.links);
      if (links.length > 0) {
        while ((match = this.tokenizer.rules.inline.reflinkSearch.exec(maskedSrc)) != null) {
          if (links.includes(match[0].slice(match[0].lastIndexOf("[") + 1, -1))) {
            maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex);
          }
        }
      }
    }
    while ((match = this.tokenizer.rules.inline.anyPunctuation.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "++" + maskedSrc.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
    }
    while ((match = this.tokenizer.rules.inline.blockSkip.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
    }
    let keepPrevChar = false;
    let prevChar = "";
    while (src) {
      if (!keepPrevChar) {
        prevChar = "";
      }
      keepPrevChar = false;
      let token;
      if (this.options.extensions?.inline?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.escape(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.tag(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.link(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.reflink(src, this.tokens.links)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.type === "text" && lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.codespan(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.br(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.del(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.autolink(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (!this.state.inLink && (token = this.tokenizer.url(src))) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startInline) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startInline.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (token = this.tokenizer.inlineText(cutSrc)) {
        src = src.substring(token.raw.length);
        if (token.raw.slice(-1) !== "_") {
          prevChar = token.raw.slice(-1);
        }
        keepPrevChar = true;
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    return tokens;
  }
};
var _Renderer = class {
  // set by the parser
  constructor(options2) {
    __publicField(this, "options");
    __publicField(this, "parser");
    this.options = options2 || _defaults;
  }
  space(token) {
    return "";
  }
  code({ text: text2, lang, escaped }) {
    const langString = (lang || "").match(other.notSpaceStart)?.[0];
    const code = text2.replace(other.endingNewline, "") + "\n";
    if (!langString) {
      return "<pre><code>" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
    }
    return '<pre><code class="language-' + escape2(langString) + '">' + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
  }
  blockquote({ tokens }) {
    const body = this.parser.parse(tokens);
    return `<blockquote>
${body}</blockquote>
`;
  }
  html({ text: text2 }) {
    return text2;
  }
  heading({ tokens, depth }) {
    return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
  }
  hr(token) {
    return "<hr>\n";
  }
  list(token) {
    const ordered = token.ordered;
    const start = token.start;
    let body = "";
    for (let j = 0; j < token.items.length; j++) {
      const item = token.items[j];
      body += this.listitem(item);
    }
    const type = ordered ? "ol" : "ul";
    const startAttr = ordered && start !== 1 ? ' start="' + start + '"' : "";
    return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
  }
  listitem(item) {
    let itemBody = "";
    if (item.task) {
      const checkbox = this.checkbox({ checked: !!item.checked });
      if (item.loose) {
        if (item.tokens[0]?.type === "paragraph") {
          item.tokens[0].text = checkbox + " " + item.tokens[0].text;
          if (item.tokens[0].tokens && item.tokens[0].tokens.length > 0 && item.tokens[0].tokens[0].type === "text") {
            item.tokens[0].tokens[0].text = checkbox + " " + escape2(item.tokens[0].tokens[0].text);
            item.tokens[0].tokens[0].escaped = true;
          }
        } else {
          item.tokens.unshift({
            type: "text",
            raw: checkbox + " ",
            text: checkbox + " ",
            escaped: true
          });
        }
      } else {
        itemBody += checkbox + " ";
      }
    }
    itemBody += this.parser.parse(item.tokens, !!item.loose);
    return `<li>${itemBody}</li>
`;
  }
  checkbox({ checked }) {
    return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox">';
  }
  paragraph({ tokens }) {
    return `<p>${this.parser.parseInline(tokens)}</p>
`;
  }
  table(token) {
    let header = "";
    let cell = "";
    for (let j = 0; j < token.header.length; j++) {
      cell += this.tablecell(token.header[j]);
    }
    header += this.tablerow({ text: cell });
    let body = "";
    for (let j = 0; j < token.rows.length; j++) {
      const row = token.rows[j];
      cell = "";
      for (let k = 0; k < row.length; k++) {
        cell += this.tablecell(row[k]);
      }
      body += this.tablerow({ text: cell });
    }
    if (body) body = `<tbody>${body}</tbody>`;
    return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
  }
  tablerow({ text: text2 }) {
    return `<tr>
${text2}</tr>
`;
  }
  tablecell(token) {
    const content = this.parser.parseInline(token.tokens);
    const type = token.header ? "th" : "td";
    const tag2 = token.align ? `<${type} align="${token.align}">` : `<${type}>`;
    return tag2 + content + `</${type}>
`;
  }
  /**
   * span level renderer
   */
  strong({ tokens }) {
    return `<strong>${this.parser.parseInline(tokens)}</strong>`;
  }
  em({ tokens }) {
    return `<em>${this.parser.parseInline(tokens)}</em>`;
  }
  codespan({ text: text2 }) {
    return `<code>${escape2(text2, true)}</code>`;
  }
  br(token) {
    return "<br>";
  }
  del({ tokens }) {
    return `<del>${this.parser.parseInline(tokens)}</del>`;
  }
  link({ href, title, tokens }) {
    const text2 = this.parser.parseInline(tokens);
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return text2;
    }
    href = cleanHref;
    let out = '<a href="' + href + '"';
    if (title) {
      out += ' title="' + escape2(title) + '"';
    }
    out += ">" + text2 + "</a>";
    return out;
  }
  image({ href, title, text: text2, tokens }) {
    if (tokens) {
      text2 = this.parser.parseInline(tokens, this.parser.textRenderer);
    }
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return escape2(text2);
    }
    href = cleanHref;
    let out = `<img src="${href}" alt="${text2}"`;
    if (title) {
      out += ` title="${escape2(title)}"`;
    }
    out += ">";
    return out;
  }
  text(token) {
    return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escape2(token.text);
  }
};
var _TextRenderer = class {
  // no need for block level renderers
  strong({ text: text2 }) {
    return text2;
  }
  em({ text: text2 }) {
    return text2;
  }
  codespan({ text: text2 }) {
    return text2;
  }
  del({ text: text2 }) {
    return text2;
  }
  html({ text: text2 }) {
    return text2;
  }
  text({ text: text2 }) {
    return text2;
  }
  link({ text: text2 }) {
    return "" + text2;
  }
  image({ text: text2 }) {
    return "" + text2;
  }
  br() {
    return "";
  }
};
var _Parser = class __Parser {
  constructor(options2) {
    __publicField(this, "options");
    __publicField(this, "renderer");
    __publicField(this, "textRenderer");
    this.options = options2 || _defaults;
    this.options.renderer = this.options.renderer || new _Renderer();
    this.renderer = this.options.renderer;
    this.renderer.options = this.options;
    this.renderer.parser = this;
    this.textRenderer = new _TextRenderer();
  }
  /**
   * Static Parse Method
   */
  static parse(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parse(tokens);
  }
  /**
   * Static Parse Inline Method
   */
  static parseInline(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parseInline(tokens);
  }
  /**
   * Parse Loop
   */
  parse(tokens, top = true) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const genericToken = anyToken;
        const ret = this.options.extensions.renderers[genericToken.type].call({ parser: this }, genericToken);
        if (ret !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "paragraph", "text"].includes(genericToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "space": {
          out += this.renderer.space(token);
          continue;
        }
        case "hr": {
          out += this.renderer.hr(token);
          continue;
        }
        case "heading": {
          out += this.renderer.heading(token);
          continue;
        }
        case "code": {
          out += this.renderer.code(token);
          continue;
        }
        case "table": {
          out += this.renderer.table(token);
          continue;
        }
        case "blockquote": {
          out += this.renderer.blockquote(token);
          continue;
        }
        case "list": {
          out += this.renderer.list(token);
          continue;
        }
        case "html": {
          out += this.renderer.html(token);
          continue;
        }
        case "paragraph": {
          out += this.renderer.paragraph(token);
          continue;
        }
        case "text": {
          let textToken = token;
          let body = this.renderer.text(textToken);
          while (i + 1 < tokens.length && tokens[i + 1].type === "text") {
            textToken = tokens[++i];
            body += "\n" + this.renderer.text(textToken);
          }
          if (top) {
            out += this.renderer.paragraph({
              type: "paragraph",
              raw: body,
              text: body,
              tokens: [{ type: "text", raw: body, text: body, escaped: true }]
            });
          } else {
            out += body;
          }
          continue;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
  /**
   * Parse Inline Tokens
   */
  parseInline(tokens, renderer = this.renderer) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const ret = this.options.extensions.renderers[anyToken.type].call({ parser: this }, anyToken);
        if (ret !== false || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(anyToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "escape": {
          out += renderer.text(token);
          break;
        }
        case "html": {
          out += renderer.html(token);
          break;
        }
        case "link": {
          out += renderer.link(token);
          break;
        }
        case "image": {
          out += renderer.image(token);
          break;
        }
        case "strong": {
          out += renderer.strong(token);
          break;
        }
        case "em": {
          out += renderer.em(token);
          break;
        }
        case "codespan": {
          out += renderer.codespan(token);
          break;
        }
        case "br": {
          out += renderer.br(token);
          break;
        }
        case "del": {
          out += renderer.del(token);
          break;
        }
        case "text": {
          out += renderer.text(token);
          break;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
};
var _a;
var _Hooks = (_a = class {
  constructor(options2) {
    __publicField(this, "options");
    __publicField(this, "block");
    this.options = options2 || _defaults;
  }
  /**
   * Process markdown before marked
   */
  preprocess(markdown) {
    return markdown;
  }
  /**
   * Process HTML after marked is finished
   */
  postprocess(html2) {
    return html2;
  }
  /**
   * Process all tokens before walk tokens
   */
  processAllTokens(tokens) {
    return tokens;
  }
  /**
   * Provide function to tokenize markdown
   */
  provideLexer() {
    return this.block ? _Lexer.lex : _Lexer.lexInline;
  }
  /**
   * Provide function to parse tokens
   */
  provideParser() {
    return this.block ? _Parser.parse : _Parser.parseInline;
  }
}, __publicField(_a, "passThroughHooks", /* @__PURE__ */ new Set([
  "preprocess",
  "postprocess",
  "processAllTokens"
])), _a);
var Marked = class {
  constructor(...args) {
    __publicField(this, "defaults", _getDefaults());
    __publicField(this, "options", this.setOptions);
    __publicField(this, "parse", this.parseMarkdown(true));
    __publicField(this, "parseInline", this.parseMarkdown(false));
    __publicField(this, "Parser", _Parser);
    __publicField(this, "Renderer", _Renderer);
    __publicField(this, "TextRenderer", _TextRenderer);
    __publicField(this, "Lexer", _Lexer);
    __publicField(this, "Tokenizer", _Tokenizer);
    __publicField(this, "Hooks", _Hooks);
    this.use(...args);
  }
  /**
   * Run callback for every token
   */
  walkTokens(tokens, callback) {
    let values = [];
    for (const token of tokens) {
      values = values.concat(callback.call(this, token));
      switch (token.type) {
        case "table": {
          const tableToken = token;
          for (const cell of tableToken.header) {
            values = values.concat(this.walkTokens(cell.tokens, callback));
          }
          for (const row of tableToken.rows) {
            for (const cell of row) {
              values = values.concat(this.walkTokens(cell.tokens, callback));
            }
          }
          break;
        }
        case "list": {
          const listToken = token;
          values = values.concat(this.walkTokens(listToken.items, callback));
          break;
        }
        default: {
          const genericToken = token;
          if (this.defaults.extensions?.childTokens?.[genericToken.type]) {
            this.defaults.extensions.childTokens[genericToken.type].forEach((childTokens) => {
              const tokens2 = genericToken[childTokens].flat(Infinity);
              values = values.concat(this.walkTokens(tokens2, callback));
            });
          } else if (genericToken.tokens) {
            values = values.concat(this.walkTokens(genericToken.tokens, callback));
          }
        }
      }
    }
    return values;
  }
  use(...args) {
    const extensions = this.defaults.extensions || { renderers: {}, childTokens: {} };
    args.forEach((pack) => {
      const opts = { ...pack };
      opts.async = this.defaults.async || opts.async || false;
      if (pack.extensions) {
        pack.extensions.forEach((ext) => {
          if (!ext.name) {
            throw new Error("extension name required");
          }
          if ("renderer" in ext) {
            const prevRenderer = extensions.renderers[ext.name];
            if (prevRenderer) {
              extensions.renderers[ext.name] = function(...args2) {
                let ret = ext.renderer.apply(this, args2);
                if (ret === false) {
                  ret = prevRenderer.apply(this, args2);
                }
                return ret;
              };
            } else {
              extensions.renderers[ext.name] = ext.renderer;
            }
          }
          if ("tokenizer" in ext) {
            if (!ext.level || ext.level !== "block" && ext.level !== "inline") {
              throw new Error("extension level must be 'block' or 'inline'");
            }
            const extLevel = extensions[ext.level];
            if (extLevel) {
              extLevel.unshift(ext.tokenizer);
            } else {
              extensions[ext.level] = [ext.tokenizer];
            }
            if (ext.start) {
              if (ext.level === "block") {
                if (extensions.startBlock) {
                  extensions.startBlock.push(ext.start);
                } else {
                  extensions.startBlock = [ext.start];
                }
              } else if (ext.level === "inline") {
                if (extensions.startInline) {
                  extensions.startInline.push(ext.start);
                } else {
                  extensions.startInline = [ext.start];
                }
              }
            }
          }
          if ("childTokens" in ext && ext.childTokens) {
            extensions.childTokens[ext.name] = ext.childTokens;
          }
        });
        opts.extensions = extensions;
      }
      if (pack.renderer) {
        const renderer = this.defaults.renderer || new _Renderer(this.defaults);
        for (const prop in pack.renderer) {
          if (!(prop in renderer)) {
            throw new Error(`renderer '${prop}' does not exist`);
          }
          if (["options", "parser"].includes(prop)) {
            continue;
          }
          const rendererProp = prop;
          const rendererFunc = pack.renderer[rendererProp];
          const prevRenderer = renderer[rendererProp];
          renderer[rendererProp] = (...args2) => {
            let ret = rendererFunc.apply(renderer, args2);
            if (ret === false) {
              ret = prevRenderer.apply(renderer, args2);
            }
            return ret || "";
          };
        }
        opts.renderer = renderer;
      }
      if (pack.tokenizer) {
        const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
        for (const prop in pack.tokenizer) {
          if (!(prop in tokenizer)) {
            throw new Error(`tokenizer '${prop}' does not exist`);
          }
          if (["options", "rules", "lexer"].includes(prop)) {
            continue;
          }
          const tokenizerProp = prop;
          const tokenizerFunc = pack.tokenizer[tokenizerProp];
          const prevTokenizer = tokenizer[tokenizerProp];
          tokenizer[tokenizerProp] = (...args2) => {
            let ret = tokenizerFunc.apply(tokenizer, args2);
            if (ret === false) {
              ret = prevTokenizer.apply(tokenizer, args2);
            }
            return ret;
          };
        }
        opts.tokenizer = tokenizer;
      }
      if (pack.hooks) {
        const hooks = this.defaults.hooks || new _Hooks();
        for (const prop in pack.hooks) {
          if (!(prop in hooks)) {
            throw new Error(`hook '${prop}' does not exist`);
          }
          if (["options", "block"].includes(prop)) {
            continue;
          }
          const hooksProp = prop;
          const hooksFunc = pack.hooks[hooksProp];
          const prevHook = hooks[hooksProp];
          if (_Hooks.passThroughHooks.has(prop)) {
            hooks[hooksProp] = (arg) => {
              if (this.defaults.async) {
                return Promise.resolve(hooksFunc.call(hooks, arg)).then((ret2) => {
                  return prevHook.call(hooks, ret2);
                });
              }
              const ret = hooksFunc.call(hooks, arg);
              return prevHook.call(hooks, ret);
            };
          } else {
            hooks[hooksProp] = (...args2) => {
              let ret = hooksFunc.apply(hooks, args2);
              if (ret === false) {
                ret = prevHook.apply(hooks, args2);
              }
              return ret;
            };
          }
        }
        opts.hooks = hooks;
      }
      if (pack.walkTokens) {
        const walkTokens2 = this.defaults.walkTokens;
        const packWalktokens = pack.walkTokens;
        opts.walkTokens = function(token) {
          let values = [];
          values.push(packWalktokens.call(this, token));
          if (walkTokens2) {
            values = values.concat(walkTokens2.call(this, token));
          }
          return values;
        };
      }
      this.defaults = { ...this.defaults, ...opts };
    });
    return this;
  }
  setOptions(opt) {
    this.defaults = { ...this.defaults, ...opt };
    return this;
  }
  lexer(src, options2) {
    return _Lexer.lex(src, options2 ?? this.defaults);
  }
  parser(tokens, options2) {
    return _Parser.parse(tokens, options2 ?? this.defaults);
  }
  parseMarkdown(blockType) {
    const parse2 = (src, options2) => {
      const origOpt = { ...options2 };
      const opt = { ...this.defaults, ...origOpt };
      const throwError = this.onError(!!opt.silent, !!opt.async);
      if (this.defaults.async === true && origOpt.async === false) {
        return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      }
      if (typeof src === "undefined" || src === null) {
        return throwError(new Error("marked(): input parameter is undefined or null"));
      }
      if (typeof src !== "string") {
        return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
      }
      if (opt.hooks) {
        opt.hooks.options = opt;
        opt.hooks.block = blockType;
      }
      const lexer2 = opt.hooks ? opt.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
      const parser2 = opt.hooks ? opt.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
      if (opt.async) {
        return Promise.resolve(opt.hooks ? opt.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt)).then((tokens) => opt.hooks ? opt.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt.walkTokens ? Promise.all(this.walkTokens(tokens, opt.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt)).then((html2) => opt.hooks ? opt.hooks.postprocess(html2) : html2).catch(throwError);
      }
      try {
        if (opt.hooks) {
          src = opt.hooks.preprocess(src);
        }
        let tokens = lexer2(src, opt);
        if (opt.hooks) {
          tokens = opt.hooks.processAllTokens(tokens);
        }
        if (opt.walkTokens) {
          this.walkTokens(tokens, opt.walkTokens);
        }
        let html2 = parser2(tokens, opt);
        if (opt.hooks) {
          html2 = opt.hooks.postprocess(html2);
        }
        return html2;
      } catch (e) {
        return throwError(e);
      }
    };
    return parse2;
  }
  onError(silent, async) {
    return (e) => {
      e.message += "\nPlease report this to https://github.com/markedjs/marked.";
      if (silent) {
        const msg = "<p>An error occurred:</p><pre>" + escape2(e.message + "", true) + "</pre>";
        if (async) {
          return Promise.resolve(msg);
        }
        return msg;
      }
      if (async) {
        return Promise.reject(e);
      }
      throw e;
    };
  }
};
var markedInstance = new Marked();
function marked(src, opt) {
  return markedInstance.parse(src, opt);
}
marked.options = marked.setOptions = function(options2) {
  markedInstance.setOptions(options2);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.getDefaults = _getDefaults;
marked.defaults = _defaults;
marked.use = function(...args) {
  markedInstance.use(...args);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.walkTokens = function(tokens, callback) {
  return markedInstance.walkTokens(tokens, callback);
};
marked.parseInline = markedInstance.parseInline;
marked.Parser = _Parser;
marked.parser = _Parser.parse;
marked.Renderer = _Renderer;
marked.TextRenderer = _TextRenderer;
marked.Lexer = _Lexer;
marked.lexer = _Lexer.lex;
marked.Tokenizer = _Tokenizer;
marked.Hooks = _Hooks;
marked.parse = marked;
var options = marked.options;
var setOptions = marked.setOptions;
var use = marked.use;
var walkTokens = marked.walkTokens;
var parseInline = marked.parseInline;
var parser = _Parser.parse;
var lexer = _Lexer.lex;

// src/render.ts
var MOODS2 = {
  travel: "boarding-pass",
  arrival: "postcard",
  relax: "window",
  mission: "dossier",
  trouble: "caution",
  struggle: "stained",
  success: "gilded",
  milestone: "newspaper",
  everyday: "receipt",
  nostalgia: "deckle",
  family: "corners",
  rough: "torn",
  peaceful: "ambient",
  calm: "matted",
  cozy: "washi"
};
var esc = (s) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var text = (s) => s.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var attr = (s) => text(s).replace(/"/g, "&quot;");
var md = (s) => s && s.trim() ? marked.parse(dedent(s), { async: false, gfm: true }).trim() : "";
var inline2 = (s) => s && s.trim() ? marked.parseInline(s.trim(), { async: false, gfm: true }) : "";
var num = (v, places) => String(Number(v.toFixed(places)));
function dedent(s) {
  const lines2 = s.replace(/\r/g, "").split("\n");
  const indent = Math.min(...lines2.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length), 99);
  return lines2.map((l) => l.slice(Math.min(indent, l.length - l.trimStart().length))).join("\n");
}
var Seeded = class {
  constructor(seed) {
    this.h = 2166136261;
    for (let i = 0; i < seed.length; i++) this.h = Math.imul((this.h ^ seed.charCodeAt(i)) >>> 0, 16777619) >>> 0;
  }
  step() {
    this.h = Math.imul(this.h, 1664525) + 1013904223 >>> 0;
    return this.h;
  }
  int(min, max) {
    return min + (this.step() >>> 8) % (max - min);
  }
  real() {
    return (this.step() >>> 8) / 16777216;
  }
};
var deco = (cls, t) => `<span${cls ? ` class="${cls}"` : ""} data-t="${attr(t)}" aria-hidden="true"></span>`;
var small = (t) => `<small data-t="${attr(t)}" aria-hidden="true"></small>`;
var field = (name, value) => `<span>${small(name)}${value}</span>`;
var icon = (id) => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
function whereSpan(place, date) {
  const w = [place, date].filter((s) => s && s.trim()).map((s) => text(s)).join(" \xB7 ");
  return w ? `<span class="ph-where">${w}</span>` : "";
}
var plain = (place, date) => [place, date].filter((s) => s && s.trim()).map((s) => text(s)).join(" \xB7 ");
var capWrap = (cap, where) => !cap && !where ? "" : `<figcaption>${cap}${where}</figcaption>`;
function tornEdge(seed, depth = 7) {
  const r = new Seeded(seed);
  const n = 28;
  const top = Array.from({ length: n + 1 }, (_, i) => `${num(i * 100 / n, 2)}% ${num(r.real() * depth, 1)}px`);
  const bottom = Array.from({ length: n + 1 }, (_, i) => n - i).map((i) => `${num(i * 100 / n, 2)}% calc(100% - ${num(r.real() * depth, 1)}px)`);
  return "clip-path:polygon(" + [...top, ...bottom].join(",") + ")";
}
function route(place, home) {
  if (!place || !place.trim()) return [home, "\u2014"];
  for (const sep of ["\u2192", "->", " to ", " \u09A5\u09C7\u0995\u09C7 "]) {
    const i = place.toLowerCase().indexOf(sep);
    if (i > 0) return [text(place.slice(0, i)), text(place.slice(i + sep.length))];
  }
  return [home, text(place)];
}
function cracks(rnd) {
  const cx = rnd.int(55, 75), cy = rnd.int(25, 45);
  let d = "";
  const inner = [], ring = [];
  const spokes = 11;
  for (let k = 0; k < spokes; k++) {
    let a = (k * 360 / spokes + rnd.int(-12, 12)) * Math.PI / 180, x = cx, y = cy;
    d += `M${num(x, 1)} ${num(y, 1)}`;
    for (let s = 0; s < 24 && x > -2 && x < 102 && y > -2 && y < 102; s++) {
      const len = rnd.int(5, 13);
      a += rnd.int(-16, 16) * Math.PI / 180;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      d += `L${num(x, 1)} ${num(y, 1)}`;
      if (s === 0) inner.push([x, y]);
      if (s === 1) ring.push([x, y]);
    }
  }
  for (let k = 0; k < inner.length; k++) {
    const [x1, y1] = inner[k], [x2, y2] = inner[(k + 1) % inner.length];
    d += `M${num(x1, 1)} ${num(y1, 1)}L${num(x2, 1)} ${num(y2, 1)}`;
    if (k < ring.length && rnd.int(0, 3) > 0) {
      const [a1, b1] = ring[k], [a2, b2] = ring[(k + 1) % ring.length];
      d += `M${num(a1, 1)} ${num(b1, 1)}L${num(a2, 1)} ${num(b2, 1)}`;
    }
  }
  return `<svg class="ck" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ck-s" d="${d}"/><path class="ck-l" d="${d}"/></svg><span class="ck-hit" style="left:${cx}%;top:${cy}%" aria-hidden="true"></span>`;
}
var Renderer = class {
  constructor(input) {
    this.input = input;
  }
  T(key) {
    return this.input.strings[key] ?? key;
  }
  style(p) {
    return `--ar:${num(p.aspect, 4)};--ph:${p.color}`;
  }
  zoom(p, alt) {
    return `<a class="ph-zoom" href="${p.src}"><img src="${p.src}" alt="${attr(alt)}" decoding="async"></a>`;
  }
  missing(file) {
    return `<div class="hs-missing">${esc(file || "?")}: ${this.input.lang === "bn" ? "\u099B\u09AC\u09BF\u099F\u09BE \u09AB\u09CB\u09B2\u09CD\u09A1\u09BE\u09B0\u09C7 \u09A8\u09C7\u0987" : "not in the photo folder"}</div>`;
  }
  item(p, alt, note, extra = "") {
    return `<div class="ph-item" style="${this.style(p)}${extra}">${this.zoom(p, alt)}` + (note && note.trim() ? `<span class="ph-note">${text(note)}</span>` : "") + "</div>";
  }
  caption(caption, place, date) {
    const where = plain(place, date);
    if (!caption?.trim() && !where) return "";
    return "<figcaption>" + (caption?.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "") + (where ? `<span class="ph-where">${where}</span>` : "") + "</figcaption>";
  }
  frame(args, fallback) {
    const asked = (get(args, "frame") ?? fallback).toLowerCase();
    return MOODS2[asked] ?? asked;
  }
  inside(frame, p, file, zoom, caption, place, date, label) {
    const T = (k) => this.T(k);
    const cap = caption && caption.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "";
    const where = whereSpan(place, date);
    const rnd = new Seeded(this.input.folder + "/" + file);
    const over = (html2) => zoom.slice(0, zoom.lastIndexOf("</a>")) + html2 + "</a>";
    switch (frame) {
      case "boarding-pass": {
        const [from, to] = route(place, T("frame.home"));
        const row = field(T("frame.date"), date?.trim() ? text(date) : "\u2014") + field(T("frame.seat"), deco("", `${rnd.int(2, 30)}${"ABCD"[rnd.int(0, 4)]}`)) + field(T("frame.gate"), deco("", String(rnd.int(1, 12)).padStart(2, "0")));
        return zoom + "<figcaption>" + deco("bp-head", label ?? T("frame.boarding-pass")) + `<span class="bp-route"><span>${small(T("frame.from"))}${from}</span><i aria-hidden="true">\u2708</i><span>${small(T("frame.to"))}${to}</span></span><span class="bp-row">${row}</span>` + cap + `<span class="bp-code" aria-hidden="true"></span></figcaption>`;
      }
      case "dossier":
        return deco("ds-tab", `${T("frame.file")} ${String(rnd.int(1, 99)).padStart(2, "0")}`) + `<span class="ds-clip" aria-hidden="true"></span>` + zoom + deco("ds-stamp", label ?? T("frame.mission")) + capWrap(cap, where);
      case "caution": {
        const word = (label ?? T("frame.caution")).trim().toUpperCase();
        const tape = Array(10).fill(word).join("\xA0\xA0\u25B2\xA0\xA0");
        return deco("ct-tape ct-tape--a", tape) + deco("ct-tape ct-tape--b", tape) + zoom + capWrap(cap, where);
      }
      case "stained":
        return `<span class="sn-ring" aria-hidden="true"></span>` + zoom + capWrap(cap, where);
      case "newspaper": {
        const dateline = where || deco("ph-where", T("frame.late-edition"));
        return "<figcaption>" + deco("np-mast", label ?? T("frame.the-notebook-times")) + cap + dateline + "</figcaption>" + zoom + `<span class="np-lines" aria-hidden="true"></span>`;
      }
      case "receipt": {
        const head = place?.trim() ? text(place) : deco("", T("frame.receipt"));
        const when = date?.trim() ? `<span>${text(date)}</span>` : "";
        return `<span class="rc-head"><b>${head}</b>${when}${deco("", `#${rnd.int(1e3, 9999)}`)}</span>` + zoom + "<figcaption>" + cap + `<span class="rc-total">${deco("", T("frame.total"))}${label === void 0 ? deco("", T("frame.worth-it")) : `<span>${text(label)}</span>`}</span>` + deco("rc-foot", T("frame.thank-you-come-again")) + `<span class="bp-code" aria-hidden="true"></span></figcaption>`;
      }
      case "evidence": {
        const tag2 = label ?? `${T("frame.exhibit")} ${"ABCDEFGH"[rnd.int(0, 8)]}`;
        return `<span class="ev-pin" aria-hidden="true"></span><span class="ev-string" aria-hidden="true"></span>` + zoom + `<figcaption>${deco("ev-tag", tag2)}${cap}${where}</figcaption>`;
      }
      case "classified": {
        const head = label ?? T("frame.top-secret-eyes-only");
        let bars = "";
        for (let i = 0; i < 5; i++) bars += `<i style="width:${rnd.int(14, 44)}%"></i>`;
        return deco("cl-head", head) + zoom + "<figcaption>" + cap + `<span class="cl-bars" aria-hidden="true">${bars}</span><span class="ph-where">${deco("", `${T("frame.case-no")} ${rnd.int(10, 99)}-${rnd.int(100, 999)}` + (where ? " \xB7 " : ""))}${plain(place, date)}</span></figcaption>`;
      }
      case "surveillance": {
        const pad2 = (n) => String(n).padStart(2, "0");
        const stamp = date?.trim() ? `<span>${text(date)}</span>` : deco("", `${pad2(rnd.int(0, 24))}:${pad2(rnd.int(0, 60))}:${pad2(rnd.int(0, 60))}`);
        const spot = place?.trim() ? `<span>${text(place)}</span>` : "<span></span>";
        return over(`<span class="sv-hud"><b data-t="REC" aria-hidden="true"></b>${deco("", `CAM ${pad2(rnd.int(1, 16))}`)}${stamp}${spot}</span>`) + capWrap(cap, "");
      }
      case "cracked":
        return over(cracks(rnd)) + capWrap(cap, where);
      case "glitch":
        return over(`<span class="gl gl-c" aria-hidden="true"></span><span class="gl gl-r" aria-hidden="true"></span><span class="gl gl-s" aria-hidden="true"></span>` + deco("gl-tag", label ?? T("frame.no-signal"))) + capWrap(cap, where);
      case "magazine": {
        const issue = `${T("frame.no")} ${rnd.int(1, 60)}` + (date?.trim() ? " \xB7 " + date.trim() : "");
        return over(deco("mg-mast", label ?? T("frame.notebook")) + deco("mg-issue", issue) + `<span class="mg-code" aria-hidden="true"><span class="bp-code"></span></span>`) + (!cap && !place?.trim() ? "" : `<figcaption>${cap}${place?.trim() ? `<span class="ph-where">${text(place)}</span>` : ""}</figcaption>`);
      }
      case "gazette": {
        const line = `${T("frame.extra")} \xB7 ` + (date?.trim() ? date.trim() + " \xB7 " : "") + T("frame.price-one-taka");
        return "<figcaption>" + deco("gz-mast", label ?? T("frame.the-daily-notebook")) + deco("gz-line", line) + cap + (place?.trim() ? `<span class="ph-where">${text(place)}</span>` : "") + "</figcaption>" + zoom + `<span class="np-lines gz-lines" aria-hidden="true"></span>`;
      }
      case "washi":
        return `<span class="wa wa-a" aria-hidden="true"></span><span class="wa wa-b" aria-hidden="true"></span>` + zoom + capWrap(cap, where);
      default:
        return zoom + capWrap(cap, where);
    }
  }
  single(layout, a) {
    const file = get(a, "src", 0) ?? "";
    const p = this.input.photo(file);
    if (!p) return this.missing(file);
    const alt = get(a, "alt", 1) ?? "";
    const frame = this.frame(a, "none");
    let classes = "";
    if (layout === "photo") {
      const side = get(a, "side")?.toLowerCase();
      const size = { small: "s", medium: "m", large: "l" }[get(a, "size")?.toLowerCase() ?? ""] ?? get(a, "size")?.toLowerCase() ?? (side ? "s" : "m");
      classes = ` ph-${size}` + (side ? ` ph-side ph-${side}` : "");
    }
    const extra = frame === "torn" ? ";" + tornEdge(this.input.folder + "/" + file, 7) : frame === "newspaper" ? ";" + tornEdge(this.input.folder + "/" + file + "/np", 4) : "";
    const inside = this.inside(frame, p, file, this.zoom(p, alt), get(a, "caption", 2), get(a, "place"), get(a, "date"), get(a, "label"));
    return `<figure class="ph ph--${layout} f-${frame}${classes}" style="${this.style(p)}${extra}">${inside}</figure>`;
  }
  row(layout, a, content, fallback, extra, notes = true, after = "") {
    const frame = this.frame(a, fallback);
    const items = photoLines(content);
    if (!items.length) return this.missing("");
    const size = get(a, "size")?.[0] ?? "m";
    const photos = items.map((i) => this.input.photo(i.file));
    const sum = photos.reduce((s, p) => s + (p?.aspect ?? 1.5), 0);
    let html2 = `<figure class="ph ph--${layout} f-${frame} ph-${size}"><div class="ph-row" style="--sum:${num(sum, 3)}">`;
    items.forEach((it, i) => {
      const p = photos[i];
      html2 += p ? this.item(p, it.alt, notes ? it.note : null, extra?.(i, items.length) ?? "") : this.missing(it.file);
    });
    return html2 + after + "</div>" + this.caption(get(a, "caption", 0), get(a, "place"), get(a, "date")) + "</figure>";
  }
  story(a, content) {
    const frame = this.frame(a, "none");
    let html2 = `<div class="ph ph--story f-${frame}">`;
    for (const s of storySteps(content)) {
      const p = this.input.photo(s.file);
      html2 += `<section class="st-step"><div class="st-media ph-item" style="${p ? this.style(p) : ""}">${p ? this.zoom(p, s.alt) : this.missing(s.file)}</div><div class="st-text">${md(s.text)}</div></section>`;
    }
    return html2 + "</div>";
  }
  booth(a, content) {
    const size = get(a, "size")?.[0] ?? "m";
    const items = photoLines(content);
    const foot = plain(get(a, "place"), get(a, "date"));
    let html2 = `<figure class="ph ph--booth f-none ph-${size}"><div class="ph-row">`;
    for (let i = 0; i < items.length; i += 4) {
      html2 += `<div class="bt-strip">`;
      for (const it of items.slice(i, i + 4)) {
        const p = this.input.photo(it.file);
        html2 += p ? this.item(p, it.alt, null) : this.missing(it.file);
      }
      html2 += `<span class="bt-foot">${foot}</span></div>`;
    }
    return html2 + "</div>" + this.caption(get(a, "caption", 0)) + "</figure>";
  }
  moment(a) {
    const title = get(a, "title", 0) ?? "";
    const date = get(a, "date", 1), time2 = get(a, "time", 2), place = get(a, "place", 3), file = get(a, "photo", 4), look = get(a, "look", 6)?.toLowerCase();
    const alt = get(a, "alt", 5) ?? "";
    const when = [date, time2].filter(Boolean).join(" \xB7 ");
    const p = file ? this.input.photo(file) : null;
    const placeSpan = (pl) => `<span class="moment-place">${icon("i-pin")}${text(pl)}</span>`;
    let html2 = `<div class="moment"${look ? ` data-look="${look}"` : ""}><header class="moment-head">`;
    if (when) html2 += `<p class="moment-date">${text(when)}</p>`;
    html2 += `<h2 class="moment-h">${text(title)}</h2>`;
    if (!file && place) html2 += placeSpan(place);
    html2 += "</header>";
    if (file) {
      html2 += p ? `<figure class="moment-photo" style="${this.style(p)}">${this.zoom(p, alt)}${place ? `<figcaption>${placeSpan(place)}</figcaption>` : ""}</figure>` : `<figure class="moment-photo">${this.missing(file)}</figure>`;
    }
    return html2 + "</div>";
  }
  block(s) {
    const a = s.args, c = s.content ?? "";
    const T = (k) => this.T(k);
    switch (s.name) {
      case "tldr":
        return `<div class="blk blk-tldr"><p class="tldr-h">${esc(get(a, "title", 0) ?? T("block.in-short"))}</p><div class="blk-prose">${md(c)}</div></div>`;
      case "timeline":
        return `<ol class="blk blk-timeline">` + sections(c).filter((x) => x.head !== null).map((x) => {
          const p = splitPipe(x.head, 2);
          const [when, what] = p.length > 1 ? p : ["", p[0]];
          return `<li><span class="tl-when">${esc(when)}</span><p class="tl-what">${inline2(what)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "steps":
        return `<ol class="blk blk-steps">` + sections(c).filter((x) => x.head !== null).map((x) => {
          let head = x.head;
          const done = /^\[x\]/i.test(head);
          if (done) head = head.slice(3).trim();
          return `<li class="${done ? "is-done" : ""}"><p class="step-h">${inline2(head)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "proscons": {
        const secs = sections(c).filter((x) => x.head !== null);
        return `<div class="blk blk-pc" style="--cols:${Math.max(1, secs.length)}">` + secs.map((x, i) => `<div class="${secs.length === 2 ? i === 0 ? "pc-pro" : "pc-con" : "pc-col"}"><p class="pc-h">${inline2(x.head)}</p><div class="blk-prose">${md(x.body)}</div></div>`).join("") + "</div>";
      }
      case "stats":
        return `<dl class="blk blk-stats">` + lines(c).map((l) => {
          const p = splitPipe(l, 3);
          return `<div><dt>${inline2(p[1] ?? "")}</dt><dd>${esc(p[0])}</dd>${p.length > 2 ? `<p class="stat-note">${inline2(p[2])}</p>` : ""}</div>`;
        }).join("") + "</dl>";
      case "receipt": {
        let h = `<div class="blk blk-receipt"><div class="rc-paper"><p class="rc-shop">${esc(get(a, "title", 0) ?? T("block.what-it-cost"))}</p>`;
        const date = get(a, "date");
        if (date) h += `<p class="rc-date">${esc(date)}</p>`;
        h += `<dl class="rc-lines">` + facts(c).map(([k, v]) => `<div${/^total$/i.test(k) || k === "\u09AE\u09CB\u099F" ? ` class="rc-total"` : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("") + "</dl>";
        return h + `<p class="rc-foot">${esc(get(a, "footer") ?? T("block.thank-you-come-again"))}</p></div></div>`;
      }
      case "glossary":
        return `<div class="blk blk-gloss"><p class="gloss-h"><span class="hand">${esc(get(a, "title", 0) ?? T("block.words-in-this-post"))}</span></p><dl>` + facts(c).map(([k, v]) => `<div><dt lang="en">${esc(k)}</dt><dd>${inline2(v)}</dd></div>`).join("") + "</dl></div>";
      case "flashcard":
        return `<details class="blk blk-flash"><summary><span class="flash-q">${inline2(get(a, "q", 0) ?? "?")}</span><span class="flash-hint">${T("block.tap-for-the-answer")}</span></summary><div class="flash-a blk-prose">${md(c)}</div></details>`;
      case "ticket": {
        const sev = (get(a, "severity") ?? "medium").toLowerCase();
        const st = get(a, "status");
        return `<div class="blk blk-ticket sev--${esc(sev)}"><div class="tk-head"><span class="tk-id">${esc(get(a, "id") ?? "BUG")}</span><span class="tk-sev">${esc(sev)}</span>${st ? `<span class="tk-status">${esc(st)}</span>` : ""}</div><p class="tk-title">${inline2(get(a, "title", 0) ?? "")}</p><dl class="tk-body">` + sections(c).filter((x) => x.head !== null).map((x) => `<div><dt>${esc(x.head)}</dt><dd>${md(x.body)}</dd></div>`).join("") + "</dl></div>";
      }
      case "messages": {
        const title = get(a, "title", 0) ?? "";
        return `<div class="blk blk-msgs"><p class="msgs-top"><span class="msgs-avatar" aria-hidden="true">${esc((title || "?")[0].toUpperCase())}</span>${esc(title)}</p><div class="msgs-list">` + sections(c).filter((x) => x.head !== null).map((x) => {
          const [who, ...rest] = x.head.split(" ");
          const me = /^me$/i.test(who) || who === "\u0986\u09AE\u09BF";
          return `<div class="msg ${me ? "is-me" : "is-them"}"><div class="msg-text">${inline2(x.body)}</div><span class="msg-time">${esc(rest.join(" "))}${me ? " \u2713\u2713" : ""}</span></div>`;
        }).join("") + "</div></div>";
      }
      case "keys": {
        const combo = get(a, "keys", 0) ?? c.trim();
        return `<span class="blk-keys">${combo.split("+").map((k) => k.trim()).filter(Boolean).map((k) => `<kbd>${esc(k)}</kbd>`).join(`<span aria-hidden="true">+</span>`)}</span>`;
      }
      case "quote": {
        const by = get(a, "by", 0) ?? "", src = get(a, "source") ?? "";
        return `<div class="blk blk-quote"><blockquote>${md(c)}</blockquote>` + (by ? `<p class="quote-by">\u2014 ${esc(by)}${src ? `, <cite>${esc(src)}</cite>` : ""}</p>` : "") + "</div>";
      }
      case "divider": {
        const looks = ["stars", "wave", "pen", "stitch", "scissors", "holes", "torn", "ledger", "fleuron", "trail", "label", "fade"];
        let look = (get(a, "look", 0) ?? "stars").toLowerCase();
        if (!looks.includes(look)) look = "stars";
        const t = get(a, "text", 1) ?? (c.trim() || void 0);
        if (look === "label" && !t) look = "fade";
        const mark = look === "stars" ? `<span class="rule-mark" aria-hidden="true">\u273B \u273B \u273B</span>` : look === "fleuron" ? `<span class="rule-mark" aria-hidden="true">\u2766</span>` : look === "scissors" ? `<span class="rule-mark" aria-hidden="true">\u2702</span>` : look === "trail" ? `<span class="rule-mark" aria-hidden="true">${icon("i-pin")}</span>` : look === "label" ? `<span class="rule-mark">${inline2(t)}</span>` : "";
        return `<div class="blk blk-rule rule--${look}" role="separator">${mark}</div>`;
      }
      default:
        return `<div class="hs-other"><b>${esc(s.name)}</b> ${esc(s.args.map((x) => (x.key ? `${x.key}=` : "") + x.value).join(" ")).slice(0, 120)}</div>`;
    }
  }
  shortcode(s) {
    const a = s.args;
    switch (s.name) {
      case "photo":
        return this.single("photo", a);
      case "wide":
        return this.single("wide", a);
      case "pair":
      case "grid":
        return this.row(s.name, a, s.content, "none");
      case "scatter":
        return this.row("scatter", a, s.content, "deckle");
      case "story":
        return this.story(a, s.content);
      case "booth":
        return this.booth(a, s.content);
      case "mosaic": {
        const cells = {
          2: [[3, 2], [3, 2]],
          3: [[4, 2], [2, 1], [2, 1]],
          4: [[2, 2], [2, 2], [2, 1], [2, 1]],
          5: [[3, 2], [3, 1], [3, 1], [3, 1], [3, 1]],
          6: [[4, 2], [2, 1], [2, 1], [2, 1], [2, 1], [2, 1]]
        };
        return this.row("mosaic", a, s.content, "none", (i, n) => {
          const [c, r] = cells[n]?.[i] ?? (i % 5 === 0 ? [4, 2] : [2, 1]);
          return `;--c:${c};--r:${r}`;
        }, false);
      }
      case "stack": {
        const n = photoLines(s.content).length;
        const str = this.input.strings;
        const label = (n === 1 && str["photo.stack.count.one"] || str["photo.stack.count"] || "{n}").replace("{n}", this.digits(n));
        return this.row("stack", a, s.content, "none", (i, n2) => {
          const rest = i === 0 ? -1.5 : (i % 2 === 0 ? 1 : -1) * (3 + i * 7 % 6);
          const spread = n2 === 1 ? 0 : (i - (n2 - 1) / 2) * Math.min(42, 150 / n2);
          return `;--z:${n2 - i};--rot:${num(rest, 1)}deg;--tx:${(i % 3 - 1) * 6}px;--ty:${i * 3}px;--spread:${num(spread, 1)}%`;
        }, false, deco("ph-count", label));
      }
      case "collage": {
        const L = {
          2: [[2, 6, 54, 86, -3], [44, 10, 54, 84, 2.5]],
          3: [[2, 8, 50, 80, -3], [48, 0, 48, 50, 3], [50, 48, 46, 50, -2]],
          4: [[2, 3, 46, 48, -3], [50, 0, 46, 46, 2.5], [4, 50, 44, 48, 2], [48, 48, 48, 50, -2]],
          5: [[1, 2, 38, 48, -3], [36, 0, 30, 40, 2], [64, 4, 35, 46, -2], [6, 50, 44, 48, 2], [46, 44, 50, 54, -1.5]],
          6: [[1, 2, 34, 46, -3], [33, 0, 34, 42, 2], [66, 4, 33, 44, -2], [2, 50, 32, 48, 2], [32, 46, 36, 52, -1], [66, 50, 33, 46, 3]]
        };
        return this.row("collage", a, s.content, "none", (i, n) => {
          const [x, y, w, h, r] = L[Math.min(6, Math.max(2, n))]?.[i] ?? [0, 0, 40, 40, 0];
          return `;--x:${x}%;--y:${y}%;--cw:${w}%;--ch:${h}%;--rot:${r}deg;--z:${i + 1}`;
        }, false);
      }
      case "moment":
        return this.moment(a);
      default:
        return this.block(s);
    }
  }
  digits(n) {
    return this.input.lang === "bn" ? String(n).replace(/\d/g, (d) => "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF"[+d]) : String(n);
  }
  /** The post's body, Markdown and shortcodes, as the site's HTML. */
  body() {
    const src = this.input.body;
    const codes = findAll(src);
    const html2 = [];
    let out = "", at = 0;
    for (const s of codes) {
      const lineStart = src.lastIndexOf("\n", s.from - 1) + 1;
      const lineEnd = src.indexOf("\n", s.to);
      const alone = !src.slice(lineStart, s.from).trim() && !src.slice(s.to, lineEnd < 0 ? void 0 : lineEnd).trim();
      const token = `HSCODE${html2.length}X`;
      html2.push(this.safe(s));
      out += src.slice(at, s.from) + (alone ? `

${token}

` : token);
      at = s.to;
    }
    out += src.slice(at);
    let result = marked.parse(out, { async: false, gfm: true });
    result = result.replace(/<p>HSCODE(\d+)X<\/p>/g, (_, i) => html2[+i]).replace(/HSCODE(\d+)X/g, (_, i) => html2[+i]);
    return wrapMoments(result);
  }
  safe(s) {
    try {
      return this.shortcode(s);
    } catch (e) {
      return `<div class="hs-missing">${esc(s.name)}: ${esc(String(e))}</div>`;
    }
  }
};
function lines(c) {
  return c.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
}
function facts(c) {
  return lines(c).map((l) => {
    const m = /^\s*([^:\n]{1,40}?)\s*:\s+(.*)$/.exec(l);
    return m ? [m[1].trim(), m[2].trim()] : ["", l.trim()];
  });
}
function wrapMoments(html2) {
  const looks = ["polaroid", "split", "full", "taped"];
  const re = /<div class="moment"(?: data-look="([a-z]+)")?>/g;
  const starts = [...html2.matchAll(re)];
  if (!starts.length) return html2;
  let out = html2.slice(0, starts[0].index);
  starts.forEach((m, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].index : html2.length;
    const look = m[1] ?? looks[i % looks.length];
    const part = html2.slice(m.index, end);
    const head = part.indexOf("</header>") + "</header>".length;
    const split = part.startsWith(`<figure class="moment-photo"`, head) ? part.indexOf("</figure></div>", head) + "</figure></div>".length : head + "</div>".length;
    out += `<section class="leg leg--${look}">` + part.slice(0, split) + `<div class="leg-body">` + part.slice(split) + "</div></section>";
  });
  return out;
}

// src/page.ts
var EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var BN = ["\u099C\u09BE\u09A8\u09C1\u09AF\u09BC\u09BE\u09B0\u09BF", "\u09AB\u09C7\u09AC\u09CD\u09B0\u09C1\u09AF\u09BC\u09BE\u09B0\u09BF", "\u09AE\u09BE\u09B0\u09CD\u099A", "\u098F\u09AA\u09CD\u09B0\u09BF\u09B2", "\u09AE\u09C7", "\u099C\u09C1\u09A8", "\u099C\u09C1\u09B2\u09BE\u0987", "\u0986\u0997\u09B8\u09CD\u099F", "\u09B8\u09C7\u09AA\u09CD\u099F\u09C7\u09AE\u09CD\u09AC\u09B0", "\u0985\u0995\u09CD\u099F\u09CB\u09AC\u09B0", "\u09A8\u09AD\u09C7\u09AE\u09CD\u09AC\u09B0", "\u09A1\u09BF\u09B8\u09C7\u09AE\u09CD\u09AC\u09B0"];
var EXTRA = `
.hs-missing{border:2px dashed #c0392b;color:#c0392b;padding:18px;border-radius:8px;font:500 14px/1.4 system-ui;margin:1.4em 0;background:rgb(192 57 43/.06)}
.hs-other{border:1px dashed var(--rule-2,#bbb);padding:12px 14px;border-radius:8px;font:13px/1.4 var(--mono,monospace);color:var(--ink-3,#777);margin:1.4em 0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.hs-other b{color:var(--margin,#a33)}
main{padding-top:28px}
`;
function shell(css, icons) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}${EXTRA}</style></head><body>${icons}<main id="main"></main>
<script>
// Links (and the photos, which link to themselves) stay put: this is a preview.
document.addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); });
<\/script></body></html>`;
}
function article(p) {
  const r = new Renderer(p);
  let body;
  try {
    body = r.body();
  } catch (e) {
    body = `<div class="hs-missing">${esc(String(e))}</div>`;
  }
  const d = p.published;
  const date = d && !isNaN(+d) ? p.lang === "bn" ? `${r.digits(d.getDate())} ${BN[d.getMonth()]} ${r.digits(d.getFullYear())}` : `${d.getDate()} ${EN[d.getMonth()]} ${d.getFullYear()}` : "";
  const moments = body.includes(`class="leg `);
  return `<article class="sheet post post--${esc(p.section)}${moments ? " post--moments" : ""}" lang="${p.lang}">
<aside class="sheet-margin"></aside>
<div class="sheet-main"><header class="post-head">
<p class="kicker"><span class="cat cat--${esc(p.section)}">${esc(r.T("sec." + p.section))}</span>${p.draft ? ` <span class="pill pill--draft">${esc(r.T("post.draft"))}</span>` : ""}</p>
<h1>${esc(p.title)}</h1>
${date ? `<p class="post-date"><time>${date}</time></p>` : ""}
${p.description ? `<p class="post-desc">${esc(p.description)}</p>` : ""}
</header>
<div class="prose">${body}</div></div></article>`;
}
function styleText(strings) {
  const css = (s) => '"' + [...s].map((c) => c === "\\" ? "\\\\" : c === '"' ? '\\"' : c === "<" ? "\\3c " : c === "\n" ? "\\a " : c).join("") + '"';
  return ":root{" + Object.entries(strings).filter(([k]) => k.startsWith("css.")).map(([k, v]) => `--t-${k.slice(4)}:${css(String(v))}`).join(";") + "}";
}

// src/preview.ts
var PREVIEW = "hs-preview";
var PHOTO_LAYOUTS2 = ["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"];
function photosNamed(body) {
  const names = /* @__PURE__ */ new Set();
  for (const s of findAll(body)) {
    if (s.name === "photo" || s.name === "wide") {
      const f = get(s.args, "src", 0);
      if (f) names.add(f);
    } else if (s.name === "moment") {
      const f = get(s.args, "photo", 4);
      if (f) names.add(f);
    } else if (s.name === "story") storySteps(s.content).forEach((x) => names.add(x.file));
    else if (PHOTO_LAYOUTS2.includes(s.name)) photoLines(s.content).forEach((x) => names.add(x.file));
  }
  return [...names].filter(Boolean);
}
var PreviewView = class _PreviewView extends import_obsidian2.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.file = null;
    this.ready = null;
    this.photos = /* @__PURE__ */ new Map();
    this.strings = {};
    this.narrow = false;
    this.lang = "";
    this.theme = "auto";
  }
  getViewType() {
    return PREVIEW;
  }
  getDisplayText() {
    return "Site preview";
  }
  getIcon() {
    return "eye";
  }
  async onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("hs-preview-pane");
    const bar = this.contentEl.createDiv("hs-preview-bar");
    const width = bar.createEl("button", { text: "Phone width" });
    width.onclick = () => {
      this.narrow = !this.narrow;
      width.setText(this.narrow ? "Full width" : "Phone width");
      this.frame.toggleClass("is-narrow", this.narrow);
    };
    const theme = bar.createEl("button", { text: "Theme: auto" });
    theme.onclick = () => {
      this.theme = this.theme === "auto" ? "light" : this.theme === "light" ? "dark" : "auto";
      theme.setText(`Theme: ${this.theme}`);
      this.applyTheme();
    };
    const reload = bar.createEl("button", { text: "Reload CSS" });
    reload.onclick = () => {
      this.ready = null;
      this.photos.clear();
      this.strings = {};
      void this.update();
    };
    this.frame = this.contentEl.createEl("iframe", { cls: "hs-preview-frame" });
    const soon = (0, import_obsidian2.debounce)(() => void this.update(), 450, true);
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian2.MarkdownView && this.plugin.post(leaf.view.file)) {
        this.file = leaf.view.file;
        soon();
      }
    }));
    this.registerEvent(this.app.workspace.on("editor-change", (_e, info) => {
      if (info.file && info.file === this.file) soon();
    }));
    this.registerEvent(this.app.vault.on("modify", (f) => {
      if (f === this.file) soon();
    }));
    this.registerEvent(this.app.workspace.on("css-change", () => this.applyTheme()));
    const active = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView)?.file ?? this.plugin.lastPost;
    if (active && this.plugin.post(active)) this.file = active;
    await this.update();
  }
  /** Follow a post opened from somewhere else (the command, the menu). */
  show(file) {
    this.file = file;
    void this.update();
  }
  dark() {
    return this.theme === "auto" ? document.body.hasClass("theme-dark") : this.theme === "dark";
  }
  applyTheme() {
    this.frame.contentDocument?.documentElement.setAttribute("data-theme", this.dark() ? "dark" : "light");
  }
  async read(path) {
    const p = (0, import_obsidian2.normalizePath)(path);
    return await this.app.vault.adapter.exists(p) ? this.app.vault.adapter.read(p) : null;
  }
  /** The shell: the site's CSS (fonts pointing into the vault) and icons. */
  async loadShell(lang) {
    const path = (p) => this.plugin.path(p);
    const site = await this.read(path("output/css/site.css")) ?? await this.read(`${this.plugin.manifest.dir}/site.css`) ?? "";
    let fonts = await this.read(path("input/css/fonts.css")) ?? "";
    for (const f of new Set([...fonts.matchAll(/url\((["']?)\/fonts\/([^)"']+)\1\)/g)].map((m) => m[2]))) {
      const file = path(`input/fonts/${f}`);
      if (!await this.app.vault.adapter.exists(file)) continue;
      const data = (0, import_obsidian2.arrayBufferToBase64)(await this.app.vault.adapter.readBinary(file));
      fonts = fonts.split(`/fonts/${f}`).join(`data:font/woff2;base64,${data}`);
    }
    const blocks = await this.read(path("input/css/blocks.css")) ?? "";
    const icons = (await this.read(path("input/_partials/_Icons.cshtml")) ?? "").replace(/@\*[\s\S]*?\*@/g, "");
    const strings = await this.stringsFor(lang);
    const html2 = shell(fonts + "\n" + site + "\n" + blocks + "\n" + styleText(strings), icons);
    await new Promise((done) => {
      this.frame.onload = () => done();
      this.frame.srcdoc = html2;
    });
  }
  async stringsFor(lang) {
    if (!this.strings[lang]) {
      try {
        this.strings[lang] = (0, import_obsidian2.parseYaml)(await this.read(this.plugin.path(`data/strings/${lang}.yml`)) ?? "") ?? {};
      } catch {
        this.strings[lang] = {};
      }
    }
    return this.strings[lang];
  }
  /** A photo's shape and colour, read once per file version. */
  async photo(folder, name) {
    const f = this.app.vault.getAbstractFileByPath(`${folder}/${name}`);
    if (!(f instanceof import_obsidian2.TFile)) {
      this.photos.delete(`${folder}/${name}`);
      return;
    }
    const key = f.path;
    if (this.photos.get(key)?.mtime === f.stat.mtime) return;
    const src = this.app.vault.getResourcePath(f);
    const img = new Image();
    img.src = src;
    try {
      await img.decode();
    } catch {
      return;
    }
    let color = "#8a8576";
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      color = `rgb(${r} ${g} ${b})`;
    } catch {
    }
    this.photos.set(key, { src, aspect: img.naturalWidth / img.naturalHeight, color, mtime: f.stat.mtime });
  }
  async update() {
    const file = this.file;
    if (!this.frame) return;
    const post = file ? this.plugin.post(file) : null;
    if (!file || !post) {
      if (!this.ready) this.frame.srcdoc = `<p style="font:14px system-ui;color:#888;padding:20px">Open a post (a file under input/) to see it here.</p>`;
      return;
    }
    if (this.lang !== post.lang) {
      this.ready = null;
      this.lang = post.lang;
    }
    if (!this.ready) this.ready = this.loadShell(post.lang);
    await this.ready;
    const view = this.app.workspace.getLeavesOfType("markdown").map((l) => l.view).find((v) => v.file === file);
    const text2 = view ? view.editor.getValue() : await this.app.vault.cachedRead(file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian2.parseYaml)(m[1]) ?? {} : {};
    } catch {
    }
    const body = m ? text2.slice(m[0].length) : text2;
    const folder = this.plugin.photoFolder({ ...post, folder: String(fm.Photos ?? post.folder) });
    await Promise.all(photosNamed(body).map((n) => this.photo(folder, n)));
    const html2 = article({
      body,
      lang: post.lang,
      folder: String(fm.Photos ?? post.folder),
      strings: await this.stringsFor(post.lang),
      photo: (name) => this.photos.get(`${folder}/${name}`) ?? null,
      title: String(fm.Title ?? file.basename),
      description: String(fm.Description ?? ""),
      published: fm.Published ? new Date(String(fm.Published)) : null,
      section: post.section || "life",
      draft: !!fm.Draft
    });
    const doc = this.frame.contentDocument;
    if (!doc) return;
    doc.documentElement.lang = post.lang;
    doc.documentElement.dataset.section = post.section;
    this.applyTheme();
    doc.getElementById("main").innerHTML = html2;
  }
  static async open(plugin, file) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(PREVIEW)[0];
    if (!leaf) {
      leaf = import_obsidian2.Platform.isMobile ? workspace.getLeaf("tab") : workspace.getLeaf("split", "vertical");
      await leaf.setViewState({ type: PREVIEW, active: true });
    }
    await workspace.revealLeaf(leaf);
    if (file && leaf.view instanceof _PreviewView) leaf.view.show(file);
  }
};

// src/suggest.ts
var import_obsidian3 = require("obsidian");
var PHOTO_ROWS = ["pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"];
var ShortcodeSuggest = class extends import_obsidian3.EditorSuggest {
  constructor(plugin) {
    super(plugin.app);
    this.plugin = plugin;
    this.kind = "";
    this.tag = "";
  }
  onTrigger(cursor, editor, file) {
    if (!file || !this.plugin.post(file)) return null;
    const line = editor.getLine(cursor.line).slice(0, cursor.ch);
    const at = (query, kind2, tag2 = "") => {
      this.kind = kind2;
      this.tag = tag2;
      return { start: { line: cursor.line, ch: cursor.ch - query.length }, end: cursor, query };
    };
    let m;
    if (m = /<\?!\s*([a-z-]+)\b[^?]*?\b(frame|look|size|side|photo)="([^"]*)$/.exec(line)) return at(m[3], m[2], m[1]);
    if (m = /<\?!\s*(photo|wide)\s+([\w.-]*)$/.exec(line)) return at(m[2], "photo", m[1]);
    if (m = /<\?!\s*divider\s+([a-z]*)$/.exec(line)) return at(m[1], "divider");
    if (m = /<\?!\s*([a-z-]*)$/.exec(line)) return at(m[0], "name");
    if ((m = /^(@ )?([\w.-]+)$/.exec(line)) && this.insideRows(editor, cursor.line)) return at(m[2], "row");
    return null;
  }
  /** Is this line inside an open photo block? */
  insideRows(editor, lineNo) {
    for (let i = lineNo - 1; i >= Math.max(0, lineNo - 40); i--) {
      const l = editor.getLine(i);
      if (/<\?!\//.test(l)) return false;
      const open = /<\?!\s*([a-z-]+)/.exec(l);
      if (open) return PHOTO_ROWS.includes(open[1]) && !/\/\?>\s*$/.test(l);
    }
    return false;
  }
  photos() {
    const post = this.plugin.post();
    if (!post) return [];
    return this.plugin.photosIn(post).map((f) => ({ label: f.name, hint: "", insert: f.name, thumb: this.app.vault.getResourcePath(f) }));
  }
  getSuggestions(ctx) {
    const q2 = ctx.query.toLowerCase().replace(/^<\?!\s*/, "");
    let items = [];
    switch (this.kind) {
      case "name":
        items = [
          ...LAYOUTS.map((l) => ({ label: l.id, hint: l.name.split(": ")[1] ?? "", insert: "", run: (e) => this.plugin.photosFor(e, l.id) })),
          { label: "moment", hint: "a stop on a trip", insert: "", run: (e) => this.plugin.addMoment(e) },
          { label: "divider", hint: "a line between parts", insert: `<?! divider ${CURSOR}/?>` },
          ...BLOCKS.map((b) => ({ label: b.id, hint: b.name.split(": ")[1] ?? "", insert: b.text }))
        ];
        break;
      case "frame": {
        const layout = LAYOUTS.find((l) => l.id === this.tag);
        items = FRAMES.filter((f) => f.id && (!layout || layout.frames.includes(f.id))).flatMap((f) => [
          { label: f.id, hint: f.look, insert: f.id + CURSOR },
          ...f.mood ? [{ label: f.mood, hint: `mood \u2192 ${f.id}`, insert: f.mood + CURSOR }] : []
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
        items = this.photos().map((p) => ({ ...p, insert: p.insert + (this.tag === "photo" || this.tag === "wide" ? ` alt="${CURSOR}"` : CURSOR) }));
        break;
      case "row":
        items = this.photos().map((p) => ({ ...p, insert: p.insert + " | " + CURSOR }));
        break;
    }
    return items.filter((i) => i.label.toLowerCase().includes(q2) || i.hint.toLowerCase().includes(q2)).slice(0, 60);
  }
  renderSuggestion(item, el) {
    el.addClass("hs-suggest");
    if (item.thumb) el.createEl("img", { attr: { src: item.thumb, alt: "" } });
    const t = el.createDiv();
    t.createDiv({ cls: "hs-suggest-label", text: item.label });
    if (item.hint) t.createDiv({ cls: "hs-suggest-hint", text: item.hint });
  }
  selectSuggestion(item) {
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
    const text2 = mark >= 0 ? item.insert.slice(0, mark) + item.insert.slice(mark + CURSOR.length) : item.insert;
    editor.replaceRange(text2, start, end);
    const offset = editor.posToOffset(start) + (mark >= 0 ? mark : text2.length);
    editor.setCursor(editor.offsetToPos(offset));
  }
};

// src/exif.ts
async function takenAt(file) {
  if (!/jpe?g$/i.test(file.type) && !/\.jpe?g$/i.test(file.name)) return null;
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer();
    const v = new DataView(buf);
    if (v.getUint16(0) !== 65496) return null;
    let at = 2;
    while (at + 4 < v.byteLength) {
      const marker = v.getUint16(at);
      const size = v.getUint16(at + 2);
      if (marker === 65505 && v.getUint32(at + 4) === 1165519206) return fromTiff(v, at + 10);
      if ((marker & 65280) !== 65280) return null;
      at += 2 + size;
    }
  } catch {
  }
  return null;
}
function fromTiff(v, tiff) {
  const little = v.getUint16(tiff) === 18761;
  const u16 = (o) => v.getUint16(tiff + o, little);
  const u32 = (o) => v.getUint32(tiff + o, little);
  const find = (ifd, tag2) => {
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (u16(e) === tag2) return e;
    }
    return null;
  };
  const ifd0 = u32(4);
  const exifPtr = find(ifd0, 34665);
  const read = (entry) => {
    if (entry === null) return null;
    const count = u32(entry + 4);
    const off = count > 4 ? u32(entry + 8) : entry + 8;
    let s = "";
    for (let i = 0; i < count - 1; i++) s += String.fromCharCode(v.getUint8(tiff + off + i));
    return s;
  };
  const raw = (exifPtr !== null ? read(find(u32(exifPtr + 8), 36867)) : null) ?? read(find(ifd0, 306));
  const m = raw && /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(raw);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

// src/images.ts
async function load(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error(`Can't open ${file.name}. HEIC photos need to be shared as JPEG (most phones do it on their own).`);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 3e4);
  }
}
function draw(img, max) {
  const w0 = img.naturalWidth, h0 = img.naturalHeight;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return canvas;
}
var blob = (c, type, q2) => new Promise((ok, fail) => c.toBlob((b) => b ? ok(b) : fail(new Error("The phone couldn't encode the photo.")), type, q2));
async function processPhoto(file, max, quality) {
  const img = await load(file);
  const canvas = draw(img, max);
  const out = await blob(canvas, "image/jpeg", quality);
  const small2 = draw(img, 240);
  return { data: await out.arrayBuffer(), width: canvas.width, height: canvas.height, thumb: small2.toDataURL("image/jpeg", 0.7) };
}
function pickFiles(multiple = true) {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.style.display = "none";
    document.body.appendChild(input);
    let done = false;
    const finish = (files) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(files);
    };
    input.addEventListener("change", () => finish(Array.from(input.files ?? [])));
    input.addEventListener("cancel", () => finish([]));
    input.click();
  });
}
function slugify(s) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
function goodName(original) {
  const s = slugify(original);
  if (!s || /^(img|image|dsc|pxl|photo|screenshot|whatsapp|signal|mvimg)?[-0-9a-z]*\d{4,}/.test(s) || !/[a-z]{3}/.test(s)) return "";
  return s;
}

// src/main.ts
var DEFAULTS = { siteRoot: "", defaultLang: "bn", maxSize: 2400, quality: 0.85 };
var IMAGE = /\.(jpe?g|png|webp|gif)$/i;
var q = (s) => `"${s.replace(/"/g, "\u201D")}"`;
var attr2 = (k, v) => v.trim() ? ` ${k}=${q(v.trim())}` : "";
var SitePlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULTS;
    /** The post last open in an editor, for the preview to fall back on. */
    this.lastPost = null;
    this.known = null;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.addSettingTab(new SiteSettings(this.app, this));
    this.registerEditorExtension(shortcodeHighlighter((file, photo) => this.photoUrl(file, photo), (view, at) => this.editAt(view, at)));
    this.registerEditorSuggest(new ShortcodeSuggest(this));
    this.registerView(PREVIEW, (leaf) => new PreviewView(leaf, this));
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian4.MarkdownView && this.post(leaf.view.file)) this.lastPost = leaf.view.file;
    }));
    const actions = [
      { id: "new-post", name: "New post", icon: "file-plus", run: () => new NewPostModal(this).open() },
      { id: "add-photos", name: "Add photos from the phone", icon: "image-plus", editor: true, run: (e) => this.addPhotos(e) },
      { id: "use-photos", name: "Use photos already in the post's folder", icon: "images", editor: true, run: (e) => this.usePhotos(e) },
      { id: "moment", name: "Add a moment (trip stop)", icon: "map-pin", editor: true, run: (e) => this.addMoment(e) },
      { id: "divider", name: "Add a divider line", icon: "minus", editor: true, run: (e) => new DividerModal(this.app, e).open() },
      { id: "block", name: "Add a block (tldr, quote, steps \u2026)", icon: "blocks", editor: true, run: (e) => new BlockModal(this.app, e).open() },
      { id: "edit", name: "Change the photo, moment or divider under the cursor", icon: "pencil", editor: true, run: (e) => this.editAtCursor(e) },
      { id: "preview", name: "Show the site preview", icon: "eye", run: () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost) },
      { id: "check", name: "Check the post", icon: "list-checks", editor: true, run: () => this.checkPost(false) },
      { id: "cover", name: "Choose the cover photo", icon: "image", editor: true, run: () => this.chooseCover() },
      { id: "pinned", name: "Pin or unpin this post", icon: "pin", editor: true, run: () => this.togglePinned() },
      { id: "updated", name: "Mark as updated today", icon: "calendar-check", editor: true, run: () => this.markUpdated() },
      { id: "publish", name: "Check and publish (remove Draft)", icon: "send", editor: true, run: () => this.checkPost(true) },
      { id: "push", name: "Commit and push (Obsidian Git)", icon: "upload-cloud", run: () => this.push() }
    ];
    for (const a of actions) {
      if (a.editor) this.addCommand({ id: a.id, name: a.name, icon: a.icon, editorCallback: (e) => a.run(e) });
      else this.addCommand({ id: a.id, name: a.name, icon: a.icon, callback: () => a.run(null) });
    }
    this.addCommand({ id: "menu", name: "All post tools", icon: "pen-line", callback: () => this.openMenu(actions) });
    this.addRibbonIcon("pen-line", "Post tools", () => this.openMenu(actions));
    this.addRibbonIcon("eye", "Site preview", () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost));
    this.registerEvent(this.app.workspace.on("editor-menu", (menu, editor) => {
      if (!this.post()) return;
      for (const a of actions.filter((x) => x.editor)) menu.addItem((i) => i.setTitle(a.name).setIcon(a.icon).setSection("site").onClick(() => a.run(editor)));
    }));
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  // ------------------------------------------------------------------ paths
  path(p) {
    return (0, import_obsidian4.normalizePath)(this.settings.siteRoot ? `${this.settings.siteRoot}/${p}` : p);
  }
  post(file = this.app.workspace.getActiveFile()) {
    if (!file || file.extension !== "md") return null;
    const input = this.path("input") + "/";
    if (!file.path.startsWith(input)) return null;
    const rest = file.path.slice(input.length).split("/");
    const lang = rest[0] === "bn" ? "bn" : "en";
    if (lang === "bn") rest.shift();
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    return { file, lang, section: rest.length > 1 ? rest[0] : "", folder: String(fm?.Photos ?? file.basename) };
  }
  needPost() {
    const p = this.post();
    if (!p) new import_obsidian4.Notice("Open a post first (a file under input/).");
    return p;
  }
  photoFolder(post) {
    return this.path(`photos/${post.folder}`);
  }
  photoUrl(file, photo) {
    const post = this.post(file);
    if (!post) return null;
    const f = this.app.vault.getAbstractFileByPath(`${this.photoFolder(post)}/${photo}`);
    return f instanceof import_obsidian4.TFile ? this.app.vault.getResourcePath(f) : null;
  }
  shot(name) {
    const f = this.app.vault.getAbstractFileByPath(this.path(`docs/guidebook/shots/${name}.jpg`));
    return f instanceof import_obsidian4.TFile ? this.app.vault.getResourcePath(f) : null;
  }
  photosIn(post) {
    const prefix = this.photoFolder(post) + "/";
    return this.app.vault.getFiles().filter((f) => f.path.startsWith(prefix) && !f.path.slice(prefix.length).includes("/") && IMAGE.test(f.name)).sort((a, b) => a.name.localeCompare(b.name));
  }
  async ensureFolder(path) {
    if (!await this.app.vault.adapter.exists(path)) await this.app.vault.createFolder(path);
  }
  /** Saves new photos; a name already taken gets -2, -3 … */
  async save(post, picks) {
    const folder = this.photoFolder(post);
    await this.ensureFolder(folder);
    for (const p of picks) {
      if (!p.data) continue;
      let base = slugify(p.name) || `${slugify(post.folder) || "photo"}-1`;
      let name = `${base}.jpg`;
      for (let n = 2; await this.app.vault.adapter.exists(`${folder}/${name}`); n++) name = `${base}-${n}.jpg`;
      await this.app.vault.createBinary(`${folder}/${name}`, p.data);
      p.name = name;
      p.data = void 0;
    }
  }
  // ------------------------------------------------------------------ actions
  openMenu(actions) {
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView)?.editor ?? null;
    new ActionModal(this.app, actions.filter((a) => !a.editor || editor && this.post()), (a) => a.run(editor)).open();
  }
  async importFromPhone(post, multiple = true) {
    const files = await pickFiles(multiple);
    if (!files.length) return [];
    const note = new import_obsidian4.Notice(`Getting ${files.length} photo${files.length > 1 ? "s" : ""} ready\u2026`, 0);
    const picks = [];
    try {
      for (const f of files) {
        const taken = await takenAt(f);
        const p = await processPhoto(f, this.settings.maxSize, this.settings.quality);
        picks.push({ name: goodName(f.name), thumb: p.thumb, alt: "", note: "", data: p.data, taken });
      }
    } catch (e) {
      new import_obsidian4.Notice(String(e.message ?? e));
    } finally {
      note.hide();
    }
    return picks;
  }
  async addPhotos(editor) {
    const post = this.needPost();
    if (!post) return;
    const picks = await this.importFromPhone(post);
    if (picks.length) new PhotoModal(this, editor, post, picks).open();
  }
  usePhotos(editor) {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new import_obsidian4.Notice(`No photos in ${this.photoFolder(post)} yet. Use "Add photos from the phone".`);
    new PhotoChooser(this, files, true, (chosen) => {
      const picks = chosen.map((f) => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" }));
      new PhotoModal(this, editor, post, picks).open();
    }).open();
  }
  addMoment(editor) {
    const post = this.needPost();
    if (post) new MomentModal(this, editor, post).open();
  }
  chooseCover() {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new import_obsidian4.Notice("Add photos to the post first.");
    new PhotoChooser(this, files, false, ([f]) => this.setCover(post, f.name)).open();
  }
  async setCover(post, name) {
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.CoverPhoto = name;
    });
    new import_obsidian4.Notice(`Cover: ${name}`);
  }
  async togglePinned() {
    const post = this.needPost();
    if (!post) return;
    let now = false;
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      now = !fm.Pinned;
      if (now) fm.Pinned = true;
      else delete fm.Pinned;
    });
    new import_obsidian4.Notice(now ? "Pinned: it shows in the remembered section." : "Not pinned any more.");
  }
  async markUpdated() {
    const post = this.needPost();
    if (!post) return;
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.Updated = iso(/* @__PURE__ */ new Date());
    });
    new import_obsidian4.Notice("Updated date set to today.");
  }
  /** The names of every shortcode the site has, read from its C# sources (class XShortcode). */
  async knownShortcodes() {
    if (this.known) return this.known;
    const names = /* @__PURE__ */ new Set();
    const walk = async (dir) => {
      if (!await this.app.vault.adapter.exists(dir)) return;
      const { files, folders } = await this.app.vault.adapter.list(dir);
      for (const f of files.filter((x) => x.endsWith(".cs"))) {
        for (const m of (await this.app.vault.adapter.read(f)).matchAll(/class\s+(\w+)Shortcode\b/g)) names.add(m[1].toLowerCase());
      }
      for (const d of folders) await walk(d);
    };
    await walk(this.path("src"));
    this.known = names.size ? names : null;
    return this.known;
  }
  async checkPost(publish) {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView);
    const text2 = view?.file === post.file ? view.editor.getValue() : await this.app.vault.read(post.file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian4.parseYaml)(m[1]) ?? {} : {};
    } catch {
      return new import_obsidian4.Notice("The front matter (between the --- lines) has a mistake in it.");
    }
    const body = m ? text2.slice(m[0].length) : text2;
    const issues = check(fm, body, this.photosIn(post).map((f) => f.name), await this.knownShortcodes(), ["tech", "life"].includes(post.section));
    new CheckModal(this, post, issues, publish, !!fm.Draft).open();
  }
  async publishNow(post) {
    await this.app.fileManager.processFrontMatter(post.file, (f) => {
      delete f.Draft;
    });
    new import_obsidian4.Notice("Draft removed. Commit and push to put it on the site.");
  }
  // ------------------------------------------------------------------ editing what's there
  /** The shortcode at an offset in the open note, with its text range. */
  shortcodeAt(editor, offset) {
    const all = findAll(editor.getValue());
    return all.find((s) => offset >= s.from && offset <= s.to) ?? null;
  }
  editAtCursor(editor) {
    const s = this.shortcodeAt(editor, editor.posToOffset(editor.getCursor()));
    if (!s) return new import_obsidian4.Notice("Put the cursor inside a photo, moment or divider first.");
    this.edit(editor, s);
  }
  /** From the ✎ button in the editor. */
  editAt(view, at) {
    const md2 = this.app.workspace.getLeavesOfType("markdown").map((l) => l.view).find((v) => v.editor.cm === view);
    if (!md2) return;
    const s = this.shortcodeAt(md2.editor, at);
    if (s) this.edit(md2.editor, s);
  }
  edit(editor, s) {
    const post = this.needPost();
    if (!post) return;
    const range = { from: s.from, to: s.to };
    if (s.name === "divider") return new DividerModal(this.app, editor, range).open();
    if (s.name === "moment") return new MomentModal(this, editor, post, s.args, range).open();
    const layout = LAYOUTS.find((l) => l.id === s.name);
    if (!layout) return new import_obsidian4.Notice(`A ${s.name} block is plain text: change it right in the note.`);
    const url = (name) => this.photoUrl(post.file, name) ?? "";
    const picks = s.name === "photo" || s.name === "wide" ? [{ name: get(s.args, "src", 0) ?? "", alt: get(s.args, "alt", 1) ?? "", note: "", thumb: "" }] : s.name === "story" ? storySteps(s.content).map((st) => ({ name: st.file, alt: st.alt, note: st.text.trim(), thumb: "" })) : photoLines(s.content).map((l) => ({ name: l.file, alt: l.alt, note: l.note, thumb: "" }));
    for (const p of picks) p.thumb = url(p.name);
    new PhotoModal(this, editor, post, picks, { layout: s.name, args: s.args, range }).open();
  }
  /** From the name suggestion: photos for one layout, from the phone or the folder. */
  photosFor(editor, layout) {
    const post = this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    const fromPhone = async () => {
      const picks = await this.importFromPhone(post);
      if (picks.length) new PhotoModal(this, editor, post, picks, { layout }).open();
    };
    if (!files.length) return void fromPhone();
    new ChoiceModal(this.app, "Which photos?", [
      ["From the phone", fromPhone],
      ["From the post's folder", () => new PhotoChooser(this, files, layout !== "photo" && layout !== "wide", (chosen) => new PhotoModal(this, editor, post, chosen.map((f) => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" })), { layout }).open()).open()]
    ]).open();
  }
  push() {
    const commands = this.app.commands;
    const id = ["obsidian-git:push", "obsidian-git:commit-push-specified-message"].find((c) => c in commands.commands);
    if (!id) return new import_obsidian4.Notice("Install and set up the Obsidian Git plugin first.");
    commands.executeCommandById(id);
  }
};
function insert(editor, text2, range) {
  if (range) {
    const clean2 = text2.replace(CURSOR, "");
    editor.replaceRange(clean2, editor.offsetToPos(range.from), editor.offsetToPos(range.to));
    editor.setCursor(editor.offsetToPos(range.from + clean2.length));
    editor.focus();
    return;
  }
  const cur = editor.getCursor();
  const line = editor.getLine(cur.line);
  const before = cur.ch > 0 || line.trim() ? cur.ch > 0 ? "\n\n" : "" : "";
  const after = line.slice(cur.ch).trim() ? "\n\n" : "\n";
  const mark = text2.indexOf(CURSOR);
  const clean = mark >= 0 ? text2.slice(0, mark) + text2.slice(mark + CURSOR.length) : text2;
  const full = before + clean + after;
  editor.replaceRange(full, cur);
  const target = before.length + (mark >= 0 ? mark : clean.length + after.length);
  editor.setCursor(editor.offsetToPos(editor.posToOffset(cur) + target));
  editor.focus();
}
var ActionModal = class extends import_obsidian4.FuzzySuggestModal {
  constructor(app, actions, pick) {
    super(app);
    this.actions = actions;
    this.pick = pick;
    this.setPlaceholder("What do you want to do?");
  }
  getItems() {
    return this.actions;
  }
  getItemText(a) {
    return a.name;
  }
  onChooseItem(a) {
    this.pick(a);
  }
};
var DividerModal = class extends import_obsidian4.FuzzySuggestModal {
  constructor(app, editor, range) {
    super(app);
    this.editor = editor;
    this.range = range;
    this.setPlaceholder("Which line?");
  }
  getItems() {
    return DIVIDERS;
  }
  getItemText([id, look]) {
    return `${id}: ${look}`;
  }
  onChooseItem([id]) {
    if (id === "label") new TextModal(this.app, "Words in the middle of the line", "\u09AA\u09B0\u09C7\u09B0 \u09A6\u09BF\u09A8", (t) => insert(this.editor, `<?! divider label ${q(t)} /?>`, this.range)).open();
    else insert(this.editor, id === "stars" ? "<?! divider /?>" : `<?! divider ${id} /?>`, this.range);
  }
};
var BlockModal = class extends import_obsidian4.FuzzySuggestModal {
  constructor(app, editor) {
    super(app);
    this.editor = editor;
    this.setPlaceholder("Which block?");
  }
  getItems() {
    return BLOCKS;
  }
  getItemText(b) {
    return b.name;
  }
  onChooseItem(b) {
    insert(this.editor, b.text);
  }
};
var TextModal = class extends import_obsidian4.Modal {
  constructor(app, title, placeholder, done) {
    super(app);
    this.title = title;
    this.placeholder = placeholder;
    this.done = done;
  }
  onOpen() {
    this.setTitle(this.title);
    let value = "";
    new import_obsidian4.Setting(this.contentEl).addText((t) => {
      t.setPlaceholder(this.placeholder).onChange((v) => value = v);
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && value.trim()) {
          this.close();
          this.done(value.trim());
        }
      });
      setTimeout(() => t.inputEl.focus(), 50);
    });
    new import_obsidian4.Setting(this.contentEl).addButton((b) => b.setButtonText("Add").setCta().onClick(() => {
      if (!value.trim()) return;
      this.close();
      this.done(value.trim());
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoChooser = class extends import_obsidian4.Modal {
  constructor(plugin, files, many, done) {
    super(plugin.app);
    this.plugin = plugin;
    this.files = files;
    this.many = many;
    this.done = done;
    this.chosen = [];
  }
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
        if (!this.many) {
          this.close();
          this.done([f]);
          return;
        }
        const i = this.chosen.indexOf(f);
        if (i >= 0) this.chosen.splice(i, 1);
        else this.chosen.push(f);
        grid.querySelectorAll(".hs-choose-cell").forEach((c, n) => {
          const at = this.chosen.indexOf(this.files[n]);
          c.toggleClass("is-on", at >= 0);
          c.querySelector(".hs-badge").setText(at >= 0 ? String(at + 1) : "");
        });
      };
    }
    if (this.many) new import_obsidian4.Setting(this.contentEl).addButton((b) => b.setButtonText("Next").setCta().onClick(() => {
      if (!this.chosen.length) return new import_obsidian4.Notice("Tap at least one photo.");
      this.close();
      this.done(this.chosen);
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoModal = class extends import_obsidian4.Modal {
  constructor(plugin, editor, post, picks, opts = {}) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.post = post;
    this.picks = picks;
    this.opts = opts;
    this.frame = "";
    this.caption = "";
    this.size = "";
    this.side = "";
    this.place = "";
    this.date = "";
    this.label = "";
    const n = picks.length;
    this.layout = opts.layout ?? (n === 1 ? "photo" : n === 2 ? "pair" : "grid");
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    this.cover = !fm?.CoverPhoto && !opts.range;
    this.place = String(fm?.Place ?? "");
    if (opts.args) {
      const a = opts.args, single = this.layout === "photo" || this.layout === "wide";
      this.frame = get(a, "frame") ?? "";
      const mood = FRAMES.find((f) => f.mood && f.mood === this.frame);
      if (mood) this.frame = mood.id;
      this.caption = get(a, "caption", single ? 2 : 0) ?? "";
      this.size = get(a, "size")?.[0] ?? "";
      this.side = get(a, "side") ?? "";
      this.place = get(a, "place") ?? "";
      this.date = get(a, "date") ?? "";
      this.label = get(a, "label") ?? "";
    }
    const taken = picks.find((p) => p.taken)?.taken;
    if (taken) this.date = day(taken, post.lang);
  }
  onOpen() {
    this.setTitle(`${this.opts.range ? "Change: " : ""}${this.picks.length} photo${this.picks.length > 1 ? "s" : ""}`);
    this.modalEl.addClass("hs-modal");
    const { contentEl } = this;
    const list2 = contentEl.createDiv("hs-picks");
    this.picks.forEach((p, i) => {
      const row = list2.createDiv("hs-pick");
      row.createEl("img", { attr: { src: p.thumb, alt: "" } });
      const fields = row.createDiv("hs-pick-fields");
      if (p.data) {
        const name = fields.createEl("input", { type: "text", attr: { placeholder: "file name in English: bamboo-raft", value: p.name } });
        name.oninput = () => p.name = name.value;
      } else fields.createDiv({ cls: "hs-pick-name", text: p.name });
      const alt = fields.createEl("textarea", { attr: { rows: "2", placeholder: "What's in it, for someone who can't see it (alt)" } });
      alt.value = p.alt;
      alt.oninput = () => p.alt = alt.value;
      const note = fields.createEl("textarea", { cls: "hs-note", attr: { rows: "1", placeholder: "" } });
      note.value = p.note;
      note.oninput = () => p.note = note.value;
      row.dataset.i = String(i);
    });
    new import_obsidian4.Setting(contentEl).setName("Layout").addDropdown((d) => {
      for (const l of LAYOUTS) d.addOption(l.id, l.name);
      d.setValue(this.layout).onChange((v) => {
        this.layout = v;
        this.frame = "";
        this.draw();
      });
    });
    this.options = contentEl.createDiv();
    this.draw();
    new import_obsidian4.Setting(contentEl).addButton((b) => b.setButtonText(this.opts.range ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
  }
  draw() {
    const el = this.options;
    el.empty();
    const layout = LAYOUTS.find((l) => l.id === this.layout);
    const n = this.picks.length;
    const warn = n < layout.count[0] ? `wants at least ${layout.count[0]} photos` : n > layout.count[1] ? `shows at most ${layout.count[1]}` : "";
    el.createDiv({ cls: "hs-hint" + (warn ? " is-warn" : ""), text: warn ? `${layout.hint} It ${warn}.` : layout.hint });
    this.preview(el, `layout-${layout.id}`);
    const notePh = this.layout === "scatter" ? "handwritten note under the print" : this.layout === "story" ? "the text beside this photo" : "";
    this.contentEl.querySelectorAll(".hs-note").forEach((i) => {
      i.placeholder = notePh;
      i.rows = this.layout === "story" ? 3 : 1;
      i.toggle(!!notePh);
    });
    if (layout.frames.length > 1) {
      new import_obsidian4.Setting(el).setName("Frame").setDesc("How the photo is dressed. A mood name works too.").addDropdown((d) => {
        for (const f2 of layout.frames) d.addOption(f2, frameName(f2));
        d.setValue(this.frame).onChange((v) => {
          this.frame = v;
          this.draw();
        });
      });
      if (this.frame) this.preview(el, `frame-${this.frame}`);
    }
    new import_obsidian4.Setting(el).setName("Caption").addText((t) => t.setValue(this.caption).onChange((v) => this.caption = v));
    if (this.layout === "photo") {
      new import_obsidian4.Setting(el).setName("Size").addDropdown((d) => d.addOptions({ "": "Normal", s: "Small", l: "Large" }).setValue(this.size).onChange((v) => this.size = v));
      if (!["boarding-pass", "postcard"].includes(this.frame))
        new import_obsidian4.Setting(el).setName("Beside the text").setDesc("The text wraps around it; on a phone it sits on its own.").addDropdown((d) => d.addOptions({ "": "No", left: "Left", right: "Right" }).setValue(this.side).onChange((v) => this.side = v));
    }
    const f = FRAMES.find((x) => x.id === this.frame);
    const wants = new Set(f?.wants ?? []);
    if (this.layout === "booth") {
      wants.add("place");
      wants.add("date");
    }
    if (f?.hint) el.createDiv({ cls: "hs-hint", text: f.hint });
    if (wants.has("place")) new import_obsidian4.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => this.place = v));
    if (wants.has("date")) new import_obsidian4.Setting(el).setName("Date").addText((t) => t.setValue(this.date).onChange((v) => this.date = v));
    if (wants.has("label")) new import_obsidian4.Setting(el).setName("Label").addText((t) => t.setValue(this.label).onChange((v) => this.label = v));
    if (!this.opts.range) new import_obsidian4.Setting(el).setName("Make the first photo the cover").setDesc("Shown in the lists, the share card and Google; not on the page.").addToggle((t) => t.setValue(this.cover).onChange((v) => this.cover = v));
  }
  preview(el, shot) {
    const src = this.plugin.shot(shot);
    if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
  }
  async finish() {
    const missing = this.picks.filter((p) => !p.alt.trim()).length;
    if (missing) return new import_obsidian4.Notice(`Write the alt text for ${missing === 1 ? "the photo" : `all ${missing} photos`}: it's what a screen reader says, and what Google reads.`);
    this.close();
    try {
      await this.plugin.save(this.post, this.picks);
    } catch (e) {
      return new import_obsidian4.Notice(`Couldn't save the photos: ${e.message}`);
    }
    insert(this.editor, this.code(), this.opts.range);
    if (this.cover) await this.plugin.setCover(this.post, this.picks[0].name);
  }
  code() {
    const l = this.layout;
    const opts = attr2("frame", this.frame) + attr2("size", this.size) + attr2("side", this.side) + attr2("place", this.place && this.wants("place") ? this.place : "") + attr2("date", this.date && this.wants("date") ? this.date : "") + attr2("label", this.label && this.wants("label") ? this.label : "");
    const cap = attr2("caption", this.caption);
    if (l === "photo" || l === "wide") {
      const p = this.picks[0];
      return `<?! ${l} ${p.name}${opts}${attr2("alt", p.alt)}${cap} /?>`;
    }
    const lines2 = this.picks.map((p) => {
      if (l === "story") return `@ ${p.name} | ${p.alt.trim()}
${p.note.trim() || "\u2026"}`;
      if (l === "scatter" && p.note.trim()) return `${p.name} | ${p.alt.trim()} | ${p.note.trim()}`;
      return `${p.name} | ${p.alt.trim()}`;
    });
    return `<?! ${l}${opts}${cap} ?>
${lines2.join(l === "story" ? "\n\n" : "\n")}
<?!/ ${l} ?>`;
  }
  wants(field2) {
    if (this.layout === "booth" && field2 !== "label") return true;
    return !!FRAMES.find((x) => x.id === this.frame)?.wants.includes(field2);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var MomentModal = class extends import_obsidian4.Modal {
  constructor(plugin, editor, post, args, range) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.post = post;
    this.range = range;
    this.title = "";
    this.photo = null;
    this.alt = "";
    this.look = "";
    const now = /* @__PURE__ */ new Date();
    this.date = day(now, post.lang);
    this.time = time(now, post.lang);
    this.place = String(plugin.app.metadataCache.getFileCache(post.file)?.frontmatter?.Place ?? "");
    if (args) {
      this.title = get(args, "title", 0) ?? "";
      this.date = get(args, "date", 1) ?? "";
      this.time = get(args, "time", 2) ?? "";
      this.place = get(args, "place", 3) ?? "";
      const file = get(args, "photo", 4);
      if (file) this.photo = { name: file, thumb: plugin.photoUrl(post.file, file) ?? "", alt: "", note: "" };
      this.alt = get(args, "alt", 5) ?? "";
      this.look = get(args, "look", 6) ?? "";
    }
  }
  onOpen() {
    this.setTitle(this.range ? "Change the moment" : "A moment");
    this.modalEl.addClass("hs-modal");
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    const bn = this.post.lang === "bn";
    new import_obsidian4.Setting(el).setName("Heading").addText((t) => t.setPlaceholder(bn ? "\u09AC\u09BE\u0981\u09B6\u09C7\u09B0 \u09AD\u09C7\u09B2\u09BE\u09AF\u09BC \u0995\u09AF\u09BC\u09C7\u0995 \u09AE\u09BF\u09A8\u09BF\u099F" : "A few minutes on a raft").setValue(this.title).onChange((v) => this.title = v));
    const photo = new import_obsidian4.Setting(el).setName("Photo");
    if (this.photo) {
      photo.controlEl.createEl("img", { cls: "hs-moment-thumb", attr: { src: this.photo.thumb, alt: "" } });
      photo.setDesc(this.photo.data ? "New, from the phone" : this.photo.name);
    }
    photo.addButton((b) => b.setButtonText("From the phone").onClick(async () => {
      const [p] = await this.plugin.importFromPhone(this.post, false);
      if (!p) return;
      this.photo = p;
      if (p.taken) {
        this.date = day(p.taken, this.post.lang);
        this.time = time(p.taken, this.post.lang);
      }
      this.draw();
    }));
    const existing = this.plugin.photosIn(this.post);
    if (existing.length) photo.addButton((b) => b.setButtonText("From the folder").onClick(() => new PhotoChooser(this.plugin, existing, false, ([f]) => {
      this.photo = { name: f.name, thumb: this.plugin.app.vault.getResourcePath(f), alt: "", note: "" };
      this.draw();
    }).open()));
    if (this.photo?.data) {
      new import_obsidian4.Setting(el).setName("File name").setDesc("English, with dashes").addText((t) => t.setPlaceholder("bamboo-raft").setValue(this.photo.name).onChange((v) => this.photo.name = v));
    }
    if (this.photo) new import_obsidian4.Setting(el).setName("Alt text").addTextArea((t) => t.setValue(this.alt).onChange((v) => this.alt = v));
    new import_obsidian4.Setting(el).setName("Date").setDesc(this.photo?.taken ? "From the photo" : "").addText((t) => t.setValue(this.date).onChange((v) => this.date = v));
    new import_obsidian4.Setting(el).setName("Time").addText((t) => t.setValue(this.time).onChange((v) => this.time = v));
    new import_obsidian4.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => this.place = v));
    if (this.photo) {
      new import_obsidian4.Setting(el).setName("Look").addDropdown((d) => {
        for (const [id, name] of MOMENT_LOOKS) d.addOption(id, name);
        d.setValue(this.look).onChange((v) => {
          this.look = v;
          this.draw();
        });
      });
      const src = this.plugin.shot(`moment-${this.look || "polaroid"}`);
      if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
    }
    new import_obsidian4.Setting(el).addButton((b) => b.setButtonText(this.range ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
  }
  async finish() {
    if (!this.title.trim()) return new import_obsidian4.Notice("Give the moment a heading.");
    if (this.photo && !this.alt.trim()) return new import_obsidian4.Notice("Write the alt text for the photo.");
    this.close();
    if (this.photo?.data) await this.plugin.save(this.post, [this.photo]);
    const photo = this.photo ? attr2("photo", this.photo.name) + attr2("alt", this.alt) + attr2("look", this.look) : "";
    insert(this.editor, `<?! moment ${q(this.title.trim())}${attr2("date", this.date)}${attr2("time", this.time)}${attr2("place", this.place)}${photo} /?>` + (this.range ? "" : "\n\n" + CURSOR), this.range);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ChoiceModal = class extends import_obsidian4.Modal {
  constructor(app, title, choices) {
    super(app);
    this.title = title;
    this.choices = choices;
  }
  onOpen() {
    this.setTitle(this.title);
    const s = new import_obsidian4.Setting(this.contentEl);
    for (const [label, run] of this.choices) s.addButton((b) => b.setButtonText(label).onClick(() => {
      this.close();
      run();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var CheckModal = class extends import_obsidian4.Modal {
  constructor(plugin, post, issues, publish, draft) {
    super(plugin.app);
    this.plugin = plugin;
    this.post = post;
    this.issues = issues;
    this.publish = publish;
    this.draft = draft;
  }
  onOpen() {
    const errors = this.issues.filter((i) => i.level === "error");
    this.setTitle(errors.length ? `${errors.length} thing${errors.length > 1 ? "s" : ""} to fix` : this.issues.length ? "Nearly there" : "All good");
    this.modalEl.addClass("hs-modal");
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    if (!this.issues.length) el.createDiv({ cls: "hs-ok", text: "No problems found: the alt text, photos, frames and front matter all check out." });
    if (this.issues.some((i) => i.level === "error")) el.createDiv({ cls: "hs-hint", text: "The red ones would stop the site's build." });
    const list2 = el.createEl("ul", { cls: "hs-issues" });
    for (const issue of this.issues) {
      const li = list2.createEl("li", { cls: `hs-issue is-${issue.level}` });
      li.createSpan({ text: issue.text });
      if (issue.unused) {
        const thumb = this.plugin.photoUrl(this.post.file, issue.unused);
        if (thumb) li.prepend(createEl("img", { attr: { src: thumb, alt: "" } }));
        li.createEl("button", { text: "Delete" }).onclick = async () => {
          const f = this.app.vault.getAbstractFileByPath(`${this.plugin.photoFolder(this.post)}/${issue.unused}`);
          if (f) await this.app.fileManager.trashFile(f);
          this.issues = this.issues.filter((i) => i !== issue);
          this.draw();
        };
      }
      if (issue.cover) li.createEl("button", { text: "Choose" }).onclick = () => {
        this.close();
        this.plugin.chooseCover();
      };
    }
    const actions = new import_obsidian4.Setting(el);
    const errors = this.issues.some((i) => i.level === "error");
    if (this.publish && this.draft) {
      actions.addButton((b) => {
        b.setButtonText(errors ? "Fix these first" : this.issues.length ? "Publish anyway" : "Publish").onClick(async () => {
          if (errors) return;
          this.close();
          await this.plugin.publishNow(this.post);
        });
        if (errors) b.setDisabled(true);
        else b.setCta();
      });
    } else if (this.publish) {
      el.createDiv({ cls: "hs-hint", text: "This post isn't a draft: it's already published." });
    }
    actions.addButton((b) => b.setButtonText("Close").onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var NewPostModal = class extends import_obsidian4.Modal {
  constructor(plugin) {
    super(plugin.app);
    this.plugin = plugin;
    this.section = "life";
    this.title = "";
    this.slug = "";
    this.slugTouched = false;
    this.description = "";
    this.topic = "";
    this.tags = "";
    this.topics = {};
    this.lang = plugin.settings.defaultLang;
  }
  async onOpen() {
    this.setTitle("New post");
    this.modalEl.addClass("hs-modal");
    try {
      const yml = await this.app.vault.adapter.read(this.plugin.path("data/topics.yml"));
      this.topics = (0, import_obsidian4.parseYaml)(yml) ?? {};
    } catch {
      this.topics = {};
    }
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    new import_obsidian4.Setting(el).setName("Language").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(this.lang).onChange((v) => {
      this.lang = v;
      this.draw();
    }));
    new import_obsidian4.Setting(el).setName("Section").addDropdown((d) => d.addOptions({ life: "Life", tech: "Tech" }).setValue(this.section).onChange((v) => {
      this.section = v;
      this.topic = "";
      this.draw();
    }));
    let slugInput;
    new import_obsidian4.Setting(el).setName("Title").addText((t) => t.setValue(this.title).onChange((v) => {
      this.title = v;
      if (!this.slugTouched) {
        this.slug = slugify(v);
        slugInput?.setValue(this.slug);
      }
    }));
    new import_obsidian4.Setting(el).setName("Address").setDesc("English, with dashes: it becomes the link and the photo folder, e.g. thanchi-november-2026").addText((t) => {
      slugInput = t;
      t.setValue(this.slug).onChange((v) => {
        this.slug = v;
        this.slugTouched = true;
      });
    });
    new import_obsidian4.Setting(el).setName("Description").setDesc("One or two lines: shown in lists and on Google.").addTextArea((t) => t.setValue(this.description).onChange((v) => this.description = v));
    const topics = this.topics[this.section] ?? [];
    if (topics.length) new import_obsidian4.Setting(el).setName("Topic").addDropdown((d) => {
      d.addOption("", "\u2014");
      for (const t of topics) d.addOption(t.key, this.lang === "bn" && t.nameBn ? t.nameBn : t.name);
      d.setValue(this.topic).onChange((v) => this.topic = v);
    });
    new import_obsidian4.Setting(el).setName("Tags").setDesc("Comma separated, in English").addText((t) => t.setValue(this.tags).onChange((v) => this.tags = v));
    new import_obsidian4.Setting(el).addButton((b) => b.setButtonText("Create").setCta().onClick(() => this.create()));
  }
  async create() {
    const slug = slugify(this.slug);
    if (!this.title.trim()) return new import_obsidian4.Notice("Give it a title.");
    if (!slug) return new import_obsidian4.Notice("Give it an address in English letters.");
    const dir = this.plugin.path(`input/${this.lang === "bn" ? "bn/" : ""}${this.section}`);
    const path = `${dir}/${slug}.md`;
    if (await this.app.vault.adapter.exists(path)) return new import_obsidian4.Notice(`${path} already exists.`);
    const tags = this.tags.split(",").map((t) => slugify(t)).filter(Boolean);
    const fm = [
      "---",
      `Title: ${q(this.title.trim())}`,
      `Description: ${q(this.description.trim().replace(/\s+/g, " "))}`,
      `Published: ${iso(/* @__PURE__ */ new Date())}`,
      this.topic ? `Topic: ${this.topic}` : "",
      tags.length ? `Tags: [${tags.join(", ")}]` : "",
      "Draft: true",
      "---"
    ].filter(Boolean).join("\n") + "\n\n";
    await this.plugin.ensureFolder(dir);
    const file = await this.app.vault.create(path, fm);
    this.close();
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView)?.editor;
    editor?.setCursor(editor.lastLine(), 0);
    new import_obsidian4.Notice("Created as a draft. Photos go into photos/" + slug + "/");
  }
  onClose() {
    this.contentEl.empty();
  }
};
var SiteSettings = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    new import_obsidian4.Setting(el).setName("Site folder").setDesc("Where the site's repo is in this vault. Empty when the vault is the repo itself.").addText((t) => t.setPlaceholder("portfolio").setValue(s.siteRoot).onChange((v) => {
      s.siteRoot = v.trim().replace(/^\/+|\/+$/g, "");
      save();
    }));
    new import_obsidian4.Setting(el).setName("New posts in").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(s.defaultLang).onChange((v) => {
      s.defaultLang = v;
      save();
    }));
    new import_obsidian4.Setting(el).setName("Longest side of a photo").setDesc("Photos are shrunk to this before they're saved. The site makes its own sizes from it; 2400 is plenty.").addText((t) => t.setValue(String(s.maxSize)).onChange((v) => {
      const n = parseInt(v);
      if (n >= 800) {
        s.maxSize = n;
        save();
      }
    }));
    new import_obsidian4.Setting(el).setName("JPEG quality").setDesc("0.5 to 1. 0.85 looks the same and is a third of the size.").addSlider((sl) => sl.setLimits(0.5, 1, 0.05).setValue(s.quality).setDynamicTooltip().onChange((v) => {
      s.quality = v;
      save();
    }));
  }
};
