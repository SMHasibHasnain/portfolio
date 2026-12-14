"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => SitePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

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
var BLOCKS = [
  { id: "tldr", name: "tldr: the point first", text: "<?! tldr ?>\n- |\n<?!/ tldr ?>" },
  { id: "quote", name: "quote: a big pull quote", text: '<?! quote by="" ?>\n|\n<?!/ quote ?>' },
  { id: "steps", name: "steps: numbered steps", text: "<?! steps ?>\n@ |\n\n@ \n<?!/ steps ?>" },
  { id: "timeline", name: "timeline: when | what", text: "<?! timeline ?>\n@ | \n<?!/ timeline ?>" },
  { id: "proscons", name: "proscons: pros and cons", text: "<?! proscons ?>\n@ pros\n- |\n\n@ cons\n- \n<?!/ proscons ?>" },
  { id: "stats", name: "stats: big numbers", text: "<?! stats ?>\n| | label | note\n<?!/ stats ?>" },
  { id: "receipt", name: "receipt: a till receipt", text: '<?! receipt title="" date="" ?>\n|: \nTotal: \n<?!/ receipt ?>' },
  { id: "glossary", name: "glossary: Term: meaning", text: "<?! glossary ?>\n|: \n<?!/ glossary ?>" },
  { id: "flashcard", name: "flashcard: question and answer", text: '<?! flashcard q="|" ?>\n\n<?!/ flashcard ?>' },
  { id: "messages", name: "messages: a chat thread", text: '<?! messages title="" ?>\n@ me 10:42\n|\n\n@ Friend 10:43\n\n<?!/ messages ?>' },
  { id: "ticket", name: "ticket: bug or postmortem", text: "<?! ticket ?>\n@ symptom\n|\n\n@ cause\n\n@ fix\n\n@ lesson\n\n<?!/ ticket ?>" },
  { id: "keys", name: "keys: keyboard keys", text: "<?! keys |Ctrl+K /?>" },
  { id: "map", name: "map: a place on a map", text: '<?! map q="|" /?>' },
  { id: "yt", name: "yt: YouTube video", text: '<?! yt | title="" /?>' },
  { id: "spotify", name: "spotify: a track or playlist", text: "<?! spotify | /?>" },
  { id: "linkcard", name: "linkcard: link preview", text: '<?! linkcard | title="" site="" ?>\n\n<?!/ linkcard ?>' },
  { id: "terminal", name: "terminal: commands and output", text: '<?! terminal title="" ?>\n$ |\n<?!/ terminal ?>' },
  { id: "browser", name: "browser: a browser window", text: '<?! browser url="|" ?>\n\n<?!/ browser ?>' },
  { id: "tests", name: "tests: a test run", text: '<?! tests title="" ?>\n+ |\n<?!/ tests ?>' },
  { id: "tree", name: "tree: a folder tree", text: '<?! tree title="|" ?>\nsrc/\n  Program.cs\n<?!/ tree ?>' },
  { id: "commit", name: "commit: a commit", text: "<?! commit ?>\n|\n<?!/ commit ?>" },
  { id: "error", name: "error: an error and its fix", text: "<?! error ?>\n|\n\n@ the fix\n\n<?!/ error ?>" },
  { id: "chat", name: "chat: talking to a model", text: "<?! chat ?>\n@ me\n|\n\n@ Claude\n\n<?!/ chat ?>" }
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

// src/editor.ts
var import_view = require("@codemirror/view");
var import_obsidian = require("obsidian");
var PHOTO_LAYOUTS = /* @__PURE__ */ new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);
var TAG = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
var PHOTO_ARG = /(?:^|\s)(?:photo=)?"?([\w.-]+\.(?:jpe?g|png|webp|gif))"?/i;
var PHOTO_LINE = /^(@ )?([\w.-]+\.(?:jpe?g|png|webp|gif))\s*(\||$)/i;
var Thumb = class extends import_view.WidgetType {
  constructor(src) {
    super();
    this.src = src;
  }
  eq(other) {
    return other.src === this.src;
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
function build(view, resolve) {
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
      const text = line.text;
      const found = [];
      const row = PHOTO_LINE.exec(text);
      if (row) {
        const t = thumb(row[2]);
        const start = line.from + (row[1]?.length ?? 0);
        if (t) found.push({ from: start, to: start, deco: t });
        found.push({ from: start, to: start + row[2].length, deco: import_view.Decoration.mark({ class: "hs-file" }) });
      }
      TAG.lastIndex = 0;
      let m;
      while (m = TAG.exec(text)) {
        const a = line.from + m.index, z = a + m[0].length;
        const k = kind(m[2]);
        const nameAt = a + m[0].indexOf(m[2], 3);
        found.push({ from: a, to: z, deco: import_view.Decoration.mark({ class: `hs-sc hs-sc--${k}${m[1] ? " hs-sc--close" : ""}` }) });
        found.push({ from: nameAt, to: nameAt + m[2].length, deco: import_view.Decoration.mark({ class: "hs-sc-name" }) });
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
function shortcodeHighlighter(resolve) {
  return import_view.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view, resolve);
      }
      update(u) {
        if (u.docChanged || u.viewportChanged) this.decorations = build(u.view, resolve);
      }
    },
    { decorations: (v) => v.decorations }
  );
}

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
  const find = (ifd, tag) => {
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (u16(e) === tag) return e;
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
  const small = draw(img, 240);
  return { data: await out.arrayBuffer(), width: canvas.width, height: canvas.height, thumb: small.toDataURL("image/jpeg", 0.7) };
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
var attr = (k, v) => v.trim() ? ` ${k}=${q(v.trim())}` : "";
var SitePlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULTS;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.addSettingTab(new SiteSettings(this.app, this));
    this.registerEditorExtension(shortcodeHighlighter((file, photo) => this.photoUrl(file, photo)));
    const actions = [
      { id: "new-post", name: "New post", icon: "file-plus", run: () => new NewPostModal(this).open() },
      { id: "add-photos", name: "Add photos from the phone", icon: "image-plus", editor: true, run: (e) => this.addPhotos(e) },
      { id: "use-photos", name: "Use photos already in the post's folder", icon: "images", editor: true, run: (e) => this.usePhotos(e) },
      { id: "moment", name: "Add a moment (trip stop)", icon: "map-pin", editor: true, run: (e) => this.addMoment(e) },
      { id: "divider", name: "Add a divider line", icon: "minus", editor: true, run: (e) => new DividerModal(this.app, e).open() },
      { id: "block", name: "Add a block (tldr, quote, steps \u2026)", icon: "blocks", editor: true, run: (e) => new BlockModal(this.app, e).open() },
      { id: "cover", name: "Choose the cover photo", icon: "image", editor: true, run: () => this.chooseCover() },
      { id: "pinned", name: "Pin or unpin this post", icon: "pin", editor: true, run: () => this.togglePinned() },
      { id: "updated", name: "Mark as updated today", icon: "calendar-check", editor: true, run: () => this.markUpdated() },
      { id: "publish", name: "Publish (remove Draft)", icon: "send", editor: true, run: () => this.publish() },
      { id: "push", name: "Commit and push (Obsidian Git)", icon: "upload-cloud", run: () => this.push() }
    ];
    for (const a of actions) {
      if (a.editor) this.addCommand({ id: a.id, name: a.name, icon: a.icon, editorCallback: (e) => a.run(e) });
      else this.addCommand({ id: a.id, name: a.name, icon: a.icon, callback: () => a.run(null) });
    }
    this.addCommand({ id: "menu", name: "All post tools", icon: "pen-line", callback: () => this.openMenu(actions) });
    this.addRibbonIcon("pen-line", "Post tools", () => this.openMenu(actions));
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
    return (0, import_obsidian2.normalizePath)(this.settings.siteRoot ? `${this.settings.siteRoot}/${p}` : p);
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
    if (!p) new import_obsidian2.Notice("Open a post first (a file under input/).");
    return p;
  }
  photoFolder(post) {
    return this.path(`photos/${post.folder}`);
  }
  photoUrl(file, photo) {
    const post = this.post(file);
    if (!post) return null;
    const f = this.app.vault.getAbstractFileByPath(`${this.photoFolder(post)}/${photo}`);
    return f instanceof import_obsidian2.TFile ? this.app.vault.getResourcePath(f) : null;
  }
  shot(name) {
    const f = this.app.vault.getAbstractFileByPath(this.path(`docs/guidebook/shots/${name}.jpg`));
    return f instanceof import_obsidian2.TFile ? this.app.vault.getResourcePath(f) : null;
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
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView)?.editor ?? null;
    new ActionModal(this.app, actions.filter((a) => !a.editor || editor && this.post()), (a) => a.run(editor)).open();
  }
  async importFromPhone(post, multiple = true) {
    const files = await pickFiles(multiple);
    if (!files.length) return [];
    const note = new import_obsidian2.Notice(`Getting ${files.length} photo${files.length > 1 ? "s" : ""} ready\u2026`, 0);
    const picks = [];
    try {
      for (const f of files) {
        const taken = await takenAt(f);
        const p = await processPhoto(f, this.settings.maxSize, this.settings.quality);
        picks.push({ name: goodName(f.name), thumb: p.thumb, alt: "", note: "", data: p.data, taken });
      }
    } catch (e) {
      new import_obsidian2.Notice(String(e.message ?? e));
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
    if (!files.length) return new import_obsidian2.Notice(`No photos in ${this.photoFolder(post)} yet. Use "Add photos from the phone".`);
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
    if (!files.length) return new import_obsidian2.Notice("Add photos to the post first.");
    new PhotoChooser(this, files, false, ([f]) => this.setCover(post, f.name)).open();
  }
  async setCover(post, name) {
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.CoverPhoto = name;
    });
    new import_obsidian2.Notice(`Cover: ${name}`);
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
    new import_obsidian2.Notice(now ? "Pinned: it shows in the remembered section." : "Not pinned any more.");
  }
  async markUpdated() {
    const post = this.needPost();
    if (!post) return;
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.Updated = iso(/* @__PURE__ */ new Date());
    });
    new import_obsidian2.Notice("Updated date set to today.");
  }
  async publish() {
    const post = this.needPost();
    if (!post) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const missing = ["Title", "Description"].filter((k) => !String(fm[k] ?? "").trim());
    if (missing.length) return new import_obsidian2.Notice(`Fill ${missing.join(" and ")} first.`);
    if (this.photosIn(post).length && !fm.CoverPhoto) new import_obsidian2.Notice('No cover photo: the lists and share card will use the first photo. Choose one with "Choose the cover photo".', 8e3);
    await this.app.fileManager.processFrontMatter(post.file, (f) => {
      delete f.Draft;
    });
    new import_obsidian2.Notice("Draft removed. Commit and push to put it on the site.");
  }
  push() {
    const commands = this.app.commands;
    const id = ["obsidian-git:push", "obsidian-git:commit-push-specified-message"].find((c) => c in commands.commands);
    if (!id) return new import_obsidian2.Notice("Install and set up the Obsidian Git plugin first.");
    commands.executeCommandById(id);
  }
};
function insert(editor, text) {
  const cur = editor.getCursor();
  const line = editor.getLine(cur.line);
  const before = cur.ch > 0 || line.trim() ? cur.ch > 0 ? "\n\n" : "" : "";
  const after = line.slice(cur.ch).trim() ? "\n\n" : "\n";
  const mark = text.indexOf("|");
  const clean = mark >= 0 ? text.slice(0, mark) + text.slice(mark + 1) : text;
  const full = before + clean + after;
  editor.replaceRange(full, cur);
  const target = before.length + (mark >= 0 ? mark : clean.length + after.length);
  editor.setCursor(editor.offsetToPos(editor.posToOffset(cur) + target));
  editor.focus();
}
var ActionModal = class extends import_obsidian2.FuzzySuggestModal {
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
var DividerModal = class extends import_obsidian2.FuzzySuggestModal {
  constructor(app, editor) {
    super(app);
    this.editor = editor;
    this.setPlaceholder("Which line?");
  }
  getItems() {
    return DIVIDERS;
  }
  getItemText([id, look]) {
    return `${id}: ${look}`;
  }
  onChooseItem([id]) {
    if (id === "label") new TextModal(this.app, "Words in the middle of the line", "\u09AA\u09B0\u09C7\u09B0 \u09A6\u09BF\u09A8", (t) => insert(this.editor, `<?! divider label ${q(t)} /?>`)).open();
    else insert(this.editor, id === "stars" ? "<?! divider /?>" : `<?! divider ${id} /?>`);
  }
};
var BlockModal = class extends import_obsidian2.FuzzySuggestModal {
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
var TextModal = class extends import_obsidian2.Modal {
  constructor(app, title, placeholder, done) {
    super(app);
    this.title = title;
    this.placeholder = placeholder;
    this.done = done;
  }
  onOpen() {
    this.setTitle(this.title);
    let value = "";
    new import_obsidian2.Setting(this.contentEl).addText((t) => {
      t.setPlaceholder(this.placeholder).onChange((v) => value = v);
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && value.trim()) {
          this.close();
          this.done(value.trim());
        }
      });
      setTimeout(() => t.inputEl.focus(), 50);
    });
    new import_obsidian2.Setting(this.contentEl).addButton((b) => b.setButtonText("Add").setCta().onClick(() => {
      if (!value.trim()) return;
      this.close();
      this.done(value.trim());
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoChooser = class extends import_obsidian2.Modal {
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
    if (this.many) new import_obsidian2.Setting(this.contentEl).addButton((b) => b.setButtonText("Next").setCta().onClick(() => {
      if (!this.chosen.length) return new import_obsidian2.Notice("Tap at least one photo.");
      this.close();
      this.done(this.chosen);
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoModal = class extends import_obsidian2.Modal {
  constructor(plugin, editor, post, picks) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.post = post;
    this.picks = picks;
    this.frame = "";
    this.caption = "";
    this.size = "";
    this.side = "";
    this.place = "";
    this.date = "";
    this.label = "";
    const n = picks.length;
    this.layout = n === 1 ? "photo" : n === 2 ? "pair" : "grid";
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    this.cover = !fm?.CoverPhoto;
    this.place = String(fm?.Place ?? "");
    const taken = picks.find((p) => p.taken)?.taken;
    if (taken) this.date = day(taken, post.lang);
  }
  onOpen() {
    this.setTitle(`${this.picks.length} photo${this.picks.length > 1 ? "s" : ""}`);
    this.modalEl.addClass("hs-modal");
    const { contentEl } = this;
    const list = contentEl.createDiv("hs-picks");
    this.picks.forEach((p, i) => {
      const row = list.createDiv("hs-pick");
      row.createEl("img", { attr: { src: p.thumb, alt: "" } });
      const fields = row.createDiv("hs-pick-fields");
      if (p.data) {
        const name = fields.createEl("input", { type: "text", attr: { placeholder: "file name in English: bamboo-raft", value: p.name } });
        name.oninput = () => p.name = name.value;
      } else fields.createDiv({ cls: "hs-pick-name", text: p.name });
      const alt = fields.createEl("textarea", { attr: { rows: "2", placeholder: "What's in it, for someone who can't see it (alt)" } });
      alt.oninput = () => p.alt = alt.value;
      const note = fields.createEl("input", { type: "text", cls: "hs-note", attr: { placeholder: "" } });
      note.oninput = () => p.note = note.value;
      row.dataset.i = String(i);
    });
    new import_obsidian2.Setting(contentEl).setName("Layout").addDropdown((d) => {
      for (const l of LAYOUTS) d.addOption(l.id, l.name);
      d.setValue(this.layout).onChange((v) => {
        this.layout = v;
        this.frame = "";
        this.draw();
      });
    });
    this.options = contentEl.createDiv();
    this.draw();
    new import_obsidian2.Setting(contentEl).addButton((b) => b.setButtonText("Add to the post").setCta().onClick(() => this.finish()));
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
      i.toggle(!!notePh);
    });
    if (layout.frames.length > 1) {
      new import_obsidian2.Setting(el).setName("Frame").setDesc("How the photo is dressed. A mood name works too.").addDropdown((d) => {
        for (const f2 of layout.frames) d.addOption(f2, frameName(f2));
        d.setValue(this.frame).onChange((v) => {
          this.frame = v;
          this.draw();
        });
      });
      if (this.frame) this.preview(el, `frame-${this.frame}`);
    }
    new import_obsidian2.Setting(el).setName("Caption").addText((t) => t.setValue(this.caption).onChange((v) => this.caption = v));
    if (this.layout === "photo") {
      new import_obsidian2.Setting(el).setName("Size").addDropdown((d) => d.addOptions({ "": "Normal", s: "Small", l: "Large" }).setValue(this.size).onChange((v) => this.size = v));
      if (!["boarding-pass", "postcard"].includes(this.frame))
        new import_obsidian2.Setting(el).setName("Beside the text").setDesc("The text wraps around it; on a phone it sits on its own.").addDropdown((d) => d.addOptions({ "": "No", left: "Left", right: "Right" }).setValue(this.side).onChange((v) => this.side = v));
    }
    const f = FRAMES.find((x) => x.id === this.frame);
    const wants = new Set(f?.wants ?? []);
    if (this.layout === "booth") {
      wants.add("place");
      wants.add("date");
    }
    if (f?.hint) el.createDiv({ cls: "hs-hint", text: f.hint });
    if (wants.has("place")) new import_obsidian2.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => this.place = v));
    if (wants.has("date")) new import_obsidian2.Setting(el).setName("Date").addText((t) => t.setValue(this.date).onChange((v) => this.date = v));
    if (wants.has("label")) new import_obsidian2.Setting(el).setName("Label").addText((t) => t.setValue(this.label).onChange((v) => this.label = v));
    new import_obsidian2.Setting(el).setName("Make the first photo the cover").setDesc("Shown in the lists, the share card and Google; not on the page.").addToggle((t) => t.setValue(this.cover).onChange((v) => this.cover = v));
  }
  preview(el, shot) {
    const src = this.plugin.shot(shot);
    if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
  }
  async finish() {
    const missing = this.picks.filter((p) => !p.alt.trim()).length;
    if (missing) return new import_obsidian2.Notice(`Write the alt text for ${missing === 1 ? "the photo" : `all ${missing} photos`}: it's what a screen reader says, and what Google reads.`);
    this.close();
    try {
      await this.plugin.save(this.post, this.picks);
    } catch (e) {
      return new import_obsidian2.Notice(`Couldn't save the photos: ${e.message}`);
    }
    insert(this.editor, this.code());
    if (this.cover) await this.plugin.setCover(this.post, this.picks[0].name);
  }
  code() {
    const l = this.layout;
    const opts = attr("frame", this.frame) + attr("size", this.size) + attr("side", this.side) + attr("place", this.place && this.wants("place") ? this.place : "") + attr("date", this.date && this.wants("date") ? this.date : "") + attr("label", this.label && this.wants("label") ? this.label : "");
    const cap = attr("caption", this.caption);
    if (l === "photo" || l === "wide") {
      const p = this.picks[0];
      return `<?! ${l} ${p.name}${opts}${attr("alt", p.alt)}${cap} /?>`;
    }
    const lines = this.picks.map((p) => {
      if (l === "story") return `@ ${p.name} | ${p.alt.trim()}
${p.note.trim() || "\u2026"}`;
      if (l === "scatter" && p.note.trim()) return `${p.name} | ${p.alt.trim()} | ${p.note.trim()}`;
      return `${p.name} | ${p.alt.trim()}`;
    });
    return `<?! ${l}${opts}${cap} ?>
${lines.join(l === "story" ? "\n\n" : "\n")}
<?!/ ${l} ?>`;
  }
  wants(field) {
    if (this.layout === "booth" && field !== "label") return true;
    return !!FRAMES.find((x) => x.id === this.frame)?.wants.includes(field);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var MomentModal = class extends import_obsidian2.Modal {
  constructor(plugin, editor, post) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.post = post;
    this.title = "";
    this.photo = null;
    this.alt = "";
    this.look = "";
    const now = /* @__PURE__ */ new Date();
    this.date = day(now, post.lang);
    this.time = time(now, post.lang);
    this.place = String(plugin.app.metadataCache.getFileCache(post.file)?.frontmatter?.Place ?? "");
  }
  onOpen() {
    this.setTitle("A moment");
    this.modalEl.addClass("hs-modal");
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    const bn = this.post.lang === "bn";
    new import_obsidian2.Setting(el).setName("Heading").addText((t) => t.setPlaceholder(bn ? "\u09AC\u09BE\u0981\u09B6\u09C7\u09B0 \u09AD\u09C7\u09B2\u09BE\u09AF\u09BC \u0995\u09AF\u09BC\u09C7\u0995 \u09AE\u09BF\u09A8\u09BF\u099F" : "A few minutes on a raft").setValue(this.title).onChange((v) => this.title = v));
    const photo = new import_obsidian2.Setting(el).setName("Photo");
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
      new import_obsidian2.Setting(el).setName("File name").setDesc("English, with dashes").addText((t) => t.setPlaceholder("bamboo-raft").setValue(this.photo.name).onChange((v) => this.photo.name = v));
    }
    if (this.photo) new import_obsidian2.Setting(el).setName("Alt text").addTextArea((t) => t.setValue(this.alt).onChange((v) => this.alt = v));
    new import_obsidian2.Setting(el).setName("Date").setDesc(this.photo?.taken ? "From the photo" : "").addText((t) => t.setValue(this.date).onChange((v) => this.date = v));
    new import_obsidian2.Setting(el).setName("Time").addText((t) => t.setValue(this.time).onChange((v) => this.time = v));
    new import_obsidian2.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => this.place = v));
    if (this.photo) {
      new import_obsidian2.Setting(el).setName("Look").addDropdown((d) => {
        for (const [id, name] of MOMENT_LOOKS) d.addOption(id, name);
        d.setValue(this.look).onChange((v) => {
          this.look = v;
          this.draw();
        });
      });
      const src = this.plugin.shot(`moment-${this.look || "polaroid"}`);
      if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
    }
    new import_obsidian2.Setting(el).addButton((b) => b.setButtonText("Add to the post").setCta().onClick(() => this.finish()));
  }
  async finish() {
    if (!this.title.trim()) return new import_obsidian2.Notice("Give the moment a heading.");
    if (this.photo && !this.alt.trim()) return new import_obsidian2.Notice("Write the alt text for the photo.");
    this.close();
    if (this.photo?.data) await this.plugin.save(this.post, [this.photo]);
    const photo = this.photo ? attr("photo", this.photo.name) + attr("alt", this.alt) + attr("look", this.look) : "";
    insert(this.editor, `<?! moment ${q(this.title.trim())}${attr("date", this.date)}${attr("time", this.time)}${attr("place", this.place)}${photo} /?>

|`);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var NewPostModal = class extends import_obsidian2.Modal {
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
      this.topics = (0, import_obsidian2.parseYaml)(yml) ?? {};
    } catch {
      this.topics = {};
    }
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    new import_obsidian2.Setting(el).setName("Language").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(this.lang).onChange((v) => {
      this.lang = v;
      this.draw();
    }));
    new import_obsidian2.Setting(el).setName("Section").addDropdown((d) => d.addOptions({ life: "Life", tech: "Tech" }).setValue(this.section).onChange((v) => {
      this.section = v;
      this.topic = "";
      this.draw();
    }));
    let slugInput;
    new import_obsidian2.Setting(el).setName("Title").addText((t) => t.setValue(this.title).onChange((v) => {
      this.title = v;
      if (!this.slugTouched) {
        this.slug = slugify(v);
        slugInput?.setValue(this.slug);
      }
    }));
    new import_obsidian2.Setting(el).setName("Address").setDesc("English, with dashes: it becomes the link and the photo folder, e.g. thanchi-november-2026").addText((t) => {
      slugInput = t;
      t.setValue(this.slug).onChange((v) => {
        this.slug = v;
        this.slugTouched = true;
      });
    });
    new import_obsidian2.Setting(el).setName("Description").setDesc("One or two lines: shown in lists and on Google.").addTextArea((t) => t.setValue(this.description).onChange((v) => this.description = v));
    const topics = this.topics[this.section] ?? [];
    if (topics.length) new import_obsidian2.Setting(el).setName("Topic").addDropdown((d) => {
      d.addOption("", "\u2014");
      for (const t of topics) d.addOption(t.key, this.lang === "bn" && t.nameBn ? t.nameBn : t.name);
      d.setValue(this.topic).onChange((v) => this.topic = v);
    });
    new import_obsidian2.Setting(el).setName("Tags").setDesc("Comma separated, in English").addText((t) => t.setValue(this.tags).onChange((v) => this.tags = v));
    new import_obsidian2.Setting(el).addButton((b) => b.setButtonText("Create").setCta().onClick(() => this.create()));
  }
  async create() {
    const slug = slugify(this.slug);
    if (!this.title.trim()) return new import_obsidian2.Notice("Give it a title.");
    if (!slug) return new import_obsidian2.Notice("Give it an address in English letters.");
    const dir = this.plugin.path(`input/${this.lang === "bn" ? "bn/" : ""}${this.section}`);
    const path = `${dir}/${slug}.md`;
    if (await this.app.vault.adapter.exists(path)) return new import_obsidian2.Notice(`${path} already exists.`);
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
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView)?.editor;
    editor?.setCursor(editor.lastLine(), 0);
    new import_obsidian2.Notice("Created as a draft. Photos go into photos/" + slug + "/");
  }
  onClose() {
    this.contentEl.empty();
  }
};
var SiteSettings = class extends import_obsidian2.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    new import_obsidian2.Setting(el).setName("Site folder").setDesc("Where the site's repo is in this vault. Empty when the vault is the repo itself.").addText((t) => t.setPlaceholder("portfolio").setValue(s.siteRoot).onChange((v) => {
      s.siteRoot = v.trim().replace(/^\/+|\/+$/g, "");
      save();
    }));
    new import_obsidian2.Setting(el).setName("New posts in").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(s.defaultLang).onChange((v) => {
      s.defaultLang = v;
      save();
    }));
    new import_obsidian2.Setting(el).setName("Longest side of a photo").setDesc("Photos are shrunk to this before they're saved. The site makes its own sizes from it; 2400 is plenty.").addText((t) => t.setValue(String(s.maxSize)).onChange((v) => {
      const n = parseInt(v);
      if (n >= 800) {
        s.maxSize = n;
        save();
      }
    }));
    new import_obsidian2.Setting(el).setName("JPEG quality").setDesc("0.5 to 1. 0.85 looks the same and is a third of the size.").addSlider((sl) => sl.setLimits(0.5, 1, 0.05).setValue(s.quality).setDynamicTooltip().onChange((v) => {
      s.quality = v;
      save();
    }));
  }
};
