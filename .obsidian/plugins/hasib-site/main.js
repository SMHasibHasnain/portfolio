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
var import_obsidian14 = require("obsidian");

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
  ["", "Default: the looks take turns"],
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
var opt = (name, example, hint, at) => ({ name, example, hint, at });
var pos = (name, example, hint) => ({ name, example, hint, positional: true });
var rating = () => opt("rating", "4.5/5", "stars out of five: 4/5, 4.5 or 8/10");
var link = (example = "https://example.com") => opt("link", example, "where the title links to");
var cover = (name, example) => opt(name, example, "an image; without one a cover is drawn from the title");
var BLOCK_HELP = {
  // ---- objects from the case studies
  browser: {
    about: "a browser window",
    options: [
      opt("url", "chatrabash.vercel.app", "the address in the bar", 0),
      opt("image", "/assets/app.png", "a screenshot instead of the text inside"),
      opt("alt", "The booking page", "what the screenshot shows, for screen readers")
    ],
    inside: "Facts (Role: Backend) become a list; anything else is Markdown.",
    example: "Role: Backend\nTeam: 3"
  },
  terminal: {
    about: "a terminal, commands and output",
    options: [
      opt("title", "servicehub", "the name in the title bar", 0),
      opt("cursor", "false", "false hides the blinking cursor at the end")
    ],
    inside: "$ lines are commands, # lines are comments, the rest is output.",
    example: "$ dotnet test\nPassed! - Failed: 0, Passed: 56"
  },
  spec: {
    about: "a blueprint spec sheet",
    options: [
      opt("name", "servicehub-bd", "the thing being specified", 0),
      opt("title", "SPEC", "the heading (SPEC if left out)"),
      opt("stamp", "56 of 56 tests pass", "a stamp across the corner")
    ],
    inside: "Facts, one per line: Runtime: .NET 10",
    example: "Runtime: .NET 10\nDatabase: PostgreSQL"
  },
  folder: {
    about: "a manila client file",
    options: [
      opt("tab", "Chatrabash", "the label on the folder tab", 0),
      opt("quote", "Booking a slot takes ten seconds now.", "a testimonial taped to the file"),
      opt("by", "The hostel manager", "who said the quote")
    ],
    inside: "Facts, one per line: Client: \u2026",
    example: "Client: A student hostel\nWork: Booking system"
  },
  poster: {
    about: "a film poster with credits",
    options: [
      opt("title", "The Last Booking", "the big title", 0),
      opt("kicker", "A final-year project", "the small line above the title"),
      opt("quote", "It just works.", "a review quote under the credits"),
      opt("by", "The examiner", "who said the quote")
    ],
    inside: "Facts become the credits: Directed by: \u2026",
    example: "Directed by: S M Hasib Hasnain\nStarring: ASP.NET Core"
  },
  lab: {
    about: "graph paper with handwritten labels",
    options: [],
    inside: "Facts only, one per line: Tried: \u2026",
    example: "Tried: Redis for the slot lock\nFound: A unique index was enough"
  },
  paperpage: {
    about: "the first page of a paper",
    options: [
      opt("venue", "DIU Research Day 2026", "where it was (or will be) presented"),
      opt("status", "accepted", "in-progress, under-review, accepted, published or preprint"),
      opt("authors", "S M Hasib Hasnain; A Rahman", "the authors, separated by ;")
    ],
    inside: "The abstract, in Markdown.",
    example: "We built a booking system that cannot double-book a slot\u2026"
  },
  // ---- backend and code
  endpoint: {
    about: "one API endpoint",
    options: [
      pos("method", "POST", "the HTTP method: GET, POST, PUT, DELETE\u2026"),
      pos("path", "/api/bookings", "the route"),
      pos("status", "201", "the status it answers with"),
      opt("auth", "Customer", "who may call it"),
      opt("lang", "json", "the language of the request/response (json if left out)")
    ],
    inside: "One line on what it does, then @ request and @ response sections.",
    example: 'Books one slot for the signed-in customer.\n@ request\n{ "slotId": 42 }\n@ response\n{ "id": 1077 }'
  },
  http: {
    about: "a raw request and response, side by side",
    options: [],
    inside: "@ request and @ response sections, written as they go over the wire.",
    example: "@ request\nPOST /api/bookings HTTP/1.1\nContent-Type: application/json\n\n@ response\nHTTP/1.1 201 Created"
  },
  tests: {
    about: "a test run with a pass/fail bar",
    options: [
      opt("title", "ServiceHub.Tests", "the test project's name", 0),
      opt("time", "4.2 s", "how long the run took"),
      opt("passed", "56", "a count, when there are no + lines inside"),
      opt("failed", "0", "a count, when there are no - lines inside"),
      opt("skipped", "1", "a count, when there are no ~ lines inside")
    ],
    inside: "One test per line: + passed, - failed, ~ skipped.",
    example: "+ Booking_a_free_slot_returns_201\n- Refund_after_cancel_is_issued"
  },
  tree: {
    about: "a folder tree",
    options: [opt("title", "ServiceHub", "the heading above the tree", 0)],
    inside: "Indentation (two spaces a level) makes the tree. A # after a name is a comment; a * before one highlights it.",
    example: "src/\n  Api/\n    Program.cs  # starts here\n  * Domain/     # the rules live here"
  },
  dbtable: {
    about: "one database table",
    options: [
      pos("name", "Bookings", "the table's name"),
      opt("note", "one row per slot", "a note beside the name")
    ],
    inside: "One column per line: name type, then any of pk, fk Target, null, unique, and a # note.",
    example: "Id int pk\nSlotId int fk Slots unique\nStatus text # Pending, Confirmed"
  },
  diff: {
    about: "before and after, side by side",
    options: [
      opt("lang", "csharp", "the language, for highlighting the side-by-side form", 0),
      opt("title", "Program.cs", "a heading above the diff")
    ],
    inside: "@ before and @ after sections, or a unified diff with + and - lines.",
    example: "@ before\nvar slot = slots.First();\n@ after\nvar slot = slots.FirstOrDefault();"
  },
  bench: {
    about: "bars scaled to the largest number",
    options: [
      opt("title", "Booking a slot", "the heading", 0),
      opt("unit", "ms", "the unit after every value"),
      opt("better", "lower", "lower or higher: the best bar turns green")
    ],
    inside: "One bar per line: Label | value | note",
    example: "With the index | 12 | warm\nWithout | 340 | a full scan"
  },
  error: {
    about: "the exact error, then what it meant",
    options: [opt("title", "SqlException: timeout", "the heading (an unhandled exception if left out)", 0)],
    inside: "The exact error first, then @ sections such as @ what it meant and @ the fix.",
    example: "System.TimeoutException: The operation timed out.\n@ the fix\nThe query had no index on SlotId."
  },
  commit: {
    about: "a commit",
    options: [
      opt("hash", "a1b2c3d", "the commit hash (the first seven show)", 0),
      opt("branch", "main", "the branch it landed on"),
      opt("date", "14 Dec 2026", "when it was made"),
      opt("add", "120", "lines added"),
      opt("del", "34", "lines removed"),
      opt("url", "https://github.com/SMHasibHasnain/servicehub-bd/commit/a1b2c3d", "where the commit lives")
    ],
    inside: "The subject on the first line, the body under it.",
    example: "Stop two customers booking the same slot\n\nA unique index does what the lock could not."
  },
  adr: {
    about: "a decision record",
    options: [
      opt("id", "ADR-001", "the record's number"),
      opt("title", "PostgreSQL for bookings", "the decision, in a line", 0),
      opt("status", "accepted", "accepted, proposed, superseded or rejected"),
      opt("date", "14 Dec 2026", "when it was decided")
    ],
    inside: "@ context, @ decision and @ consequences sections (any heads work).",
    example: "@ context\nTwo customers booked the same slot.\n@ decision\nA unique index on SlotId.\n@ consequences\nThe second booking fails fast, with a clear error."
  },
  // ---- research and AI
  model: {
    about: "a model card",
    options: [
      opt("name", "bangla-bert-base", "the model's name", 0),
      opt("link", "https://huggingface.co/example/bangla-bert-base", "where the model lives"),
      opt("kind", "Fine-tune", "the small label above the name")
    ],
    inside: "Facts: Base, Params, Data, Metric, License\u2026",
    example: "Base: bert-base-multilingual\nParams: 110M\nMetric: F1 0.87"
  },
  results: {
    about: "a results table, best number per column in bold",
    options: [
      opt("better", "higher", "higher or lower, or one per column: higher; lower"),
      opt("baseline", "mBERT", "the row others show \u25B2/\u25BC against"),
      opt("caption", "Test set, 3 runs", "the caption above the table", 0)
    ],
    inside: "A pipe table, first column the model names.",
    example: "| Model | F1 | Acc |\n| mBERT | 0.81 | 0.84 |\n| Ours | 0.87 | 0.88 |"
  },
  confusion: {
    about: "a confusion matrix",
    options: [
      opt("labels", "positive; neutral; negative", "the class names, separated by ;"),
      opt("caption", "Rows are true, columns predicted", "the caption above the matrix")
    ],
    inside: "One row of numbers per line: rows are the true class, columns the predicted.",
    example: "50 3 1\n4 41 6\n0 5 47"
  },
  sparkline: {
    about: "a small line chart, inline in a sentence",
    options: [
      opt("values", "2.1, 1.4, 0.9, 0.7", "the numbers, separated by commas", 0),
      opt("label", "loss", "a label beside (or above) the line"),
      opt("size", "large", "large for a full-width chart; leave out for inline")
    ],
    example: null
  },
  chat: {
    about: "a conversation with a model",
    options: [opt("model", "Claude", "the model's name, at the top", 0)],
    inside: "@ me (or @ you, @ user) sits on the right; any other name on the left.",
    example: "@ me\nWhy did the booking fail?\n@ Claude\nThe slot was already taken."
  },
  prompt: {
    about: "a prompt on an index card, with a copy button",
    options: [opt("title", "Summarise a post", "what the prompt is for", 0)],
    inside: "@ system and @ user sections, each with its own copy button.",
    example: "@ system\nYou summarise Bangla posts in two lines.\n@ user\nSummarise this post: \u2026"
  },
  hypothesis: {
    about: "a notebook entry with a verdict stamp",
    options: [
      opt("verdict", "right", "right, wrong or mixed", 0),
      opt("date", "14 Dec 2026", "when you tried it")
    ],
    inside: "Any @ sections: @ I thought, @ I tried, @ what happened\u2026",
    example: "@ I thought\nAn index would fix the timeout.\n@ what happened\nIt did: 340 ms became 12 ms."
  },
  // ---- writing and stories
  tldr: {
    about: "the point first",
    options: [opt("title", "In short", "the heading (in short if left out)", 0)],
    inside: "Markdown, usually a short list.",
    example: "- A unique index stops double bookings\n- The lock was never needed"
  },
  timeline: {
    about: "when things happened",
    options: [],
    inside: "@ when | what, with optional Markdown under each.",
    example: "@ Mar 2026 | First prototype\n@ Dec 2026 | The defence"
  },
  steps: {
    about: "numbered steps",
    options: [],
    inside: "@ Title for each step, or @ [x] Title for one that's done. Markdown under a step belongs to it.",
    example: "@ [x] Draw the schema\n@ Write the migration\n@ Ship it"
  },
  proscons: {
    about: "pros and cons, side by side",
    options: [],
    inside: "@ pros and @ cons sections. Any two (or three) heads work.",
    example: "@ pros\n- Fast to write\n@ cons\n- Hard to test"
  },
  stats: {
    about: "big numbers",
    options: [],
    inside: "One number per line: value | label | note",
    example: "56 | tests passing | all green\n12 ms | booking a slot | with the index"
  },
  receipt: {
    about: "a till receipt",
    options: [
      opt("title", "Star Kabab", "the shop's name", 0),
      opt("date", "14 Dec 2026", "the date on the receipt"),
      opt("footer", "Thank you, come again", "the line at the bottom")
    ],
    inside: "Item: amount per line; a Total: line is set apart.",
    example: "Tea: 20\nParatha: 30\nTotal: 50"
  },
  phone: {
    about: "a phone around a mobile screenshot",
    options: [
      opt("image", "/assets/app.png", "the screenshot (required)", 0),
      opt("alt", "The booking screen", "what the screenshot shows, for screen readers (required)"),
      opt("caption", "Booking a slot, on the phone", "a caption under the phone")
    ],
    example: null
  },
  glossary: {
    about: "words explained, English in Bangla",
    options: [opt("title", "Words in this post", "the heading", 0)],
    inside: "Term: meaning, one per line.",
    example: "Idempotent: \u098F\u0995\u0987 \u0995\u09BE\u099C \u09AC\u09BE\u09B0\u09AC\u09BE\u09B0 \u0995\u09B0\u09B2\u09C7\u0993 \u09AB\u09B2 \u098F\u0995\u0987 \u09A5\u09BE\u0995\u09C7"
  },
  flashcard: {
    about: "a question that opens to its answer",
    options: [opt("q", "What stops two bookings for one slot?", "the question", 0)],
    inside: "The answer, shown when the card is tapped.",
    example: "A unique index on SlotId."
  },
  ticket: {
    about: "a bug or a postmortem",
    options: [
      opt("id", "BUG-12", "the ticket number (BUG if left out)"),
      opt("title", "Grey text fails contrast", "what went wrong, in a line", 0),
      opt("severity", "low", "low, medium, high or critical"),
      opt("status", "fixed", "fixed, open, wontfix\u2026 shown as a pill")
    ],
    inside: "@ symptom, @ cause, @ fix and @ lesson sections.",
    example: "@ symptom\nThe grey text was hard to read.\n@ cause\nContrast was 2.9:1.\n@ fix\nDarkened it to pass 4.5:1.\n@ lesson\nCheck contrast before shipping."
  },
  messages: {
    about: "a chat app thread",
    options: [opt("title", "Rahim", "the person or group; its first letter is the avatar", 0)],
    inside: "@ me 10:42 sits on the right, @ Anyone 10:40 on the left. Leave out real names and numbers without permission.",
    example: "@ me 10:42\nSlot-ta book hoyeche?\n@ Rahim 10:43\nHya, hoyeche."
  },
  keys: {
    about: "keyboard keys, inline",
    options: [pos("combo", "Ctrl+Shift+P", "the keys, joined with +")],
    example: null
  },
  quote: {
    about: "a big pull quote",
    options: [
      opt("by", "Edsger Dijkstra", "who said it", 0),
      opt("source", "EWD 340", "where they said it"),
      opt("link", "https://example.com/quote", "a link to the source")
    ],
    inside: "The quote itself, in Markdown.",
    example: "Simplicity is prerequisite for reliability."
  },
  divider: {
    about: "a line between parts of a post",
    options: [
      pos("look", "wave", "stars (the default), wave, pen, stitch, scissors, holes, torn, ledger, fleuron, trail, label or fade"),
      pos("text", "\u09AA\u09B0\u09C7\u09B0 \u09A6\u09BF\u09A8", "the handwritten words, for the label look")
    ],
    example: null
  },
  // ---- media cards
  movie: {
    about: "a film, series, anime, documentary or short",
    options: [
      opt("title", "The Shawshank Redemption", "the title", 0),
      opt("year", "1994", "the year"),
      opt("kind", "film", "film, series, anime, documentary or short"),
      opt("director", "Frank Darabont", "the director"),
      opt("cast", "Tim Robbins, Morgan Freeman", "who is in it"),
      opt("runtime", "142 min", "how long it runs"),
      opt("seasons", "3", "how many seasons, for a series"),
      opt("genre", "Drama", "the genre"),
      cover("poster", "/assets/poster.jpg"),
      rating(),
      opt("watched", "Mar 2026", "when you watched it"),
      link("https://www.imdb.com/title/tt0111161/")
    ],
    inside: "Your note on it, in Markdown.",
    example: "Hope, done quietly."
  },
  book: {
    about: "a book on your shelf",
    options: [
      opt("title", "The Pragmatic Programmer", "the title", 0),
      opt("author", "David Thomas, Andrew Hunt", "the author"),
      opt("year", "2019", "the year"),
      opt("pages", "352", "how many pages"),
      cover("cover", "/assets/cover.jpg"),
      opt("status", "reading", "reading, read, want or dropped"),
      opt("progress", "45", "how far through, 0\u2013100"),
      rating(),
      link("https://example.com/book")
    ],
    inside: "Your note on it, in Markdown.",
    example: "Tracer bullets changed how I start projects."
  },
  album: {
    about: "a record on repeat",
    options: [
      opt("title", "Kind of Blue", "the album", 0),
      opt("artist", "Miles Davis", "the artist"),
      opt("year", "1959", "the year"),
      opt("genre", "Jazz", "the genre"),
      cover("cover", "/assets/cover.jpg"),
      opt("track", "So What", "the track on repeat"),
      link("https://example.com/album")
    ],
    inside: "Your note on it, in Markdown.",
    example: "For late-night debugging."
  },
  podcast: {
    about: "an episode",
    options: [
      opt("show", "Syntax", "the show", 0),
      opt("episode", "How databases lock", "the episode"),
      opt("host", "Wes Bos, Scott Tolinski", "the hosts"),
      opt("length", "42 min", "how long it is"),
      opt("date", "Mar 2026", "when it came out"),
      cover("cover", "/assets/cover.jpg"),
      link("https://example.com/episode")
    ],
    inside: "Your note on it, in Markdown.",
    example: "The locking part finally made sense."
  },
  place: {
    about: "a postcard from a place",
    options: [
      opt("name", "Thanchi", "the place", 0),
      opt("where", "Bandarban", "where it is"),
      opt("date", "Nov 2026", "when you were there"),
      cover("photo", "/assets/thanchi.jpg"),
      opt("alt", "The river at Thanchi", "what the photo shows, for screen readers"),
      opt("map", "https://maps.example.com/thanchi", "a link to it on a map")
    ],
    inside: "The message on the back of the postcard, in Markdown.",
    example: "The river does all the talking here."
  },
  certificate: {
    about: "a course or award",
    options: [
      opt("title", "ASP.NET Core Fundamentals", "what it is for", 0),
      opt("issuer", "Daffodil International University", "who gave it"),
      opt("date", "Dec 2026", "when it was given"),
      opt("id", "CERT-2026-001", "the certificate number, beside the verify link"),
      link("https://example.com/verify"),
      opt("kind", "Certificate of completion", "the small line above the title"),
      opt("to", "S M Hasib Hasnain", "who it was given to (you, if left out)")
    ],
    inside: "A note on it, in Markdown.",
    example: "The final project was the booking system."
  },
  event: {
    about: "a hackathon, talk or meetup, as a ticket stub",
    options: [
      opt("name", "DIU Hackathon", "the event", 0),
      opt("date", "12 Mar 2026", "when it was"),
      opt("place", "DIU", "where it was"),
      opt("role", "Backend", "what you did there"),
      opt("result", "4th of 120", "how it went"),
      opt("kind", "Hackathon", "the label on the ticket"),
      link("https://example.com/event")
    ],
    inside: "A note on it, in Markdown.",
    example: "Built the booking API in six hours."
  },
  app: {
    about: "an app you use",
    options: [
      opt("name", "Obsidian", "the app", 0),
      opt("platform", "Android", "where it runs"),
      opt("category", "Productivity", "what kind of app it is"),
      cover("icon", "/assets/app-icon.png"),
      link("https://obsidian.md"),
      opt("price", "Free", "the button's text (Get if left out)")
    ],
    inside: "Your note on it, in Markdown.",
    example: "Where these posts are written."
  },
  game: {
    about: "a game, as a cartridge",
    options: [
      opt("title", "Hades", "the game", 0),
      opt("year", "2020", "the year"),
      opt("studio", "Supergiant Games", "who made it"),
      opt("platform", "PC", "where you played it"),
      opt("hours", "12", "hours played"),
      rating(),
      cover("cover", "/assets/cover.jpg"),
      link("https://example.com/game")
    ],
    inside: "Your note on it, in Markdown.",
    example: "One more run, every time."
  },
  // ---- social posts and comments
  social: {
    about: "one social post, drawn statically (nothing loads)",
    options: [
      opt("platform", "x", "x, threads, bluesky, mastodon, facebook, linkedin, reddit or instagram", 0),
      opt("name", "S M Hasib Hasnain", "who posted it"),
      opt("handle", "@hasibhasnain", "their handle"),
      opt("date", "4 Mar 2026", "when it was posted"),
      opt("likes", "120", "the like count (9800 shows as 9.8K)"),
      opt("reposts", "14", "the repost/share count"),
      opt("replies", "8", "the reply count"),
      opt("views", "9800", "the view count (x, threads, bluesky, mastodon)"),
      opt("comments", "23", "the comment count (facebook, linkedin, reddit, instagram)"),
      opt("shares", "5", "the share count (facebook, linkedin)"),
      opt("role", "Software Engineer", "the headline (linkedin)"),
      opt("sub", "programming", "the subreddit, without r/ (reddit)"),
      opt("title", "I built a booking system that cannot double-book", "the post title (reddit)"),
      opt("score", "342", "the vote score (reddit)"),
      opt("avatar", "/assets/avatar.jpg", "their picture; without one, a letter"),
      opt("verified", "true", "true shows the verified tick"),
      opt("image", "/assets/post.jpg", "a picture in the post (instagram: the square photo)"),
      opt("alt", "The booking page", "what the picture shows, for screen readers"),
      opt("link", "https://example.com/post", "a link to the original post")
    ],
    inside: "The post, in Markdown. Quote public posts, or ones you have permission for.",
    example: "Shipped the booking system today."
  },
  comments: {
    about: "a comment thread, drawn statically",
    options: [
      opt("platform", "youtube", "youtube, reddit, github, hackernews, facebook, stackoverflow, devto, discord or blog", 0),
      opt("title", "3 comments", "the heading")
    ],
    inside: "Each comment: @ name | when | score | flags (author, pinned, accepted). A > before the name is a reply, >> a reply to a reply.",
    example: "@ A Reader | 2 days ago | 34 | pinned\nThe comment, in Markdown.\n@ > S M Hasib Hasnain | 1 day ago | 5 | author\nA reply."
  },
  // ---- embeds (nothing loads until the reader presses play)
  yt: {
    about: "a YouTube video, loaded on play",
    options: [
      pos("id or link", "aircAruvnKk", "the video id, or any YouTube link"),
      opt("title", "How indexes work", "the title on the poster"),
      opt("start", "42", "start at this many seconds"),
      opt("caption", "The part about B-trees is the good bit", "a caption under it"),
      opt("ratio", "16 / 9", "the shape: 16 / 9, 4 / 3, 1 / 1\u2026")
    ],
    example: null
  },
  spotify: {
    about: "a Spotify track, album, playlist, episode or show, loaded on play",
    options: [
      pos("link", "https://open.spotify.com/track/...", "the Spotify link"),
      opt("title", "So What", "the title on the poster"),
      opt("artist", "Miles Davis", "the artist")
    ],
    example: null
  },
  map: {
    about: "a place on a map, loaded on tap",
    options: [
      opt("q", "Nilgiri, Bandarban", "a search, opened in Google Maps"),
      opt("lat", "21.92", "latitude: with lon, opened in OpenStreetMap instead"),
      opt("lon", "92.33", "longitude, with lat"),
      opt("zoom", "13", "how close in, with lat/lon"),
      opt("title", "Nilgiri", "the title on the poster"),
      opt("caption", "Where the clouds sit below you", "a caption under it")
    ],
    example: null
  },
  pen: {
    about: "a CodePen, loaded on play",
    options: [
      opt("user", "hasibhasnain", "the CodePen user"),
      opt("id", "abcdef", "the pen's id"),
      opt("tab", "result", "result, html, css or js"),
      opt("title", "A booking button", "the title on the poster")
    ],
    example: null
  },
  figma: {
    about: "a Figma file, loaded on play",
    options: [
      pos("link", "https://www.figma.com/file/...", "the Figma link"),
      opt("title", "Booking flow", "the title on the poster")
    ],
    example: null
  },
  frame: {
    about: "any other page in a frame, loaded on play (a live demo, say)",
    options: [
      opt("src", "https://example.com/demo", "the page's address", 0),
      opt("title", "Live demo", "the title on the poster"),
      opt("ratio", "4 / 3", "the shape: 16 / 9, 4 / 3, 1 / 1\u2026")
    ],
    example: null
  },
  video: {
    about: "a video from this site, loaded straight away",
    options: [
      pos("src", "/assets/demo.mp4", "the video file"),
      opt("poster", "/assets/demo.jpg", "the picture shown before it plays"),
      opt("caption", "Booking a slot, end to end", "a caption under it"),
      opt("loop", "true", "true: silent, looping, no controls (for short screen recordings)")
    ],
    example: null
  },
  audio: {
    about: "an audio note, drawn as a cassette",
    options: [
      pos("src", "/assets/note.mp3", "the audio file"),
      opt("title", "A note from Thanchi", "the title on the cassette"),
      opt("by", "S M Hasib Hasnain", "who recorded it")
    ],
    example: null
  },
  pdf: {
    about: "a PDF viewer with a download button",
    options: [
      pos("src", "/assets/cv.pdf", "the PDF file"),
      opt("title", "My CV", "the title in the bar"),
      opt("pages", "2", "how many pages")
    ],
    example: null
  },
  repo: {
    about: "a GitHub repository, written in by hand",
    options: [
      pos("repo", "SMHasibHasnain/servicehub-bd", "owner/name"),
      opt("lang", "C#", "the main language"),
      opt("stars", "12", "the star count"),
      opt("forks", "2", "the fork count"),
      opt("topics", "aspnetcore; postgresql", "the topics, separated by ;"),
      opt("updated", "Mar 2026", "when it last changed"),
      opt("visibility", "Public", "Public or Private")
    ],
    inside: "The description, in Markdown.",
    example: "A booking system that cannot double-book a slot."
  },
  linkcard: {
    about: "a link preview card",
    options: [
      pos("url", "https://example.com/post", "where the card links to"),
      opt("title", "How indexes work", "the card's title"),
      opt("site", "Example", "the site's name"),
      opt("image", "/assets/card.jpg", "a picture for the card")
    ],
    inside: "The description, in Markdown.",
    example: "B-trees, explained with a phone book."
  }
};
var BLOCK_GROUPS = [
  { title: "Writing", ids: ["tldr", "timeline", "steps", "proscons", "stats", "receipt", "phone", "glossary", "flashcard", "ticket", "messages", "keys", "quote", "divider"] },
  { title: "Code & backend", ids: ["endpoint", "http", "tests", "tree", "dbtable", "diff", "bench", "error", "commit", "adr"] },
  { title: "Research & AI", ids: ["model", "results", "confusion", "sparkline", "chat", "prompt", "hypothesis"] },
  { title: "Objects", ids: ["browser", "terminal", "spec", "folder", "poster", "lab", "paperpage"] },
  { title: "Media cards", ids: ["movie", "book", "album", "podcast", "place", "certificate", "event", "app", "game"] },
  { title: "Social", ids: ["social", "comments"] },
  { title: "Embeds", ids: ["yt", "spotify", "map", "pen", "figma", "frame", "video", "audio", "pdf", "repo", "linkcard"] }
];
function bareValue(v) {
  const clean = v.replace(/"/g, "\u201D").replace(/\s*\n\s*/g, " ");
  return /^[\w.+\-/:#@%]+$/.test(clean) ? clean : `"${clean}"`;
}
function writeShortcode(name, args, content) {
  const parts2 = args.filter((a) => a.key || a.value.trim()).map((a) => a.key ? `${a.key}="${a.value.replace(/"/g, "\u201D").replace(/\s*\n\s*/g, " ")}"` : bareValue(a.value));
  const open = `<?! ${name}${parts2.length ? " " + parts2.join(" ") : ""}`;
  return content === null ? `${open} /?>` : `${open} ?>
${content.replace(/\s+$/, "")}
<?!/ ${name} ?>`;
}
function exampleShortcode(name, help) {
  const args = help.options.map((o) => ({ key: o.positional ? "" : o.name, value: o.example }));
  return writeShortcode(name, args, help.example === void 0 ? "\u2026" : help.example);
}
function blockText(id) {
  const template2 = BLOCKS.find((b) => b.id === id);
  if (template2) return template2.text;
  const help = BLOCK_HELP[id];
  if (!help) return `<?! ${id} ${CURSOR}?>

<?!/ ${id} ?>`;
  const text2 = exampleShortcode(id, help);
  if (help.example) {
    const at2 = text2.indexOf("?>\n");
    if (at2 >= 0) return text2.slice(0, at2 + 3) + CURSOR + text2.slice(at2 + 3);
  }
  const first = help.options[0]?.example;
  const at = first ? text2.indexOf(first) : -1;
  return at >= 0 ? text2.slice(0, at) + CURSOR + text2.slice(at) : text2;
}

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
function edit(regex, opt2 = "") {
  let source = typeof regex === "string" ? regex : regex.source;
  const obj = {
    replace: (name, val) => {
      let valSource = typeof val === "string" ? val : val.source;
      valSource = valSource.replace(other.caret, "$1");
      source = source.replace(name, valSource);
      return obj;
    },
    getRegex: () => {
      return new RegExp(source, opt2);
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
var blockText2 = /^[^\n]+/;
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
  text: blockText2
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
var link2 = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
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
  link: link2,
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
function splitCells(tableRow, count2) {
  const row = tableRow.replace(other.findPipe, (match, offset, str2) => {
    let escaped = false;
    let curr = offset;
    while (--curr >= 0 && str2[curr] === "\\") escaped = !escaped;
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
  if (count2) {
    if (cells.length > count2) {
      cells.splice(count2);
    } else {
      while (cells.length < count2) cells.push("");
    }
  }
  for (; i < cells.length; i++) {
    cells[i] = cells[i].trim().replace(other.slashPipe, "|");
  }
  return cells;
}
function rtrim(str2, c, invert) {
  const l = str2.length;
  if (l === 0) {
    return "";
  }
  let suffLen = 0;
  while (suffLen < l) {
    const currChar = str2.charAt(l - suffLen - 1);
    if (currChar === c && !invert) {
      suffLen++;
    } else if (currChar !== c && invert) {
      suffLen++;
    } else {
      break;
    }
  }
  return str2.slice(0, l - suffLen);
}
function findClosingBracket(str2, b) {
  if (str2.indexOf(b[1]) === -1) {
    return -1;
  }
  let level = 0;
  for (let i = 0; i < str2.length; i++) {
    if (str2[i] === "\\") {
      i++;
    } else if (str2[i] === b[0]) {
      level++;
    } else if (str2[i] === b[1]) {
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
function outputLink(cap, link22, raw, lexer2, rules) {
  const href = link22.href;
  const title = link22.title || null;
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
      let lines3 = rtrim(cap[0], "\n").split("\n");
      let raw = "";
      let text2 = "";
      const tokens = [];
      while (lines3.length > 0) {
        let inBlockquote = false;
        const currentLines = [];
        let i;
        for (i = 0; i < lines3.length; i++) {
          if (this.rules.other.blockquoteStart.test(lines3[i])) {
            currentLines.push(lines3[i]);
            inBlockquote = true;
          } else if (!inBlockquote) {
            currentLines.push(lines3[i]);
          } else {
            break;
          }
        }
        lines3 = lines3.slice(i);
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
        if (lines3.length === 0) {
          break;
        }
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "code") {
          break;
        } else if (lastToken?.type === "blockquote") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines3.join("\n");
          const newToken = this.blockquote(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.text.length) + newToken.text;
          break;
        } else if (lastToken?.type === "list") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines3.join("\n");
          const newToken = this.list(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.raw.length) + newToken.raw;
          lines3 = newText.substring(tokens.at(-1).raw.length).split("\n");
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
      const list22 = {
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
        if (!list22.loose) {
          if (endsWithBlankLine) {
            list22.loose = true;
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
        list22.items.push({
          type: "list_item",
          raw,
          task: !!istask,
          checked: ischecked,
          loose: false,
          text: itemContents,
          tokens: []
        });
        list22.raw += raw;
      }
      const lastItem = list22.items.at(-1);
      if (lastItem) {
        lastItem.raw = lastItem.raw.trimEnd();
        lastItem.text = lastItem.text.trimEnd();
      } else {
        return;
      }
      list22.raw = list22.raw.trimEnd();
      for (let i = 0; i < list22.items.length; i++) {
        this.lexer.state.top = false;
        list22.items[i].tokens = this.lexer.blockTokens(list22.items[i].text, []);
        if (!list22.loose) {
          const spacers = list22.items[i].tokens.filter((t) => t.type === "space");
          const hasMultipleLineBreaks = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
          list22.loose = hasMultipleLineBreaks;
        }
      }
      if (list22.loose) {
        for (let i = 0; i < list22.items.length; i++) {
          list22.items[i].loose = true;
        }
      }
      return list22;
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
        const link22 = this.rules.other.pedanticHrefTitle.exec(href);
        if (link22) {
          href = link22[1];
          title = link22[3];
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
      const link22 = links[linkString.toLowerCase()];
      if (!link22) {
        const text2 = cap[0].charAt(0);
        return {
          type: "text",
          raw: text2,
          text: text2
        };
      }
      return outputLink(cap, link22, cap[0], this.lexer, this.rules);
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
    const code2 = text2.replace(other.endingNewline, "") + "\n";
    if (!langString) {
      return "<pre><code>" + (escaped ? code2 : escape2(code2, true)) + "</code></pre>\n";
    }
    return '<pre><code class="language-' + escape2(langString) + '">' + (escaped ? code2 : escape2(code2, true)) + "</code></pre>\n";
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
  setOptions(opt2) {
    this.defaults = { ...this.defaults, ...opt2 };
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
      const opt2 = { ...this.defaults, ...origOpt };
      const throwError = this.onError(!!opt2.silent, !!opt2.async);
      if (this.defaults.async === true && origOpt.async === false) {
        return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      }
      if (typeof src === "undefined" || src === null) {
        return throwError(new Error("marked(): input parameter is undefined or null"));
      }
      if (typeof src !== "string") {
        return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
      }
      if (opt2.hooks) {
        opt2.hooks.options = opt2;
        opt2.hooks.block = blockType;
      }
      const lexer2 = opt2.hooks ? opt2.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
      const parser2 = opt2.hooks ? opt2.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
      if (opt2.async) {
        return Promise.resolve(opt2.hooks ? opt2.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt2)).then((tokens) => opt2.hooks ? opt2.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt2.walkTokens ? Promise.all(this.walkTokens(tokens, opt2.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt2)).then((html2) => opt2.hooks ? opt2.hooks.postprocess(html2) : html2).catch(throwError);
      }
      try {
        if (opt2.hooks) {
          src = opt2.hooks.preprocess(src);
        }
        let tokens = lexer2(src, opt2);
        if (opt2.hooks) {
          tokens = opt2.hooks.processAllTokens(tokens);
        }
        if (opt2.walkTokens) {
          this.walkTokens(tokens, opt2.walkTokens);
        }
        let html2 = parser2(tokens, opt2);
        if (opt2.hooks) {
          html2 = opt2.hooks.postprocess(html2);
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
function marked(src, opt2) {
  return markedInstance.parse(src, opt2);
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
function findAll(text2, nested = false) {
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
  if (nested) return out;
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
    const [file, alt = "", note2 = ""] = splitPipe(l, 3);
    return { file, alt, note: note2 };
  });
}
function splitPipe(s, max) {
  const parts2 = s.split("|");
  const head = parts2.slice(0, max - 1);
  const rest = parts2.slice(max - 1);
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

// src/blocks.ts
var esc = (s) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var num = (v) => String(Number(v.toFixed(2)));
var icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
var link3 = (href, inner, cls) => href ? `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ""}>${inner}</a>` : inner;
function dedent(s) {
  const lines3 = s.replace(/\r/g, "").split("\n");
  const indent = Math.min(...lines3.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length), 999);
  return lines3.map((l) => l.length >= indent ? l.slice(indent) : l.trimStart()).join("\n");
}
function trim(s) {
  const lines3 = s.replace(/\r/g, "").split("\n");
  while (lines3.length && !lines3[0].trim()) lines3.shift();
  while (lines3.length && !lines3[lines3.length - 1].trim()) lines3.pop();
  return dedent(lines3.join("\n"));
}
var prose = (md2) => md2 && md2.trim() ? marked.parse(dedent(md2), { async: false, gfm: true }).trim() : "";
function inline2(md2) {
  const html2 = prose(md2);
  return html2.startsWith("<p>") && html2.endsWith("</p>") && html2.indexOf("<p>", 1) < 0 ? html2.slice(3, -4) : html2;
}
var nonEmpty = (c) => c.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
var FACT = /^\s*([^:\n]{1,40}?)\s*:\s+(.*)$/;
var facts = (c) => nonEmpty(c).map((l) => {
  const m = FACT.exec(l);
  return m ? [m[1].trim(), m[2].trim()] : ["", l.trim()];
});
var looksLikeFacts = (c) => {
  const l = nonEmpty(c);
  return l.length > 0 && l.every((x) => FACT.test(x) && !x.trimStart().startsWith("- "));
};
var dl = (f, cls = "facts") => `<dl class="${cls}">` + f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${inline2(v)}</dd></div>`).join("") + "</dl>";
var code = (text2, lang = "plaintext") => `<pre class="blk-code"><code class="language-${esc(lang)}">${esc(trim(text2))}</code></pre>`;
var list2 = (a, key) => (get(a, key) ?? "").split(";").map((s) => s.trim()).filter(Boolean);
var tryNum = (s) => {
  const v = parseFloat(s.replace(/,/g, "").replace(/[%x×]+$/, "").trim());
  return isNaN(v) ? null : v;
};
var numArg = (a, key) => {
  const v = get(a, key);
  return v === void 0 ? null : tryNum(v);
};
var heads = (c) => sections(c).filter((s) => s.head !== null);
function hash(s) {
  let h = 23;
  for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0;
  return Math.abs(h);
}
var hue = (t) => hash(t) % 360;
function facade(kind2, title, ratio, poster, label, caption, via, x) {
  return `<div class="blk blk-embed embed--${kind2}" style="--ratio:${esc(ratio)}"><div class="embed-stage">${poster}<a class="embed-go" href="#"><span class="embed-play" aria-hidden="true">${icon("i-play")}</span><span class="embed-label">${esc(label)}</span></a></div><p class="embed-cap">${caption ? `<span>${inline2(caption)}</span>` : ""}<span class="embed-via">${esc(x.T("block.embed-loads-from").replace("{via}", via))} \xB7 <a href="#">${esc(x.T("block.open"))}</a></span></p></div>`;
}
function cover2(image, title, sub, cls, alt = "") {
  return !image ? `<div class="${cls} md-standin" style="--h:${hue(title)}" aria-hidden="true"><span class="md-standin-t">${esc(title)}</span>${sub ? `<span class="md-standin-s">${esc(sub)}</span>` : ""}</div>` : `<img class="${cls}" src="${esc(image)}" alt="${esc(alt || title)}" loading="lazy">`;
}
function stars(rating2, x) {
  if (!rating2) return "";
  const p = rating2.split("/");
  const v = tryNum(p[0]);
  if (v === null) return "";
  const o = p.length > 1 ? tryNum(p[1]) : null;
  const five = Math.round(v / (o && o > 0 ? o : 5) * 5 * 2) / 2;
  let s = `<span class="md-stars" role="img" aria-label="${esc(rating2)} ${x.T("block.stars")}">`;
  for (let i = 1; i <= 5; i++) s += five >= i ? `<i class="on">\u2605</i>` : five >= i - 0.5 ? `<i class="half">\u2605</i>` : "<i>\u2605</i>";
  return s + "</span>";
}
var meta = (...bits) => bits.filter((b) => b && b.trim()).map((b) => `<span>${esc(b)}</span>`).join(`<span class="md-dot" aria-hidden="true">\xB7</span>`);
var note = (c) => c.trim() ? `<div class="md-note blk-prose">${prose(c)}</div>` : "";
var PLATFORMS = {
  x: ["x", "X", "b-x", "micro"],
  twitter: ["x", "X", "b-x", "micro"],
  threads: ["threads", "Threads", "b-threads", "micro"],
  bluesky: ["bluesky", "Bluesky", "b-bluesky", "micro"],
  mastodon: ["mastodon", "Mastodon", "b-mastodon", "micro"],
  facebook: ["facebook", "Facebook", "b-facebook", "feed"],
  linkedin: ["linkedin", "LinkedIn", "b-linkedin", "feed"],
  reddit: ["reddit", "Reddit", "b-reddit", "reddit"],
  instagram: ["instagram", "Instagram", "b-instagram", "photo"],
  youtube: ["youtube", "YouTube", "b-youtube", "thread"],
  github: ["github", "GitHub", "b-github", "thread"],
  hackernews: ["hackernews", "Hacker News", "b-ycombinator", "thread"],
  devto: ["devto", "DEV", "b-devdotto", "thread"],
  discord: ["discord", "Discord", "b-discord", "thread"],
  stackoverflow: ["stackoverflow", "Stack Overflow", "b-stackoverflow", "thread"],
  blog: ["blog", "", "i-chat", "thread"]
};
var platform = (k) => {
  const [key, name, ic, layout] = PLATFORMS[(k ?? "blog").toLowerCase()] ?? PLATFORMS.blog;
  return { key, name, icon: ic, layout };
};
var avatar = (img, name, cls = "so-avatar") => !img ? `<span class="${cls} so-avatar--letter" style="--h:${hue(name)}" aria-hidden="true">${esc(name ? name[0].toUpperCase() : "?")}</span>` : `<img class="${cls}" src="${esc(img)}" alt="" loading="lazy">`;
function count(v) {
  if (!v) return esc(v);
  const n = Number(v);
  if (isNaN(n)) return esc(v);
  return n >= 1e6 ? num(Math.round(n / 1e5) / 10) + "M" : n >= 1e4 ? num(Math.round(n / 1e3)) + "K" : n >= 1e3 ? num(Math.round(n / 100) / 10) + "K" : num(n);
}
var stat = (ic, v, label) => !v ? "" : `<span class="so-stat" title="${esc(label)}">${icon(ic)}<span>${count(v)}</span><span class="sr"> ${esc(label)}</span></span>`;
var verified = (on, label) => on ? `<svg class="so-check" viewBox="0 0 24 24" aria-label="${esc(label)}"><path d="M12 2l2.4 2.1 3.2-.4.9 3.1 2.9 1.5-1 3.1 1 3.1-2.9 1.5-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.9-1.5 1-3.1-1-3.1 2.9-1.5.9-3.1 3.2.4z"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2"/></svg>` : "";
var LANG_COLOR = {
  "c#": "#178600",
  typescript: "#3178c6",
  javascript: "#f1e05a",
  python: "#3572A5",
  go: "#00ADD8",
  rust: "#dea584",
  java: "#b07219",
  php: "#4F5D95",
  html: "#e34c26",
  css: "#563d7c",
  "jupyter notebook": "#DA5B0B"
};
function renderBlock(name, a, content, x) {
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
      const kind2 = m ? m[1] : "track";
      const title = get(a, "title") ?? "Spotify";
      const poster = `<div class="embed-poster spotify-poster" aria-hidden="true">${icon("b-spotify", "m")}<span class="sp-text"><b>${esc(title)}</b><span>${esc(get(a, "artist") ?? kind2)}</span></span></div>`;
      return facade("spotify", title, get(a, "ratio") ?? (kind2 === "track" || kind2 === "episode" ? "5 / 1" : "5 / 3"), poster, title, get(a, "caption"), "Spotify", x);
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
      let host2 = src;
      try {
        host2 = new URL(src).host;
      } catch {
      }
      const title = get(a, "title") ?? src;
      return facade("frame", title, get(a, "ratio") ?? "16 / 10", `<div class="embed-poster frame-poster" aria-hidden="true"><span class="dots"><i></i><i></i><i></i></span><code>${esc(host2)}</code></div>`, title, get(a, "caption"), get(a, "via") ?? host2, x);
    }
    case "video": {
      const poster = get(a, "poster");
      return `<div class="blk blk-video"><video src="${esc(get(a, "src", 0))}"${poster ? ` poster="${esc(poster)}"` : ""} controls preload="none"></video>` + (get(a, "caption") ? `<p class="embed-cap"><span>${inline2(get(a, "caption"))}</span></p>` : "") + "</div>";
    }
    case "audio": {
      const title = get(a, "title") ?? T("block.listen");
      return `<div class="blk blk-audio" style="--h:${hue(title)}"><div class="tape" aria-hidden="true"><i></i><i></i></div><div class="audio-main"><p class="audio-title">${esc(title)}</p>` + (get(a, "by") ? `<p class="md-meta">${esc(get(a, "by"))}</p>` : "") + `<audio controls preload="none"></audio></div></div>`;
    }
    case "pdf": {
      const src = get(a, "src", 0) ?? "";
      const title = get(a, "title") ?? src.split("/").pop() ?? "";
      return `<div class="blk blk-pdf"><div class="pdf-bar"><span class="pdf-tag">PDF</span><span class="pdf-title">${esc(title)}</span>` + (get(a, "pages") ? `<span class="pdf-pages">${esc(get(a, "pages"))} ${T("block.pages")}</span>` : "") + `<a class="pdf-dl" href="#">${icon("i-download")}${T("block.download")}</a></div><div class="pdf-view" style="display:grid;place-items:center;min-height:200px;color:var(--ink-3)">${esc(src)}</div></div>`;
    }
    case "repo": {
      const repo = get(a, "repo", 0) ?? "owner/name";
      const [owner, rname = ""] = repo.split(/\/(.*)/s);
      const lang = get(a, "lang") ?? "";
      let s = `<div class="blk blk-repo"><p class="repo-name">${icon("b-github", "m")}<a href="#"><span>${esc(owner)}/</span><b>${esc(rname)}</b></a><span class="repo-vis">${esc(get(a, "visibility") ?? "Public")}</span></p>`;
      if (c.trim()) s += `<p class="repo-desc">${inline2(c.trim())}</p>`;
      const topics = list2(a, "topics");
      if (topics.length) s += `<p class="repo-topics">${topics.map((t) => `<span>${esc(t)}</span>`).join("")}</p>`;
      s += `<p class="repo-stats">`;
      if (lang) s += `<span><i class="repo-dot" style="background:${LANG_COLOR[lang.toLowerCase()] ?? "#8f877a"}"></i>${esc(lang)}</span>`;
      s += stat("i-star", get(a, "stars"), "stars") + stat("i-fork", get(a, "forks"), "forks");
      if (get(a, "updated")) s += `<span>${T("block.updated")} ${esc(get(a, "updated"))}</span>`;
      return s + "</p></div>";
    }
    case "linkcard": {
      const url = get(a, "url", 0) ?? "#";
      let host2 = url;
      try {
        host2 = new URL(url).host.replace("www.", "");
      } catch {
      }
      const img = get(a, "image") ? `<img class="lc-img" src="${esc(get(a, "image"))}" alt="" loading="lazy">` : `<span class="lc-img lc-img--none" style="--h:${hue(host2)}" aria-hidden="true">${icon("i-link")}</span>`;
      return `<a class="blk blk-linkcard" href="#"><span class="lc-text"><span class="lc-site">${esc(get(a, "site") ?? host2)}</span><span class="lc-title">${esc(get(a, "title") ?? host2)}</span>` + (c.trim() ? `<span class="lc-desc">${esc(c.trim())}</span>` : "") + `<span class="lc-url">${esc(host2)}</span></span>${img}</a>`;
    }
    // ---- media
    case "movie": {
      const title = get(a, "title", 0) ?? "";
      const kind2 = get(a, "kind") ?? "film";
      const kindLabel = kind2 === "series" ? T("block.series") : kind2 === "anime" ? "anime" : kind2 === "documentary" ? T("block.documentary") : kind2 === "short" ? T("block.short-film") : T("block.film");
      let s = `<div class="blk blk-movie" style="--h:${hue(title)}"><div class="mv-poster-wrap">${cover2(get(a, "poster"), title, get(a, "year") ?? "", "mv-poster")}</div>`;
      s += `<div class="mv-info"><p class="mv-kind"><span class="mv-ticket">${esc(kindLabel)}</span>${get(a, "watched") ? `<span class="mv-watched">${T("block.watched")} ${esc(get(a, "watched"))}</span>` : ""}</p>`;
      s += `<p class="mv-title">${link3(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "year"), get(a, "runtime"), get(a, "genre"), get(a, "seasons"))}</p>`;
      if (get(a, "director")) s += `<p class="mv-credit"><span>${T("block.directed-by")}</span> ${esc(get(a, "director"))}</p>`;
      if (get(a, "cast")) s += `<p class="mv-credit"><span>${T("block.with")}</span> ${esc(get(a, "cast"))}</p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "book": {
      const title = get(a, "title", 0) ?? "";
      const status = get(a, "status") ?? "read";
      const label = status === "reading" ? T("block.reading-now") : status === "want" ? T("block.want-to-read") : status === "dropped" ? T("block.put-down") : T("block.read");
      let s = `<div class="blk blk-book"><div class="bk-cover-wrap">${cover2(get(a, "cover"), title, get(a, "author") ?? "", "bk-cover")}</div><div class="bk-info">`;
      s += `<p class="bk-status bk-status--${esc(status)}">${esc(label)}</p><p class="bk-title">${link3(get(a, "link"), esc(title))}</p>`;
      s += `<p class="md-meta">${meta(get(a, "author"), get(a, "year"), get(a, "pages") ? get(a, "pages") + " " + T("block.pages") : void 0)}</p>`;
      const prog = numArg(a, "progress");
      if (prog !== null) s += `<p class="bk-progress"><span style="width:${num(Math.min(100, Math.max(0, prog)))}%"></span><em>${num(prog)}%</em></p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "album": {
      const title = get(a, "title", 0) ?? "";
      let s = `<div class="blk blk-album" style="--h:${hue(title)}"><div class="al-deck"><div class="al-vinyl" aria-hidden="true"><span class="al-label"></span></div>${cover2(get(a, "cover"), title, get(a, "artist") ?? "", "al-cover")}</div>`;
      s += `<div class="al-info"><p class="al-now">${T("block.on-repeat")}</p><p class="al-title">${link3(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "artist"), get(a, "year"), get(a, "genre"))}</p>`;
      if (get(a, "track")) s += `<p class="al-track"><span aria-hidden="true">\u266A</span> ${esc(get(a, "track"))}</p>`;
      return s + note(c) + "</div></div>";
    }
    case "podcast": {
      const show = get(a, "show", 0) ?? "";
      let s = `<div class="blk blk-podcast" style="--h:${hue(show)}">${cover2(get(a, "cover"), show, "", "pc-cover")}<div class="pc-info"><p class="pc-show">${esc(show)}</p><p class="pc-ep">${link3(get(a, "link"), esc(get(a, "episode") ?? ""))}</p><p class="pc-wave" aria-hidden="true">`;
      const seed = hash(show + (get(a, "episode") ?? ""));
      for (let i = 0; i < 48; i++) s += `<i style="height:${Math.min(100, 18 + (seed >> i % 24 & 7) * 9 + i * 37 % 19)}%"></i>`;
      return s + `</p><p class="md-meta">${meta(get(a, "host"), get(a, "length"), get(a, "date"))}</p>` + note(c) + "</div></div>";
    }
    case "place": {
      const name2 = get(a, "name", 0) ?? "";
      return `<div class="blk blk-postcard" style="--h:${hue(name2)}"><div class="post-front">${cover2(get(a, "photo"), name2, get(a, "where") ?? "", "post-photo", get(a, "alt") ?? "")}<span class="post-greet">${esc(T("block.greetings-from"))} <b>${esc(name2)}</b></span></div><div class="post-back"><div class="post-msg blk-prose">${prose(c)}</div><div class="post-addr"><span class="post-stamp" aria-hidden="true">${icon("i-pin")}</span><span class="post-mark" aria-hidden="true">${esc(get(a, "date") ?? "")}</span><p>${link3(get(a, "map"), esc(get(a, "where") ?? name2))}</p></div></div></div>`;
    }
    case "certificate": {
      let s = `<div class="blk blk-cert"><div class="cert-inner"><p class="cert-kicker">${esc(get(a, "kind") ?? T("block.certificate-of-completion"))}</p><p class="cert-title">${esc(get(a, "title", 0) ?? "")}</p><p class="cert-to">${esc(get(a, "to") ?? x.author)}</p>`;
      s += note(c) + `<div class="cert-foot"><span>${esc(get(a, "issuer") ?? "")}</span><span class="cert-seal" aria-hidden="true">\u2605</span><span>${esc(get(a, "date") ?? "")}</span></div>`;
      if (get(a, "link")) s += `<p class="cert-verify"><a href="#">${T("block.verify")}${get(a, "id") ? " \xB7 " + esc(get(a, "id")) : ""}</a></p>`;
      return s + "</div></div>";
    }
    case "event": {
      const name2 = get(a, "name", 0) ?? "";
      let s = `<div class="blk blk-event" style="--h:${hue(name2)}"><div class="ev-main"><p class="ev-kind">${esc(get(a, "kind") ?? T("block.admit-one"))}</p><p class="ev-name">${link3(get(a, "link"), esc(name2))}</p><p class="md-meta">${meta(get(a, "date"), get(a, "place"))}</p>` + note(c) + `</div><div class="ev-stub">`;
      if (get(a, "role")) s += `<p><span>${T("block.role")}</span>${esc(get(a, "role"))}</p>`;
      if (get(a, "result")) s += `<p class="ev-result"><span>${T("block.result")}</span>${esc(get(a, "result"))}</p>`;
      return s + `<p class="ev-no">\u2116 ${hash(name2) % 9e4 + 1e4}</p></div></div>`;
    }
    case "app": {
      const name2 = get(a, "name", 0) ?? "";
      const ic = !get(a, "icon") ? `<span class="app-icon app-icon--letter" style="--h:${hue(name2)}" aria-hidden="true">${esc(name2 ? name2[0] : "?")}</span>` : `<img class="app-icon" src="${esc(get(a, "icon"))}" alt="" loading="lazy">`;
      return `<div class="blk blk-app">${ic}<div class="app-info"><p class="app-name">${esc(name2)}</p><p class="md-meta">${meta(get(a, "platform"), get(a, "category"))}</p>${note(c)}</div>` + (get(a, "link") ? `<a class="app-get" href="#">${esc(get(a, "price") ?? T("block.get"))}</a>` : "") + "</div>";
    }
    case "game": {
      const title = get(a, "title", 0) ?? "";
      let s = `<div class="blk blk-game" style="--h:${hue(title)}"><div class="gm-cart">${cover2(get(a, "cover"), title, get(a, "platform") ?? "", "gm-cover")}</div><div class="gm-info"><p class="gm-press">${T("block.press-start")}</p><p class="gm-title">${link3(get(a, "link"), esc(title))}</p><p class="md-meta">${meta(get(a, "studio"), get(a, "year"), get(a, "platform"))}</p>`;
      if (get(a, "hours")) s += `<p class="gm-hours">\u23F1 ${esc(get(a, "hours"))} ${T("block.hours-played")}</p>`;
      return s + stars(get(a, "rating"), x) + note(c) + "</div></div>";
    }
    case "phone": {
      const cap = get(a, "caption") ?? c.trim();
      return `<div class="blk blk-phone"><div class="phone-body"><span class="phone-notch" aria-hidden="true"></span><img src="${esc(get(a, "image", 0))}" alt="${esc(get(a, "alt"))}" loading="lazy"></div>` + (cap ? `<p class="phone-cap">${inline2(cap)}</p>` : "") + "</div>";
    }
    // ---- social
    case "social": {
      const p = platform(get(a, "platform", 0));
      const name2 = get(a, "name") ?? x.author;
      const handle = get(a, "handle") ?? "";
      const when = link3(get(a, "link") ? "#" : void 0, esc(get(a, "date") ?? ""), "so-date");
      const body = prose(c);
      const image = get(a, "image");
      const img = image ? `<img class="so-media" src="${esc(image)}" alt="${esc(get(a, "alt") ?? "")}" loading="lazy">` : "";
      const brand = `<span class="so-brand" title="${esc(p.name)}">${icon(p.icon, "m")}</span>`;
      const ver = verified(get(a, "verified") === "true", T("block.verified"));
      const shown = handle ? handle.replace(/^@+/, "") : name2;
      let s = `<div class="blk blk-social so--${p.key} so-layout--${p.layout}">`;
      if (p.layout === "reddit") {
        s += `<div class="rd-votes" aria-label="${T("block.score")}">${icon("i-up")}<b>${count(get(a, "score") ?? get(a, "likes") ?? "")}</b>${icon("i-up", "i rd-down")}</div><div class="rd-main">`;
        s += `<p class="rd-meta">${brand}<b>r/${esc(get(a, "sub") ?? "programming")}</b><span>\xB7 u/${esc(handle ? handle.replace(/^@+/, "").replace("u/", "") : name2)}</span><span>\xB7 ${when}</span></p>`;
        if (get(a, "title")) s += `<p class="rd-title">${esc(get(a, "title"))}</p>`;
        s += `<div class="so-text blk-prose">${body}</div>${img}<p class="so-actions">${stat("i-chat", get(a, "comments") ?? get(a, "replies"), T("block.comments"))}${stat("i-share", get(a, "shares"), T("block.shares"))}</p></div>`;
      } else if (p.layout === "photo") {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name2)}<b>${esc(shown)}</b>${ver}${brand}</div>`;
        s += image ? img : `<div class="so-media so-media--empty" style="--h:${hue(name2 + c)}"></div>`;
        s += `<p class="so-actions">${stat("i-heart", get(a, "likes"), T("block.likes"))}${stat("i-chat", get(a, "comments") ?? get(a, "replies"), T("block.comments"))}<span class="so-save">${icon("i-bookmark")}</span></p>`;
        s += `<div class="so-text blk-prose"><b>${esc(shown)}</b> ${inline2(c)}</div><p class="so-foot">${when}</p>`;
      } else if (p.layout === "feed") {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name2)}<div class="so-who"><b>${esc(name2)}${ver}</b>`;
        if (get(a, "role")) s += `<span class="so-role">${esc(get(a, "role"))}</span>`;
        s += `<span class="so-sub">${when}</span></div>${brand}</div><div class="so-text blk-prose">${body}</div>${img}`;
        const likes = get(a, "likes") ?? "", comments = get(a, "comments") ?? get(a, "replies") ?? "", shares = get(a, "reposts") ?? get(a, "shares") ?? "";
        s += `<p class="so-counts">`;
        if (likes) s += `<span class="so-reacts" aria-hidden="true"><i class="r-like">\u{1F44D}</i><i class="r-love">\u2764</i></span><span>${count(likes)}</span>`;
        s += `<span class="so-right">`;
        if (comments) s += `<span>${count(comments)} ${T("block.comments")}</span>`;
        if (shares) s += `<span>${count(shares)} ${p.key === "linkedin" ? T("block.reposts") : T("block.shares")}</span>`;
        s += `</span></p><p class="so-bar" aria-hidden="true"><span>${icon("i-heart")}${T("block.like")}</span><span>${icon("i-chat")}${T("block.comment")}</span><span>${icon(p.key === "linkedin" ? "i-repeat" : "i-share")}${p.key === "linkedin" ? T("block.repost") : T("block.share")}</span></p>`;
      } else {
        s += `<div class="so-head">${avatar(get(a, "avatar"), name2)}<div class="so-who"><b>${esc(name2)}${ver}</b><span class="so-sub">${esc(handle)}</span></div>${brand}</div>`;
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
        const name2 = f[0];
        const flags = new Set(f.slice(3).flatMap((v) => v.split(/[ ,]/)).map((v) => v.trim().toLowerCase()));
        const author = flags.has("author") || flags.has("op");
        const score = f[2] ?? "";
        const scoreHtml = !score ? "" : ["reddit", "hackernews", "stackoverflow"].includes(p.key) ? `<span class="cm-score">${icon("i-up")}${count(score)}</span>` : `<span class="cm-score">${icon("i-heart")}${count(score)}</span>`;
        s += `<li class="cm d${Math.min(depth, 4)}${author ? " is-author" : ""}${flags.has("accepted") ? " is-accepted" : ""}">${avatar(void 0, name2, "so-avatar cm-avatar")}<div class="cm-main"><p class="cm-head"><b>${esc(name2)}</b>`;
        if (author) s += `<span class="cm-badge">${T("block.author")}</span>`;
        if (flags.has("pinned")) s += `<span class="cm-pin">${icon("i-pin")}${T("block.pinned")}</span>`;
        if (flags.has("accepted")) s += `<span class="cm-ok">\u2713 ${T("block.accepted")}</span>`;
        s += `<span class="cm-when">${esc(f[1] ?? "")}</span></p><div class="cm-text blk-prose">${prose(sec.body)}</div><p class="cm-foot">${scoreHtml}<span class="cm-reply">${T("block.reply")}</span></p></div></li>`;
      }
      return s + "</ol></div>";
    }
    // ---- objects
    case "browser": {
      const url = get(a, "url", 0) ?? "localhost";
      const image = get(a, "image");
      const inner = looksLikeFacts(c) ? dl(facts(c), "facts facts--plain") : `<div class="blk-prose">${prose(c)}</div>`;
      return `<div class="sheet-browser blk"><div class="browser-bar"><span class="dots"><i></i><i></i><i></i></span><span class="url">${esc(url.replace(/^https?:\/\//, "").replace(/\/+$/, ""))}</span></div>` + (image ? `<div class="browser-view browser-view--img"><img src="${esc(image)}" alt="${esc(get(a, "alt") ?? "")}" loading="lazy"></div>` : `<div class="browser-view">${inner}</div>`) + "</div>";
    }
    case "terminal": {
      let out = "";
      for (const line of trim(c).split("\n")) {
        if (line.startsWith("$ ")) out += `<span class="pr">$</span> ${esc(line.slice(2))}
`;
        else if (line.startsWith("# ")) out += `<span class="dim">${esc(line)}</span>
`;
        else out += esc(line) + "\n";
      }
      if (get(a, "cursor") !== "false") out += `<span class="pr">$</span> <span class="cursor"></span>`;
      return `<div class="sheet-term blk"><div class="term-bar"><span class="dots"><i></i><i></i><i></i></span><span>${esc(get(a, "title", 0) ?? T("block.terminal"))}</span></div><pre class="term-out">${out.replace(/\n+$/, "")}</pre></div>`;
    }
    case "spec": {
      const stamp = get(a, "stamp");
      return `<div class="sheet-spec blk"><div class="spec-head"><span>${esc(get(a, "title") ?? T("block.spec"))}</span><span>${esc(get(a, "name", 0) ?? "")}</span></div>${dl(facts(c), "facts facts--spec")}` + (stamp ? `<span class="stamp stamp--pass">\u2713 ${esc(stamp)}</span>` : "") + "</div>";
    }
    case "folder": {
      const q3 = get(a, "quote");
      return `<div class="sheet-folder blk"><span class="folder-tab">${esc(get(a, "tab", 0) ?? T("block.file"))}</span>${dl(facts(c), "facts facts--form")}` + (q3 ? `<blockquote class="testimonial taped"><p>\u201C${esc(q3)}\u201D</p><footer>${esc(get(a, "by"))}</footer></blockquote>` : "") + "</div>";
    }
    case "poster": {
      const kicker = get(a, "kicker") ?? "", q3 = get(a, "quote");
      return `<div class="sheet-poster blk">${kicker ? `<p class="poster-kicker">${esc(kicker)}</p>` : ""}<p class="poster-title">${esc(get(a, "title", 0) ?? "")}</p>${dl(facts(c), "credits")}` + (q3 ? `<blockquote class="laurel"><p>\u201C${esc(q3)}\u201D</p><footer>${esc(get(a, "by"))}</footer></blockquote>` : "") + "</div>";
    }
    case "lab":
      return `<div class="sheet-lab blk">` + facts(c).map(([k, v]) => `<div class="lab-row"><span class="hand">${esc(k.toLowerCase())}</span><p>${inline2(v)}</p></div>`).join("") + "</div>";
    case "paperpage": {
      const status = get(a, "status") ?? "";
      const authors = list2(a, "authors");
      let s = `<div class="sheet-paper blk"><p class="paper-masthead"><span>${esc(get(a, "venue") ?? T("paper.working"))}</span>${status ? `<span class="paper-status paper-status--${esc(status)}">${esc(x.T("paper.status." + status) !== "paper.status." + status ? x.T("paper.status." + status) : status)}</span>` : ""}</p>`;
      if (authors.length) s += `<ul class="paper-authors">` + authors.map((n) => x.author && n.toLowerCase().includes(x.author.split(" ").pop().toLowerCase()) ? `<li><strong>${esc(n)}</strong></li>` : `<li>${esc(n)}</li>`).join("") + "</ul>";
      if (c.trim()) s += `<div class="paper-abstract"><p class="paper-abstract-h">${esc(T("block.abstract"))}</p>${prose(c)}</div>`;
      return s + "</div>";
    }
    // ---- code
    case "endpoint": {
      const method = (get(a, "method", 0) ?? "GET").toUpperCase();
      const status = get(a, "status", 2);
      const secs = sections(c);
      const intro = secs.find((s2) => s2.head === null)?.body ?? "";
      let s = `<div class="blk blk-endpoint"><div class="ep-head"><span class="ep-method ep-method--${method.toLowerCase()}">${esc(method)}</span><code class="ep-path">${esc(get(a, "path", 1) ?? "/")}</code>`;
      if (get(a, "auth")) s += `<span class="ep-auth">${icon("i-check")}${esc(get(a, "auth"))}</span>`;
      if (status) s += `<span class="ep-status ep-status--${status[0]}xx">${esc(status)}</span>`;
      s += "</div>";
      if (intro) s += `<div class="ep-desc">${inline2(intro)}</div>`;
      for (const sec of heads(c)) s += `<div class="ep-part"><span class="ep-label">${esc(sec.head)}</span>${code(sec.body, get(a, "lang") ?? "json")}</div>`;
      return s + "</div>";
    }
    case "http":
      return `<div class="blk blk-http">` + heads(c).map((sec) => {
        const first = sec.body.split("\n")[0];
        const st = first.startsWith("HTTP/") ? first.split(" ")[1] : "";
        return `<div class="http-pane${st && st.length === 3 ? ` http-pane--${st[0]}xx` : ""}"><span class="ep-label">${esc(sec.head)}</span>${code(sec.body)}</div>`;
      }).join("") + "</div>";
    case "tests": {
      const lines3 = nonEmpty(c).map((l) => l.trim()).filter((l) => l.length > 1 && "+-~".includes(l[0]));
      const passed = numArg(a, "passed") ?? lines3.filter((l) => l[0] === "+").length;
      const failed = numArg(a, "failed") ?? lines3.filter((l) => l[0] === "-").length;
      const skipped = numArg(a, "skipped") ?? lines3.filter((l) => l[0] === "~").length;
      const green = failed === 0;
      let s = `<div class="blk blk-tests ${green ? "is-pass" : "is-fail"}"><div class="tests-head"><span class="tests-title">${icon("i-flask")}${esc(get(a, "title", 0) ?? "dotnet test")}</span>`;
      if (get(a, "time")) s += `<span class="tests-time">${esc(get(a, "time"))}</span>`;
      s += `</div><div class="tests-bar"><i class="t-pass" style="flex:${passed}"></i><i class="t-fail" style="flex:${failed}"></i><i class="t-skip" style="flex:${skipped}"></i></div>`;
      s += `<p class="tests-sum"><b class="t-pass">${passed} ${T("block.passed")}</b><b class="t-fail">${failed} ${T("block.failed")}</b>`;
      if (skipped > 0) s += `<b class="t-skip">${skipped} ${T("block.skipped")}</b>`;
      s += `<span>${esc(green ? T("block.all-green") : T("block.needs-work"))}</span></p>`;
      if (lines3.length) s += `<ul class="tests-list">` + lines3.map((l) => {
        const [cls, mark] = l[0] === "+" ? ["t-pass", "\u2713"] : l[0] === "-" ? ["t-fail", "\u2717"] : ["t-skip", "\u2013"];
        return `<li class="${cls}"><span aria-hidden="true">${mark}</span><code>${esc(l.slice(1).trim())}</code></li>`;
      }).join("") + "</ul>";
      return s + "</div>";
    }
    case "tree": {
      const items = nonEmpty(trim(c)).map((l) => {
        const depth = Math.floor((l.length - l.trimStart().length) / 2);
        let text2 = l.trim();
        const mark = text2.startsWith("*");
        if (mark) text2 = text2.slice(1).trim();
        let n = null;
        const h = text2.indexOf(" #");
        if (h > 0) {
          n = text2.slice(h + 2).trim();
          text2 = text2.slice(0, h).trim();
        }
        return { depth, name: text2, note: n, mark };
      });
      let s = `<div class="blk blk-tree">`;
      if (get(a, "title", 0)) s += `<p class="tree-title">${icon("i-layers")}${esc(get(a, "title", 0))}</p>`;
      s += `<pre class="tree-body">`;
      items.forEach((it, i) => {
        let prefix2 = "";
        for (let d = 0; d < it.depth; d++) {
          let more = false;
          for (let j = i + 1; j < items.length && items[j].depth > d; j++) if (items[j].depth === d + 1) {
            more = true;
            break;
          }
          prefix2 += d === it.depth - 1 ? more ? "\u251C\u2500\u2500 " : "\u2514\u2500\u2500 " : more ? "\u2502   " : "    ";
        }
        s += `<span class="tree-line${it.mark ? " is-mark" : ""}"><span class="tree-guide">${prefix2}</span><span class="${it.name.endsWith("/") ? "tree-dir" : "tree-file"}">${esc(it.name)}</span>` + (it.note !== null ? `<span class="tree-note">  # ${esc(it.note)}</span>` : "") + "</span>" + (i < items.length - 1 ? "\n" : "");
      });
      return s + "</pre></div>";
    }
    case "dbtable": {
      let s = `<div class="blk blk-db"><p class="db-name">${icon("d-database")}<span>${esc(get(a, "name", 0) ?? "table")}</span>${get(a, "note") ? `<em>${esc(get(a, "note"))}</em>` : ""}</p><table class="db-cols"><tbody>`;
      for (const raw of nonEmpty(c)) {
        let line = raw.trim(), n = null;
        const h = line.indexOf(" #");
        if (h > 0) {
          n = line.slice(h + 2).trim();
          line = line.slice(0, h).trim();
        }
        const w = line.split(" ").filter(Boolean);
        if (!w.length) continue;
        const tags = [];
        for (let i = 2; i < w.length; i++) {
          const t = w[i].toLowerCase();
          if (t === "fk" && i + 1 < w.length) {
            tags.push(`<span class="db-tag db-fk">\u2192 ${esc(w[i + 1])}</span>`);
            i++;
          } else if (t === "pk") tags.push(`<span class="db-tag db-pk">PK</span>`);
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
      else s += `<pre class="blk-code diff-unified">` + trim(c).split("\n").map((l) => `<span class="${l.startsWith("+") ? "d-add" : l.startsWith("-") ? "d-del" : "d-ctx"}">${l ? esc(l) : " "}</span>`).join("") + "</pre>";
      return s + "</div>";
    }
    case "bench": {
      const unit = get(a, "unit") ?? "";
      const lower = (get(a, "better") ?? "lower") === "lower";
      const rows = nonEmpty(c).map((l) => splitPipe(l, 3)).map((p) => ({ label: p[0], value: tryNum(p[1] ?? "") ?? 0, raw: p[1] ?? "", note: p[2] }));
      const max = rows.length ? Math.max(...rows.map((r) => r.value), 1e-9) : 1;
      const best = rows.length ? lower ? Math.min(...rows.map((r) => r.value)) : Math.max(...rows.map((r) => r.value)) : 0;
      let s = `<div class="blk blk-bench">`;
      if (get(a, "title", 0)) s += `<p class="bench-title">${esc(get(a, "title", 0))}<span>${esc(lower ? T("block.lower-is-better") : T("block.higher-is-better"))}</span></p>`;
      s += `<ul class="bench-rows">` + rows.map((r) => `<li class="${r.value === best ? "is-best" : ""}"><span class="bench-label">${inline2(r.label)}</span><span class="bench-track"><i style="width:${num(r.value / max * 100)}%"></i></span><span class="bench-val">${esc(r.raw)}${unit ? " " + esc(unit) : ""}</span>${r.note === void 0 ? "" : `<span class="bench-note">${esc(r.note)}</span>`}</li>`).join("");
      return s + "</ul></div>";
    }
    case "error":
      return `<div class="blk blk-error"><div class="err-head"><span class="err-x" aria-hidden="true">\u2717</span>${esc(get(a, "title", 0) ?? T("block.unhandled-exception"))}</div>` + sections(c).map((s) => s.head === null ? `<pre class="err-msg">${esc(s.body)}</pre>` : `<div class="err-part"><span class="hand">${esc(s.head)}</span><div class="blk-prose">${prose(s.body)}</div></div>`).join("") + "</div>";
    case "commit": {
      const lines3 = trim(c).split("\n");
      const body = lines3.slice(1).join("\n").trim();
      const h = get(a, "hash", 0) ?? "0000000";
      let s = `<div class="blk blk-commit"><div class="commit-dot" aria-hidden="true"></div><div class="commit-main"><p class="commit-meta"><code>${esc(h.slice(0, 7))}</code>`;
      if (get(a, "branch")) s += `<span class="commit-branch">${esc(get(a, "branch"))}</span>`;
      if (get(a, "date")) s += `<span>${esc(get(a, "date"))}</span>`;
      if (get(a, "add")) s += `<span class="d-add">+${esc(get(a, "add"))}</span>`;
      if (get(a, "del")) s += `<span class="d-del">\u2212${esc(get(a, "del"))}</span>`;
      s += `</p><p class="commit-subject">${esc(lines3[0] ?? "")}</p>`;
      if (body) s += `<pre class="commit-body">${esc(body)}</pre>`;
      return s + "</div></div>";
    }
    case "adr": {
      const status = (get(a, "status") ?? "accepted").toLowerCase();
      let s = `<div class="blk blk-adr"><div class="adr-head"><span class="adr-id">${esc(get(a, "id") ?? "ADR")}</span><span class="adr-title">${esc(get(a, "title", 0) ?? "")}</span><span class="adr-status adr-status--${esc(status)}">${esc(status)}</span></div>`;
      if (get(a, "date")) s += `<p class="adr-date">${esc(get(a, "date"))}</p>`;
      return s + `<dl class="adr-body">` + heads(c).map((sec) => `<div><dt>${esc(sec.head)}</dt><dd>${prose(sec.body)}</dd></div>`).join("") + "</dl></div>";
    }
    // ---- research
    case "model":
      return `<div class="blk blk-model"><div class="model-head"><span class="model-glyph" aria-hidden="true">${icon("b-huggingface", "m")}</span><div><p class="model-kicker">${esc(get(a, "kind") ?? T("block.model-card"))}</p><p class="model-name">${link3(get(a, "link"), esc(get(a, "name", 0) ?? "model"))}</p></div></div>${dl(facts(c), "facts facts--model")}</div>`;
    case "results": {
      const rows = nonEmpty(c).map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((v) => v.trim())).filter((r) => !r.every((v) => v.length > 0 && /^[-:]+$/.test(v)));
      if (!rows.length) return "";
      const [headRow, ...body] = rows;
      const better = list2(a, "better");
      const B = (col) => !better.length ? "higher" : better.length === 1 ? better[0] : better[col - 1] ?? "higher";
      const baseRow = body.find((r) => r[0] === get(a, "baseline"));
      const best = /* @__PURE__ */ new Map();
      for (let col = 1; col < headRow.length; col++) {
        const nums = body.map((r) => tryNum(r[col] ?? "")).filter((v) => v !== null);
        if (nums.length > 1) best.set(col, B(col) === "lower" ? Math.min(...nums) : Math.max(...nums));
      }
      let s = `<div class="blk blk-results"><table>`;
      if (get(a, "caption", 0)) s += `<caption>${inline2(get(a, "caption", 0))}</caption>`;
      s += "<thead><tr>" + headRow.map((h, col) => `<th scope="col">${inline2(h)}${col === 0 || !best.has(col) ? "" : B(col) === "lower" ? ` <span class="res-dir">\u2193</span>` : ` <span class="res-dir">\u2191</span>`}</th>`).join("") + "</tr></thead><tbody>";
      for (const r of body) {
        const isBase = r === baseRow;
        s += `<tr${isBase ? ` class="is-base"` : ""}><th scope="row">${inline2(r[0])}${isBase ? `<span class="res-tag">${T("block.baseline")}</span>` : ""}</th>`;
        for (let col = 1; col < headRow.length; col++) {
          const cell = r[col] ?? "";
          const v = tryNum(cell);
          const isBest = v !== null && best.get(col) === v;
          let delta = "";
          const bv = baseRow ? tryNum(baseRow[col] ?? "") : null;
          if (v !== null && baseRow && !isBase && bv !== null && v !== bv) {
            const d = v - bv;
            delta = `<span class="res-delta ${(B(col) === "lower" ? d < 0 : d > 0) ? "is-up" : "is-down"}">${d > 0 ? "\u25B2" : "\u25BC"} ${num(Math.abs(d))}</span>`;
          }
          s += `<td${isBest ? ` class="is-best"` : ""}>${isBest ? "<strong>" : ""}${inline2(cell)}${isBest ? "</strong>" : ""}${delta}</td>`;
        }
        s += "</tr>";
      }
      return s + "</tbody></table></div>";
    }
    case "chat": {
      const mine = /* @__PURE__ */ new Set(["user", "you", "me", "\u0986\u09AE\u09BF"]);
      let s = `<div class="blk blk-chat">`;
      if (get(a, "model", 0)) s += `<p class="chat-top">${icon("d-sparkles")}${esc(get(a, "model", 0))}</p>`;
      return s + heads(c).map((sec) => `<div class="chat-msg ${mine.has(sec.head.toLowerCase()) ? "is-me" : "is-ai"}"><span class="chat-who">${esc(sec.head)}</span><div class="chat-bubble">${prose(sec.body)}</div></div>`).join("") + "</div>";
    }
    case "prompt":
      return `<div class="blk blk-prompt"><p class="prompt-title"><span class="hand">${esc(T("block.prompt"))}</span>${esc(get(a, "title", 0) ?? "")}</p>` + sections(c).map((sec) => `<div class="prompt-part"><div class="prompt-bar"><span class="prompt-role">${esc(sec.head ?? "prompt")}</span></div><pre class="prompt-text">${esc(sec.body)}</pre></div>`).join("") + "</div>";
    case "hypothesis": {
      const verdict = get(a, "verdict", 0) ?? "";
      const stamp = verdict === "right" || verdict === "confirmed" ? T("block.confirmed") : verdict === "wrong" ? T("block.wrong") : verdict === "mixed" ? T("block.partly") : "";
      let s = `<div class="blk blk-hypo hypo--${esc(verdict)}">`;
      if (get(a, "date")) s += `<p class="hypo-date">${esc(get(a, "date"))}</p>`;
      s += heads(c).map((sec) => `<div class="hypo-row"><span class="hand">${esc(sec.head)}</span><div class="blk-prose">${prose(sec.body)}</div></div>`).join("");
      return s + (stamp ? `<span class="stamp hypo-stamp">${esc(stamp)}</span>` : "") + "</div>";
    }
    case "confusion": {
      const labels = list2(a, "labels");
      const grid = nonEmpty(c).map((l) => l.split(/[ \t,]+/).filter(Boolean).map((v) => tryNum(v) ?? 0));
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
      const vals = (get(a, "values", 0) ?? c).split(/[, \n]+/).map((v) => tryNum(v)).filter((v) => v !== null);
      if (vals.length < 2) return "";
      const large = get(a, "size") === "large";
      const w = large ? 560 : 96, h = large ? 120 : 22, pad2 = large ? 8 : 2;
      const min = Math.min(...vals), span = Math.max(...vals) - min || 1;
      const pts = vals.map((v, i) => `${num(pad2 + i * (w - 2 * pad2) / (vals.length - 1))},${num(h - pad2 - (v - min) / span * (h - 2 * pad2))}`);
      const [lx, ly] = pts[pts.length - 1].split(",");
      const label = get(a, "label") ?? "";
      const svg = `<svg class="spark-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><polyline points="${pts.join(" ")}"/><circle cx="${lx}" cy="${ly}" r="${large ? 4 : 2.2}"/></svg>`;
      if (!large) return `<span class="blk-spark">${svg}${label ? `<span class="spark-label">${esc(label)}</span>` : ""}</span>`;
      return `<div class="blk blk-spark blk-spark--large"><p class="spark-head"><span>${esc(label)}</span><span class="spark-range">${num(vals[0])} \u2192 <b>${num(vals[vals.length - 1])}</b></span></p>${svg}</div>`;
    }
  }
  return null;
}

// src/render.ts
var MOODS = {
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
var esc2 = (s) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var text = (s) => s.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var attr = (s) => text(s).replace(/"/g, "&quot;");
var md = (s) => s && s.trim() ? marked.parse(dedent2(s), { async: false, gfm: true }).trim() : "";
var inline3 = (s) => s && s.trim() ? marked.parseInline(s.trim(), { async: false, gfm: true }) : "";
var num2 = (v, places) => String(Number(v.toFixed(places)));
function dedent2(s) {
  const lines3 = s.replace(/\r/g, "").split("\n");
  const indent = Math.min(...lines3.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length), 99);
  return lines3.map((l) => l.slice(Math.min(indent, l.length - l.trimStart().length))).join("\n");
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
var icon2 = (id) => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
function whereSpan(place, date2) {
  const w = [place, date2].filter((s) => s && s.trim()).map((s) => text(s)).join(" \xB7 ");
  return w ? `<span class="ph-where">${w}</span>` : "";
}
var plain = (place, date2) => [place, date2].filter((s) => s && s.trim()).map((s) => text(s)).join(" \xB7 ");
var capWrap = (cap, where) => !cap && !where ? "" : `<figcaption>${cap}${where}</figcaption>`;
function tornEdge(seed, depth = 7) {
  const r = new Seeded(seed);
  const n = 28;
  const top = Array.from({ length: n + 1 }, (_, i) => `${num2(i * 100 / n, 2)}% ${num2(r.real() * depth, 1)}px`);
  const bottom = Array.from({ length: n + 1 }, (_, i) => n - i).map((i) => `${num2(i * 100 / n, 2)}% calc(100% - ${num2(r.real() * depth, 1)}px)`);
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
    d += `M${num2(x, 1)} ${num2(y, 1)}`;
    for (let s = 0; s < 24 && x > -2 && x < 102 && y > -2 && y < 102; s++) {
      const len = rnd.int(5, 13);
      a += rnd.int(-16, 16) * Math.PI / 180;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      d += `L${num2(x, 1)} ${num2(y, 1)}`;
      if (s === 0) inner.push([x, y]);
      if (s === 1) ring.push([x, y]);
    }
  }
  for (let k = 0; k < inner.length; k++) {
    const [x1, y1] = inner[k], [x2, y2] = inner[(k + 1) % inner.length];
    d += `M${num2(x1, 1)} ${num2(y1, 1)}L${num2(x2, 1)} ${num2(y2, 1)}`;
    if (k < ring.length && rnd.int(0, 3) > 0) {
      const [a1, b1] = ring[k], [a2, b2] = ring[(k + 1) % ring.length];
      d += `M${num2(a1, 1)} ${num2(b1, 1)}L${num2(a2, 1)} ${num2(b2, 1)}`;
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
    return `--ar:${num2(p.aspect, 4)};--ph:${p.color}`;
  }
  zoom(p, alt) {
    return `<a class="ph-zoom" href="${p.src}"><img src="${p.src}" alt="${attr(alt)}" decoding="async"></a>`;
  }
  missing(file) {
    return `<div class="hs-missing">${esc2(file || "?")}: ${this.input.lang === "bn" ? "\u099B\u09AC\u09BF\u099F\u09BE \u09AB\u09CB\u09B2\u09CD\u09A1\u09BE\u09B0\u09C7 \u09A8\u09C7\u0987" : "not in the photo folder"}</div>`;
  }
  item(p, alt, note2, extra = "") {
    return `<div class="ph-item" style="${this.style(p)}${extra}">${this.zoom(p, alt)}` + (note2 && note2.trim() ? `<span class="ph-note">${text(note2)}</span>` : "") + "</div>";
  }
  caption(caption, place, date2) {
    const where = plain(place, date2);
    if (!caption?.trim() && !where) return "";
    return "<figcaption>" + (caption?.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "") + (where ? `<span class="ph-where">${where}</span>` : "") + "</figcaption>";
  }
  frame(args, fallback) {
    const asked = (get(args, "frame") ?? fallback).toLowerCase();
    return MOODS[asked] ?? asked;
  }
  inside(frame, p, file, zoom, caption, place, date2, label) {
    const T = (k) => this.T(k);
    const cap = caption && caption.trim() ? `<span class="ph-cap">${text(caption)}</span>` : "";
    const where = whereSpan(place, date2);
    const rnd = new Seeded(this.input.folder + "/" + file);
    const over = (html2) => zoom.slice(0, zoom.lastIndexOf("</a>")) + html2 + "</a>";
    switch (frame) {
      case "boarding-pass": {
        const [from, to] = route(place, T("frame.home"));
        const row = field(T("frame.date"), date2?.trim() ? text(date2) : "\u2014") + field(T("frame.seat"), deco("", `${rnd.int(2, 30)}${"ABCD"[rnd.int(0, 4)]}`)) + field(T("frame.gate"), deco("", String(rnd.int(1, 12)).padStart(2, "0")));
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
        const when = date2?.trim() ? `<span>${text(date2)}</span>` : "";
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
        return deco("cl-head", head) + zoom + "<figcaption>" + cap + `<span class="cl-bars" aria-hidden="true">${bars}</span><span class="ph-where">${deco("", `${T("frame.case-no")} ${rnd.int(10, 99)}-${rnd.int(100, 999)}` + (where ? " \xB7 " : ""))}${plain(place, date2)}</span></figcaption>`;
      }
      case "surveillance": {
        const pad2 = (n) => String(n).padStart(2, "0");
        const stamp = date2?.trim() ? `<span>${text(date2)}</span>` : deco("", `${pad2(rnd.int(0, 24))}:${pad2(rnd.int(0, 60))}:${pad2(rnd.int(0, 60))}`);
        const spot = place?.trim() ? `<span>${text(place)}</span>` : "<span></span>";
        return over(`<span class="sv-hud"><b data-t="REC" aria-hidden="true"></b>${deco("", `CAM ${pad2(rnd.int(1, 16))}`)}${stamp}${spot}</span>`) + capWrap(cap, "");
      }
      case "cracked":
        return over(cracks(rnd)) + capWrap(cap, where);
      case "glitch":
        return over(`<span class="gl gl-c" aria-hidden="true"></span><span class="gl gl-r" aria-hidden="true"></span><span class="gl gl-s" aria-hidden="true"></span>` + deco("gl-tag", label ?? T("frame.no-signal"))) + capWrap(cap, where);
      case "magazine": {
        const issue = `${T("frame.no")} ${rnd.int(1, 60)}` + (date2?.trim() ? " \xB7 " + date2.trim() : "");
        return over(deco("mg-mast", label ?? T("frame.notebook")) + deco("mg-issue", issue) + `<span class="mg-code" aria-hidden="true"><span class="bp-code"></span></span>`) + (!cap && !place?.trim() ? "" : `<figcaption>${cap}${place?.trim() ? `<span class="ph-where">${text(place)}</span>` : ""}</figcaption>`);
      }
      case "gazette": {
        const line = `${T("frame.extra")} \xB7 ` + (date2?.trim() ? date2.trim() + " \xB7 " : "") + T("frame.price-one-taka");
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
    let html2 = `<figure class="ph ph--${layout} f-${frame} ph-${size}"><div class="ph-row" style="--sum:${num2(sum, 3)}">`;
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
    const date2 = get(a, "date", 1), time2 = get(a, "time", 2), place = get(a, "place", 3), file = get(a, "photo", 4), look = get(a, "look", 6)?.toLowerCase();
    const alt = get(a, "alt", 5) ?? "";
    const asked = get(a, "frame", 8)?.trim().toLowerCase();
    const frame = asked ? MOODS[asked] ?? asked : null;
    const wide = !!frame && MOMENT_WIDE.includes(frame);
    const when = [date2, time2].filter(Boolean).join(" \xB7 ");
    const p = file ? this.input.photo(file) : null;
    const placeSpan = (pl) => `<span class="moment-place">${icon2("i-pin")}${text(pl)}</span>`;
    let html2 = `<div class="moment"${look ? ` data-look="${look}"` : ""}${wide ? " data-wide" : ""}><header class="moment-head">`;
    if (when) html2 += `<p class="moment-date">${text(when)}</p>`;
    html2 += `<h2 class="moment-h">${text(title)}</h2>`;
    if ((!file || frame && !wide) && place) html2 += placeSpan(place);
    html2 += "</header>";
    if (file && frame) {
      if (!p) return html2 + `<figure class="moment-frame">${this.missing(file)}</figure></div>`;
      const extra = frame === "torn" ? ";" + tornEdge(this.input.folder + "/" + file, 7) : "";
      const inside = this.inside(frame, p, file, this.zoom(p, alt), void 0, wide ? place : void 0, wide ? date2 : void 0);
      html2 += `<figure class="moment-frame ph ph--photo f-${frame} ph-m" style="${this.style(p)}${extra}">${inside}</figure>`;
    } else if (file) {
      html2 += p ? `<figure class="moment-photo" style="${this.style(p)}">${this.zoom(p, alt)}${place ? `<figcaption>${placeSpan(place)}</figcaption>` : ""}</figure>` : `<figure class="moment-photo">${this.missing(file)}</figure>`;
    }
    return html2 + "</div>";
  }
  block(s) {
    const a = s.args, c = s.content ?? "";
    const T = (k) => this.T(k);
    switch (s.name) {
      case "tldr":
        return `<div class="blk blk-tldr"><p class="tldr-h">${esc2(get(a, "title", 0) ?? T("block.in-short"))}</p><div class="blk-prose">${md(c)}</div></div>`;
      case "timeline":
        return `<ol class="blk blk-timeline">` + sections(c).filter((x) => x.head !== null).map((x) => {
          const p = splitPipe(x.head, 2);
          const [when, what] = p.length > 1 ? p : ["", p[0]];
          return `<li><span class="tl-when">${esc2(when)}</span><p class="tl-what">${inline3(what)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "steps":
        return `<ol class="blk blk-steps">` + sections(c).filter((x) => x.head !== null).map((x) => {
          let head = x.head;
          const done = /^\[x\]/i.test(head);
          if (done) head = head.slice(3).trim();
          return `<li class="${done ? "is-done" : ""}"><p class="step-h">${inline3(head)}</p>${x.body ? `<div class="blk-prose">${md(x.body)}</div>` : ""}</li>`;
        }).join("") + "</ol>";
      case "proscons": {
        const secs = sections(c).filter((x) => x.head !== null);
        return `<div class="blk blk-pc" style="--cols:${Math.max(1, secs.length)}">` + secs.map((x, i) => `<div class="${secs.length === 2 ? i === 0 ? "pc-pro" : "pc-con" : "pc-col"}"><p class="pc-h">${inline3(x.head)}</p><div class="blk-prose">${md(x.body)}</div></div>`).join("") + "</div>";
      }
      case "stats":
        return `<dl class="blk blk-stats">` + lines(c).map((l) => {
          const p = splitPipe(l, 3);
          return `<div><dt>${inline3(p[1] ?? "")}</dt><dd>${esc2(p[0])}</dd>${p.length > 2 ? `<p class="stat-note">${inline3(p[2])}</p>` : ""}</div>`;
        }).join("") + "</dl>";
      case "receipt": {
        let h = `<div class="blk blk-receipt"><div class="rc-paper"><p class="rc-shop">${esc2(get(a, "title", 0) ?? T("block.what-it-cost"))}</p>`;
        const date2 = get(a, "date");
        if (date2) h += `<p class="rc-date">${esc2(date2)}</p>`;
        h += `<dl class="rc-lines">` + facts2(c).map(([k, v]) => `<div${/^total$/i.test(k) || k === "\u09AE\u09CB\u099F" ? ` class="rc-total"` : ""}><dt>${esc2(k)}</dt><dd>${esc2(v)}</dd></div>`).join("") + "</dl>";
        return h + `<p class="rc-foot">${esc2(get(a, "footer") ?? T("block.thank-you-come-again"))}</p></div></div>`;
      }
      case "glossary":
        return `<div class="blk blk-gloss"><p class="gloss-h"><span class="hand">${esc2(get(a, "title", 0) ?? T("block.words-in-this-post"))}</span></p><dl>` + facts2(c).map(([k, v]) => `<div><dt lang="en">${esc2(k)}</dt><dd>${inline3(v)}</dd></div>`).join("") + "</dl></div>";
      case "flashcard":
        return `<details class="blk blk-flash"><summary><span class="flash-q">${inline3(get(a, "q", 0) ?? "?")}</span><span class="flash-hint">${T("block.tap-for-the-answer")}</span></summary><div class="flash-a blk-prose">${md(c)}</div></details>`;
      case "ticket": {
        const sev = (get(a, "severity") ?? "medium").toLowerCase();
        const st = get(a, "status");
        return `<div class="blk blk-ticket sev--${esc2(sev)}"><div class="tk-head"><span class="tk-id">${esc2(get(a, "id") ?? "BUG")}</span><span class="tk-sev">${esc2(sev)}</span>${st ? `<span class="tk-status">${esc2(st)}</span>` : ""}</div><p class="tk-title">${inline3(get(a, "title", 0) ?? "")}</p><dl class="tk-body">` + sections(c).filter((x) => x.head !== null).map((x) => `<div><dt>${esc2(x.head)}</dt><dd>${md(x.body)}</dd></div>`).join("") + "</dl></div>";
      }
      case "messages": {
        const title = get(a, "title", 0) ?? "";
        return `<div class="blk blk-msgs"><p class="msgs-top"><span class="msgs-avatar" aria-hidden="true">${esc2((title || "?")[0].toUpperCase())}</span>${esc2(title)}</p><div class="msgs-list">` + sections(c).filter((x) => x.head !== null).map((x) => {
          const [who, ...rest] = x.head.split(" ");
          const me = /^me$/i.test(who) || who === "\u0986\u09AE\u09BF";
          return `<div class="msg ${me ? "is-me" : "is-them"}"><div class="msg-text">${inline3(x.body)}</div><span class="msg-time">${esc2(rest.join(" "))}${me ? " \u2713\u2713" : ""}</span></div>`;
        }).join("") + "</div></div>";
      }
      case "keys": {
        const combo = get(a, "keys", 0) ?? c.trim();
        return `<span class="blk-keys">${combo.split("+").map((k) => k.trim()).filter(Boolean).map((k) => `<kbd>${esc2(k)}</kbd>`).join(`<span aria-hidden="true">+</span>`)}</span>`;
      }
      case "quote": {
        const by = get(a, "by", 0) ?? "", src = get(a, "source") ?? "";
        return `<div class="blk blk-quote"><blockquote>${md(c)}</blockquote>` + (by ? `<p class="quote-by">\u2014 ${esc2(by)}${src ? `, <cite>${esc2(src)}</cite>` : ""}</p>` : "") + "</div>";
      }
      case "divider": {
        const looks = ["stars", "wave", "pen", "stitch", "scissors", "holes", "torn", "ledger", "fleuron", "trail", "label", "fade"];
        let look = (get(a, "look", 0) ?? "stars").toLowerCase();
        if (!looks.includes(look)) look = "stars";
        const t = get(a, "text", 1) ?? (c.trim() || void 0);
        if (look === "label" && !t) look = "fade";
        const mark = look === "stars" ? `<span class="rule-mark" aria-hidden="true">\u273B \u273B \u273B</span>` : look === "fleuron" ? `<span class="rule-mark" aria-hidden="true">\u2766</span>` : look === "scissors" ? `<span class="rule-mark" aria-hidden="true">\u2702</span>` : look === "trail" ? `<span class="rule-mark" aria-hidden="true">${icon2("i-pin")}</span>` : look === "label" ? `<span class="rule-mark">${inline3(t)}</span>` : "";
        return `<div class="blk blk-rule rule--${look}" role="separator">${mark}</div>`;
      }
      default: {
        const html2 = renderBlock(s.name, s.args, s.content, { T, author: this.input.author ?? "" });
        if (html2 !== null) return html2;
        return `<div class="hs-other"><b>${esc2(s.name)}</b> ${esc2(s.args.map((x) => (x.key ? `${x.key}=` : "") + x.value).join(" ")).slice(0, 120)}</div>`;
      }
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
        const str2 = this.input.strings;
        const label = (n === 1 && str2["photo.stack.count.one"] || str2["photo.stack.count"] || "{n}").replace("{n}", this.digits(n));
        return this.row("stack", a, s.content, "none", (i, n2) => {
          const rest = i === 0 ? -1.5 : (i % 2 === 0 ? 1 : -1) * (3 + i * 7 % 6);
          const spread = n2 === 1 ? 0 : (i - (n2 - 1) / 2) * Math.min(42, 150 / n2);
          return `;--z:${n2 - i};--rot:${num2(rest, 1)}deg;--tx:${(i % 3 - 1) * 6}px;--ty:${i * 3}px;--spread:${num2(spread, 1)}%`;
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
  /**
   * The post's body, Markdown and shortcodes, as the site's HTML. Each top-level element
   * carries data-line: the line of the body it came from, so the preview can follow the cursor.
   */
  body() {
    const src = this.input.body;
    const lineOf = (offset) => src.slice(0, offset).split("\n").length - 1;
    const codes = findAll(src);
    const html2 = [];
    let out = "";
    const map = [0];
    const add = (text2, l) => {
      for (const ch of text2) if (ch === "\n") map.push(++l);
      out += text2;
    };
    const glue = (text2, l) => {
      for (const ch of text2) if (ch === "\n") map.push(l);
      out += text2;
    };
    let at = 0;
    for (const s of codes) {
      add(src.slice(at, s.from), lineOf(at));
      const lineStart = src.lastIndexOf("\n", s.from - 1) + 1;
      const lineEnd = src.indexOf("\n", s.to);
      const alone = !src.slice(lineStart, s.from).trim() && !src.slice(s.to, lineEnd < 0 ? void 0 : lineEnd).trim();
      const token = `HSCODE${html2.length}X`;
      html2.push(this.safe(s));
      if (alone) {
        glue("\n\n", lineOf(s.from));
        out += token;
        glue("\n\n", lineOf(s.to));
      } else out += token;
      at = s.to;
    }
    add(src.slice(at), lineOf(at));
    const tokens = marked.lexer(out, { gfm: true });
    let line = 0, result = "";
    for (const t of tokens) {
      const startLine = line;
      line += (t.raw.match(/\n/g) ?? []).length;
      if (t.type === "space") continue;
      let chunk = marked.parser(Object.assign([t], { links: tokens.links }), { gfm: true });
      chunk = chunk.replace(/<p>HSCODE(\d+)X<\/p>/g, (_, i) => html2[+i]).replace(/HSCODE(\d+)X/g, (_, i) => html2[+i]);
      const n = map[Math.min(startLine, map.length - 1)] ?? 0;
      result += chunk.replace(/^(\s*<[a-zA-Z][^>]*?)(\s*\/?>)/, `$1 data-line="${n}"$2`);
    }
    return wrapMoments(result, this.input.seed ?? "");
  }
  safe(s) {
    try {
      return this.shortcode(s);
    } catch (e) {
      return `<div class="hs-missing">${esc2(s.name)}: ${esc2(String(e))}</div>`;
    }
  }
};
function lines(c) {
  return c.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
}
function facts2(c) {
  return lines(c).map((l) => {
    const m = /^\s*([^:\n]{1,40}?)\s*:\s+(.*)$/.exec(l);
    return m ? [m[1].trim(), m[2].trim()] : ["", l.trim()];
  });
}
var LOOKS = ["polaroid", "split", "full", "taped"];
var MOMENT_FRAMES = ["boarding-pass", "postcard", "window", "deckle", "corners", "washi", "matted", "torn", "ambient"];
var MOMENT_WIDE = ["boarding-pass", "postcard"];
function lookOrder(seed) {
  const r = new Seeded(seed);
  const keys = LOOKS.map(() => r.real());
  return LOOKS.map((_, i) => i).sort((x, y) => keys[x] - keys[y]).map((i) => LOOKS[i]);
}
function looksFor(moments, seed) {
  const order = lookOrder(seed);
  const out = [];
  let k = 0;
  let prev = null;
  for (const m of moments) {
    let look = m.look;
    for (let t = 0; !look && t < order.length; t++) {
      const c = order[(k + t) % order.length];
      if (c === prev || m.wide && (c === "split" || c === "taped")) continue;
      look = c;
      k += t + 1;
    }
    look ?? (look = m.wide ? "polaroid" : order[k++ % order.length]);
    out.push(look);
    prev = look;
  }
  return out;
}
function wrapMoments(html2, seed = "") {
  const re = /<div class="moment"(?: data-look="([a-z]+)")?( data-wide)?(?: data-line="\d+")?>/g;
  const starts = [...html2.matchAll(re)];
  if (!starts.length) return html2;
  const looks = looksFor(starts.map((m) => ({ look: m[1] ?? null, wide: !!m[2] })), seed);
  let out = html2.slice(0, starts[0].index);
  starts.forEach((m, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].index : html2.length;
    const look = looks[i];
    const part = html2.slice(m.index, end);
    const head = part.indexOf("</header>") + "</header>".length;
    const split = part.startsWith(`<figure class="moment-`, head) ? part.indexOf("</figure></div>", head) + "</figure></div>".length : head + "</div>".length;
    out += `<section class="leg leg--${look}">` + part.slice(0, split) + `<div class="leg-body">` + part.slice(split) + "</div></section>";
  });
  return out;
}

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

// src/check.ts
var MOODS2 = Object.fromEntries(FRAMES.filter((f) => f.mood).map((f) => [f.mood, f.id]));
var COUNTS = { mosaic: [2, 99], stack: [2, 99], booth: [2, 99], collage: [2, 6] };
function check(fm, body, folderFiles, known, isPost = true, links) {
  const out = [];
  const err = (text2, more = {}) => out.push({ level: "error", text: text2, ...more });
  const warn = (text2, tag2, more = {}) => out.push({ level: "warn", text: text2, tag: tag2, ...more });
  const title = String(fm.Title ?? "").trim();
  const desc = String(fm.Description ?? "").trim();
  if (!title) err("No Title.", { fix: "title" });
  if (!isPost) {
  } else if (!desc) err("No Description: it shows in the lists and on Google.", { fix: "description" });
  else if (desc.length < 50) warn(`The description is short (${desc.length} characters). Around 100\u2013160 reads best on Google.`, "description", { fix: "description" });
  else if (desc.length > 170) warn(`The description is long (${desc.length} characters): Google cuts it after about 160.`, "description", { fix: "description" });
  const have = new Set(folderFiles);
  const used = /* @__PURE__ */ new Set();
  const need = (file, where, more = {}) => {
    if (!file) return;
    used.add(file);
    if (!have.has(file)) err(`${where}: "${file}" is not in the photo folder.`, { photo: file, missingPhoto: true, ...more });
  };
  const alt = (a, file, where, more = {}) => {
    if (!a || !a.trim()) err(`${where}: "${file}" has no alt text.`, { photo: file, ...more });
  };
  for (const s of findAll(body)) {
    const where = `<?! ${s.name} ?>`;
    const spot = { at: s.from, edit: true };
    if (known && !known.has(s.name)) {
      err(`${where}: the site has no shortcode called "${s.name}".`, spot);
      continue;
    }
    const layout = LAYOUTS.find((l) => l.id === s.name);
    if (s.name === "photo" || s.name === "wide") {
      const file = get(s.args, "src", 0) ?? "";
      if (!file) err(`${where}: no file name.`, spot);
      need(file, where, spot);
      alt(get(s.args, "alt", 1), file, where, spot);
      const side = get(s.args, "side");
      if (side && !["left", "right"].includes(side)) err(`${where}: side="${side}" should be left or right.`, spot);
      const size = get(s.args, "size");
      if (size && !["s", "m", "l", "small", "medium", "large"].includes(size)) err(`${where}: size="${size}" should be s, m or l.`, spot);
      if (s.name === "wide" && (size || side)) err(`${where}: wide is always full width; size= and side= are for photo.`, spot);
      if (side && ["boarding-pass", "postcard", "travel", "arrival"].includes(get(s.args, "frame") ?? "")) err(`${where}: a ${get(s.args, "frame")} is too wide to sit beside the text.`, spot);
    } else if (s.name === "moment") {
      if (!get(s.args, "title", 0)) err(`${where}: a moment needs a heading.`, spot);
      const file = get(s.args, "photo", 4);
      if (file) {
        need(file, where, spot);
        alt(get(s.args, "alt", 5), file, where, spot);
      }
      const look = get(s.args, "look", 6);
      if (look && !MOMENT_LOOKS.some(([id]) => id === look)) err(`${where}: look="${look}" should be polaroid, split, full or taped.`, spot);
      const asked = get(s.args, "frame", 8);
      if (asked) {
        const frame = MOODS2[asked] ?? asked;
        if (!MOMENT_FRAMES.includes(frame)) err(`${where}: a moment can't use frame="${asked}". It takes: ${MOMENT_FRAMES.join(", ")}.`, spot);
        else if (!file) err(`${where}: frame="${asked}" but no photo.`, spot);
        else if (MOMENT_WIDE.includes(frame) && (look === "split" || look === "taped")) err(`${where}: a ${frame} is too wide for look="${look}". Use polaroid or full, or leave look out.`, spot);
      }
    } else if (s.name === "story") {
      const steps = storySteps(s.content);
      if (!steps.length) err(`${where}: no steps. Start each with "@ file | alt".`, spot);
      for (const st of steps) {
        need(st.file, where, spot);
        alt(st.alt, st.file, where, spot);
      }
    } else if (layout) {
      const lines3 = photoLines(s.content);
      if (!lines3.length) err(`${where}: no photos. One "file | alt" a line.`, spot);
      for (const l of lines3) {
        need(l.file, where, spot);
        alt(l.alt, l.file, where, spot);
      }
      const [min, max] = COUNTS[s.name] ?? [1, 99];
      if (lines3.length && (lines3.length < min || lines3.length > max)) err(`${where}: takes ${min}${max < 99 ? ` to ${max}` : " or more"} photos, not ${lines3.length}.`);
    }
    if (layout) {
      const asked = get(s.args, "frame");
      if (asked) {
        const frame = MOODS2[asked] ?? asked;
        if (!layout.frames.includes(frame)) err(`${where}: can't use frame="${asked}". It takes: ${layout.frames.filter(Boolean).join(", ") || "no frame"}.`, spot);
      }
    }
  }
  const cover3 = String(fm.CoverPhoto ?? "");
  if (cover3) need(cover3, "CoverPhoto", { cover: true });
  for (const p of Array.isArray(fm.PilePhotos) ? fm.PilePhotos.map(String) : []) need(p, "PilePhotos");
  if (!cover3 && folderFiles.length) warn("No cover photo: the lists and share card will use the first photo in the post.", "no cover", { cover: true });
  for (const f of folderFiles) if (!used.has(f)) warn(`"${f}" is in the folder but not in the post. It still goes into the repo.`, "unused photo", { unused: f });
  if (links) checkLinks(body, links, err, warn);
  return out;
}
var IMAGE = /\.(jpe?g|png|webp|gif|heic)$/i;
function checkLinks(body, links, err, warn) {
  const text2 = body.replace(/```[\s\S]*?```|`[^`\n]*`/g, (m) => " ".repeat(m.length));
  for (const m of text2.matchAll(/(!?)\[\[([^\]|#]+)[^\]]*\]\]/g)) {
    const name = m[2].trim();
    if (m[1] && IMAGE.test(name)) err(`![[${name}]] is how Obsidian shows a photo; the site won't. Fix turns it into a photo in the post's folder.`, { embed: { name, from: m.index, to: m.index + m[0].length } });
    else err(`[[${name}]] is an Obsidian link: the site shows it as plain text. Write [words](/section/address) instead.`, { at: m.index });
  }
  const seen = /* @__PURE__ */ new Set();
  const one = (url, what, at) => {
    url = url.trim().replace(/^<|>$/g, "");
    if (!url) return err(`${what} with nothing in the ( ).`, { at });
    if (seen.has(url)) return;
    seen.add(url);
    if (/^(https?:)?\/\//i.test(url)) return;
    if (/^(mailto|tel|#)/i.test(url) || url.startsWith("#")) return;
    if (/\.md(#.*)?$/i.test(url)) return err(`(${url}) points at a note. On the site write the address: /tech/<name> or /bn/life/<name>.`, { at });
    if (!url.startsWith("/")) return;
    const state = links.site(url.replace(/[?#].*$/, ""));
    if (state === "missing") err(`(${url}): there's no such page on the site.`, { at });
    else if (state === "draft") warn(`(${url}) is still a draft: the link won't work until it's published.`, "links", { at });
  };
  for (const m of text2.matchAll(/(!?)\[[^\]\n]*\]\(([^)\s]*)(?:\s+"[^"]*")?\)/g)) one(m[2], m[1] ? "An image" : "A link", m.index);
  for (const m of text2.matchAll(/\b(?:href|src)="([^"]*)"/g)) one(m[1], "A link", m.index);
}
function outsideLinks(body) {
  const text2 = body.replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
  const found = /* @__PURE__ */ new Set();
  for (const m of text2.matchAll(/\]\((https?:\/\/[^)\s]+)/g)) found.add(m[1]);
  for (const m of text2.matchAll(/\b(?:href|url|link)="(https?:\/\/[^"]+)"/g)) found.add(m[1]);
  for (const m of text2.matchAll(/<(https?:\/\/[^>\s]+)>/g)) found.add(m[1]);
  return [...found];
}

// src/library.ts
var import_obsidian = require("obsidian");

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
var blob = (c, type, q3) => new Promise((ok, fail) => c.toBlob((b) => b ? ok(b) : fail(new Error("The phone couldn't encode the photo.")), type, q3));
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
    body = `<div class="hs-missing">${esc2(String(e))}</div>`;
  }
  const d = p.published;
  const date2 = d && !isNaN(+d) ? p.lang === "bn" ? `${r.digits(d.getDate())} ${BN[d.getMonth()]} ${r.digits(d.getFullYear())}` : `${d.getDate()} ${EN[d.getMonth()]} ${d.getFullYear()}` : "";
  const moments = body.includes(`class="leg `);
  return `<article class="sheet post post--${esc2(p.section)}${moments ? " post--moments" : ""}" lang="${p.lang}">
<aside class="sheet-margin"></aside>
<div class="sheet-main"><header class="post-head">
<p class="kicker"><span class="cat cat--${esc2(p.section)}">${esc2(r.T("sec." + p.section))}</span>${p.draft ? ` <span class="pill pill--draft">${esc2(r.T("post.draft"))}</span>` : ""}</p>
<h1>${esc2(p.title)}</h1>
${date2 ? `<p class="post-date"><time>${date2}</time></p>` : ""}
${p.description ? `<p class="post-desc">${esc2(p.description)}</p>` : ""}
</header>
<div class="prose">${body}</div></div></article>`;
}
function styleText(strings) {
  const css = (s) => '"' + [...s].map((c) => c === "\\" ? "\\\\" : c === '"' ? '\\"' : c === "<" ? "\\3c " : c === "\n" ? "\\a " : c).join("") + '"';
  return ":root{" + Object.entries(strings).filter(([k]) => k.startsWith("css.")).map(([k, v]) => `--t-${k.slice(4)}:${css(String(v))}`).join(";") + "}";
}
function paneError(el, e) {
  console.error("hasib site", e);
  el.createDiv({ cls: "hs-hint is-warn", text: `hasib site couldn't draw this: ${e?.message ?? e}` });
}

// src/library.ts
var LIBRARY = "hs-library";
var IMAGE2 = /\.(jpe?g|png|webp|gif)$/i;
var BIG = 3 * 1024 * 1024;
async function survey(plugin) {
  const root = plugin.path("photos") + "/";
  const items = /* @__PURE__ */ new Map();
  for (const f of plugin.app.vault.getFiles()) {
    if (!f.path.startsWith(root) || !IMAGE2.test(f.name)) continue;
    const folder = f.path.slice(root.length, f.path.length - f.name.length - 1);
    if (!folder || folder.includes("/")) continue;
    items.set(f.path, { file: f, folder, uses: [], noAlt: false, big: f.stat.size > BIG });
  }
  for (const post of plugin.app.vault.getMarkdownFiles()) {
    const p = plugin.post(post);
    if (!p) continue;
    const text2 = await plugin.app.vault.cachedRead(post);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian.parseYaml)(m[1]) ?? {} : {};
    } catch {
    }
    const folder = String(fm.Photos ?? post.basename);
    const prefix2 = `${root}${folder}/`;
    const mine = [...items.values()].filter((i) => i.file.path.startsWith(prefix2));
    if (!mine.length) continue;
    const lines3 = text2.split("\n");
    const title = String(fm.Title ?? post.basename);
    for (const item of mine) {
      const re = new RegExp(`(^|[\\s"'|,\\[(=])${item.file.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[\\s"'|,\\])/])`);
      const line = lines3.findIndex((l) => re.test(l));
      if (line >= 0) item.uses.push({ post, title, line });
    }
    const body = m ? text2.slice(m[0].length) : text2;
    for (const issue of check(fm, body, mine.map((i) => i.file.name), null, false)) {
      if (issue.photo && /alt text/.test(issue.text)) {
        const item = mine.find((i) => i.file.name === issue.photo);
        if (item) item.noAlt = true;
      }
    }
  }
  return [...items.values()];
}
var LibraryView = class extends import_obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.filter = "all";
    this.search = "";
    this.items = [];
    this.open = /* @__PURE__ */ new Set();
  }
  getViewType() {
    return LIBRARY;
  }
  getDisplayText() {
    return "Photos";
  }
  getIcon() {
    return "images";
  }
  async onOpen() {
    const soon = (0, import_obsidian.debounce)(() => void this.reload(), 1500, true);
    this.registerEvent(this.app.vault.on("create", soon));
    this.registerEvent(this.app.vault.on("delete", soon));
    this.registerEvent(this.app.vault.on("rename", soon));
    this.registerEvent(this.app.vault.on("modify", (f) => {
      if (f.path.startsWith(this.plugin.path("input/"))) soon();
    }));
    await this.reload();
  }
  async reload() {
    try {
      this.items = await survey(this.plugin);
      this.render();
    } catch (e) {
      paneError(this.contentEl, e);
    }
  }
  render() {
    const el = this.contentEl;
    el.empty();
    el.addClass("hs-lib");
    const count2 = (f) => this.items.filter((i) => this.passes(i, f)).length;
    const bar = el.createDiv("hs-dash-bar");
    for (const [k, label] of [["all", "All"], ["unused", "Not used"], ["alt", "No alt"], ["big", "Too big"]]) {
      const n = count2(k);
      const b = bar.createEl("button", { text: k === "all" ? `${label} ${n}` : `${label} ${n}`, cls: this.filter === k ? "is-on" : "" });
      if (k !== "all" && n) b.addClass("has-some");
      b.onclick = () => {
        this.filter = k;
        this.render();
      };
    }
    const find = el.createEl("input", { type: "search", cls: "hs-lib-search", attr: { placeholder: "Find a photo or a folder" } });
    find.value = this.search;
    find.oninput = () => {
      this.search = find.value.toLowerCase();
      this.drawFolders(list4);
    };
    const list4 = el.createDiv();
    this.drawFolders(list4);
  }
  passes(i, f = this.filter) {
    if (f === "unused" && i.uses.length) return false;
    if (f === "alt" && !i.noAlt) return false;
    if (f === "big" && !i.big) return false;
    return true;
  }
  drawFolders(list4) {
    list4.empty();
    const shown = this.items.filter((i) => this.passes(i) && (!this.search || i.file.path.toLowerCase().includes(this.search)));
    if (!shown.length) list4.createDiv({ cls: "hs-hint", text: this.filter === "all" ? "No photos yet." : "Nothing here: all good." });
    const folders = [...new Set(shown.map((i) => i.folder))].sort();
    for (const folder of folders) {
      const photos = shown.filter((i) => i.folder === folder).sort((a, b) => a.file.name.localeCompare(b.file.name));
      const box = list4.createEl("details", { cls: "hs-lib-folder" });
      box.open = this.filter !== "all" || !!this.search || this.open.has(folder) || folders.length === 1;
      box.ontoggle = () => {
        if (box.open) this.open.add(folder);
        else this.open.delete(folder);
      };
      const sum = box.createEl("summary");
      sum.createSpan({ text: folder });
      sum.createSpan({ cls: "hs-lib-count", text: String(photos.length) });
      const grid = box.createDiv("hs-choose");
      for (const item of photos) {
        const cell = grid.createDiv("hs-choose-cell");
        cell.createEl("img", { attr: { src: this.app.vault.getResourcePath(item.file), alt: "", loading: "lazy" } });
        const flags = cell.createDiv("hs-lib-flags");
        if (!item.uses.length) flags.createSpan({ cls: "is-warn", text: "not used" });
        if (item.noAlt) flags.createSpan({ cls: "is-error", text: "no alt" });
        if (item.big) flags.createSpan({ cls: "is-warn", text: mb(item.file.stat.size) });
        cell.createDiv({ cls: "hs-choose-name", text: item.file.name });
        cell.onclick = () => new PhotoInfo(this.plugin, item, () => void this.reload()).open();
      }
    }
  }
  static async open(plugin) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(LIBRARY)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: LIBRARY, active: true });
    }
    await workspace.revealLeaf(leaf);
  }
};
var mb = (n) => n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
var PhotoInfo = class extends import_obsidian.Modal {
  constructor(plugin, item, changed) {
    super(plugin.app);
    this.plugin = plugin;
    this.item = item;
    this.changed = changed;
  }
  onOpen() {
    const { item } = this;
    this.setTitle(item.file.name);
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    el.createEl("img", { cls: "hs-lib-big", attr: { src: this.app.vault.getResourcePath(item.file), alt: "" } });
    el.createDiv({ cls: "hs-hint", text: `photos/${item.folder} \xB7 ${mb(item.file.stat.size)}${item.big ? " \xB7 bigger than it needs to be" : ""}` });
    el.createEl("h4", { text: item.uses.length ? "Used in" : "Not used in any post" });
    const ul = el.createEl("ul", { cls: "hs-dash-list" });
    for (const u of item.uses) {
      const li = ul.createEl("li");
      li.createDiv({ cls: "hs-dash-title", text: u.title });
      li.createDiv({ cls: "hs-dash-meta", text: `${u.post.path} \xB7 line ${u.line + 1}${item.noAlt ? " \xB7 needs alt text" : ""}` });
      li.onclick = () => {
        this.close();
        void this.plugin.jumpTo(u.post, u.line);
      };
    }
    const actions = new import_obsidian.Setting(el);
    if (item.big && /^(jpe?g|png|webp)$/i.test(item.file.extension)) actions.addButton((b) => b.setButtonText("Make it smaller").setCta().onClick(() => this.shrink()));
    actions.addButton((b) => b.setButtonText("Rename").onClick(() => this.rename()));
    const editor = this.plugin.editorFor(item.folder);
    if (editor) actions.addButton((b) => b.setButtonText("Put in the open post").onClick(() => {
      this.close();
      this.plugin.placePhotos(editor, [item.file]);
    }));
    actions.addButton((b) => {
      b.setButtonText("Delete").setWarning().onClick(async () => {
        if (item.uses.length && !confirm(`${item.file.name} is used in ${item.uses.length} post(s). Delete it anyway? The posts will show it as missing.`)) return;
        await this.app.fileManager.trashFile(item.file);
        new import_obsidian.Notice(`${item.file.name} moved to the trash.`);
        this.close();
        this.changed();
      });
    });
  }
  /** Saves it again the way Add photos does: at most the longest side in the settings, as JPEG. */
  async shrink() {
    const { item } = this;
    const note2 = new import_obsidian.Notice("Making it smaller\u2026", 0);
    try {
      const raw = await this.app.vault.readBinary(item.file);
      const type = item.file.extension === "png" ? "image/png" : item.file.extension === "webp" ? "image/webp" : "image/jpeg";
      const out = await processPhoto(new File([raw], item.file.name, { type }), this.plugin.settings.maxSize, this.plugin.settings.quality);
      if (/^jpe?g$/i.test(item.file.extension)) {
        await this.app.vault.modifyBinary(item.file, out.data);
      } else {
        const name = `${item.file.basename}.jpg`;
        const to = `${item.file.parent.path}/${name}`;
        if (await this.app.vault.adapter.exists(to)) throw new Error(`${name} is already in the folder.`);
        await this.app.vault.createBinary(to, out.data);
        await this.retell(item.file.name, name);
        await this.app.fileManager.trashFile(item.file);
      }
      new import_obsidian.Notice(`${mb(item.file.stat.size)} \u2192 ${mb(out.data.byteLength)}`);
      this.close();
      this.changed();
    } catch (e) {
      new import_obsidian.Notice(`Couldn't: ${e.message}`);
    } finally {
      note2.hide();
    }
  }
  /** Changes a photo's name in every post that uses it. */
  async retell(old, name) {
    const re = new RegExp(`(^|[\\s"'|,\\[(=])${old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[\\s"'|,\\])/])`, "gm");
    for (const post of new Set(this.item.uses.map((u) => u.post))) await this.app.vault.process(post, (t) => t.replace(re, `$1${name}`));
  }
  /** A new name, changed in every post that uses it too. */
  rename() {
    const { item } = this;
    const ext = item.file.extension;
    const el = this.contentEl;
    el.empty();
    this.setTitle(`Rename ${item.file.name}`);
    let value = item.file.basename;
    new import_obsidian.Setting(el).setName("New name").setDesc("English, with dashes. The posts that use it are changed too.").addText((t) => {
      t.setValue(value).onChange((v) => value = v);
      window.setTimeout(() => t.inputEl.select(), 50);
    });
    new import_obsidian.Setting(el).addButton((b) => b.setButtonText("Rename").setCta().onClick(async () => {
      const name = `${slugify(value)}.${ext}`;
      if (!slugify(value)) return new import_obsidian.Notice("Use English letters.");
      if (name === item.file.name) return this.close();
      const to = `${item.file.parent.path}/${name}`;
      if (await this.app.vault.adapter.exists(to)) return new import_obsidian.Notice(`${name} is already in the folder.`);
      const old = item.file.name;
      await this.app.fileManager.renameFile(item.file, to);
      await this.retell(old, name);
      new import_obsidian.Notice(`Renamed to ${name}${item.uses.length ? `, in ${new Set(item.uses.map((u) => u.post)).size} post(s) too` : ""}.`);
      this.close();
      this.changed();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/series.ts
var import_obsidian2 = require("obsidian");
async function seriesNames(plugin) {
  const out = /* @__PURE__ */ new Set();
  try {
    const list4 = (0, import_obsidian2.parseYaml)(await plugin.app.vault.adapter.read(plugin.path("data/series.yml")));
    if (Array.isArray(list4)) {
      for (const s of list4) if (s?.name) out.add(String(s.name));
    }
  } catch {
  }
  for (const f of plugin.app.vault.getMarkdownFiles()) {
    const s = plugin.app.metadataCache.getFileCache(f)?.frontmatter?.Series;
    if (s && plugin.post(f)) out.add(String(s));
  }
  return [...out].sort((a, b) => a.localeCompare(b));
}
function parts(plugin, name, lang) {
  const out = [];
  for (const f of plugin.app.vault.getMarkdownFiles()) {
    const fm = plugin.app.metadataCache.getFileCache(f)?.frontmatter;
    const p = plugin.post(f);
    if (!p || p.lang !== lang || String(fm?.Series ?? "") !== name) continue;
    out.push({ file: f, title: String(fm?.Title ?? f.basename), part: Number(fm?.SeriesPart) || 0, lang });
  }
  return out.sort((a, b) => a.part - b.part || a.title.localeCompare(b.title));
}
var SeriesModal = class extends import_obsidian2.Modal {
  constructor(plugin, post) {
    super(plugin.app);
    this.plugin = plugin;
    this.post = post;
    this.all = [];
    this.name = "";
    this.fresh = "";
    this.about = "";
    this.part = 1;
  }
  async onOpen() {
    this.modalEl.addClass("hs-modal");
    this.all = await seriesNames(this.plugin);
    const fm = this.app.metadataCache.getFileCache(this.post.file)?.frontmatter;
    this.name = String(fm?.Series ?? "");
    this.part = Number(fm?.SeriesPart) || this.next(this.name);
    this.setTitle(this.name ? "This post's series" : "Add to a series");
    this.draw();
  }
  /** The part after the last one there is. */
  next(name) {
    if (!name) return 1;
    const list4 = parts(this.plugin, name, this.post.lang).filter((p) => p.file !== this.post.file);
    return list4.length ? Math.max(...list4.map((p) => p.part)) + 1 : 1;
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    const NEW = "\0new";
    new import_obsidian2.Setting(el).setName("Series").addDropdown((d) => {
      d.addOption("", "\u2014");
      for (const n of this.all) d.addOption(n, n);
      d.addOption(NEW, "+ A new series\u2026");
      d.setValue(this.fresh ? NEW : this.name).onChange((v) => {
        if (v === NEW) {
          this.fresh = " ";
          this.name = "";
          this.part = 1;
        } else {
          this.fresh = "";
          this.name = v;
          this.part = this.next(v);
        }
        this.draw();
      });
    });
    if (this.fresh) {
      new import_obsidian2.Setting(el).setName("Its name").setDesc("The same in both languages; it shows on the series page.").addText((t) => {
        t.setValue(this.fresh.trim()).onChange((v) => this.fresh = v || " ");
        window.setTimeout(() => t.inputEl.focus(), 50);
      });
      new import_obsidian2.Setting(el).setName(this.post.lang === "bn" ? "In one line (\u09AC\u09BE\u0982\u09B2\u09BE\u09AF\u09BC)" : "In one line").setDesc("What the series is about, for its card. Optional.").addTextArea((t) => t.setValue(this.about).onChange((v) => this.about = v));
    }
    const name = this.fresh ? this.fresh.trim() : this.name;
    if (name) {
      new import_obsidian2.Setting(el).setName("Part").addText((t) => {
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.setValue(String(this.part)).onChange((v) => {
          this.part = Math.max(1, parseInt(v) || 1);
          this.drawParts(list4, name);
        });
      });
      const list4 = el.createDiv();
      this.drawParts(list4, name);
    }
    const s = new import_obsidian2.Setting(el);
    if (this.app.metadataCache.getFileCache(this.post.file)?.frontmatter?.Series)
      s.addButton((b) => b.setButtonText("Take it out of the series").onClick(() => this.save(null)));
    s.addButton((b) => b.setButtonText("Save").setCta().onClick(() => this.save(name)));
  }
  /** The series as it will be, this post in its place. */
  drawParts(el, name) {
    el.empty();
    const others = this.fresh ? [] : parts(this.plugin, name, this.post.lang).filter((p) => p.file !== this.post.file);
    const fm = this.app.metadataCache.getFileCache(this.post.file)?.frontmatter;
    const me = { file: this.post.file, title: String(fm?.Title ?? this.post.file.basename), part: this.part, lang: this.post.lang };
    const all = [...others, me].sort((a, b) => a.part - b.part);
    const ol = el.createEl("ol", { cls: "hs-series" });
    for (const p of all) {
      const li = ol.createEl("li", { cls: p === me ? "is-me" : "" });
      li.createSpan({ cls: "hs-series-n", text: String(p.part) });
      li.createSpan({ text: p.title });
    }
    const clash = others.find((o) => o.part === this.part);
    if (clash) el.createDiv({ cls: "hs-hint is-warn", text: `"${clash.title}" is part ${this.part} too. Give one of them another number.` });
  }
  async save(name) {
    if (name === "") return new import_obsidian2.Notice("Choose a series, or make a new one.");
    await this.app.fileManager.processFrontMatter(this.post.file, (fm) => {
      if (name === null) {
        delete fm.Series;
        delete fm.SeriesPart;
      } else {
        fm.Series = name;
        fm.SeriesPart = this.part;
      }
    });
    if (name && this.fresh && !this.all.includes(name)) await this.describe(name);
    this.close();
    new import_obsidian2.Notice(name ? `Part ${this.part} of "${name}".` : "Not in a series any more.");
  }
  /** A new series gets its entry in data/series.yml, so its card has a line about it. */
  async describe(name) {
    const path = this.plugin.path("data/series.yml");
    const q3 = (s) => `"${s.trim().replace(/\s+/g, " ").replace(/"/g, "\u201D")}"`;
    const lines3 = [`- name: ${q3(name)}`];
    if (this.about.trim()) lines3.push(`  ${this.post.lang === "bn" ? "aboutBn" : "about"}: ${q3(this.about)}`);
    const text2 = await this.app.vault.adapter.exists(path) ? await this.app.vault.adapter.read(path) : "";
    await this.app.vault.adapter.write(path, text2.replace(/\n*$/, "\n") + lines3.join("\n") + "\n");
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/editor.ts
var import_state = require("@codemirror/state");
var import_view = require("@codemirror/view");
var import_obsidian3 = require("obsidian");

// src/liveblocks.ts
var LIVE_BLOCKS = /* @__PURE__ */ new Set([
  // photo layouts and moment (not catalog blocks)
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
  // writing
  "tldr",
  "timeline",
  "steps",
  "proscons",
  "stats",
  "receipt",
  "phone",
  "glossary",
  "flashcard",
  "ticket",
  "messages",
  "quote",
  "divider",
  // code & backend
  "endpoint",
  "http",
  "tests",
  "tree",
  "dbtable",
  "diff",
  "bench",
  "error",
  "commit",
  "adr",
  // research & AI (sparkline only reaches here standing alone; inline in a
  // sentence it keeps its chip, like everything else)
  "model",
  "results",
  "confusion",
  "sparkline",
  "chat",
  "prompt",
  "hypothesis",
  // objects
  "browser",
  "terminal",
  "spec",
  "folder",
  "poster",
  "lab",
  "paperpage",
  // media cards
  "movie",
  "book",
  "album",
  "podcast",
  "place",
  "certificate",
  "event",
  "app",
  "game",
  // social
  "social",
  "comments",
  // embeds (poster/facade only, never a live player)
  "yt",
  "spotify",
  "map",
  "pen",
  "figma",
  "frame",
  "video",
  "audio",
  "pdf",
  "repo",
  "linkcard"
]);
var isLiveBlock = (name) => LIVE_BLOCKS.has(name);
function standsAlone(text2, from, to) {
  const lineStart = text2.lastIndexOf("\n", from - 1) + 1;
  if (text2.slice(lineStart, from).trim()) return false;
  const lineEnd = text2.indexOf("\n", to);
  return !text2.slice(to, lineEnd < 0 ? void 0 : lineEnd).trim();
}
function quietRanges(text2) {
  const out = [];
  const fm = /^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/.exec(text2);
  if (fm) out.push({ from: 0, to: fm[0].length });
  let fence = null;
  let pos2 = 0;
  for (const line of text2.split("\n")) {
    const m = /^\s*(```+|~~~+)/.exec(line);
    if (m) {
      if (!fence) fence = { mark: m[1][0], from: pos2 };
      else if (m[1][0] === fence.mark) {
        out.push({ from: fence.from, to: pos2 + line.length });
        fence = null;
      }
    }
    pos2 += line.length + 1;
  }
  if (fence) out.push({ from: fence.from, to: text2.length });
  return out;
}
var inRanges = (ranges, at) => ranges.some((r) => at >= r.from && at < r.to);
function scopeSiteCss(css) {
  const scoped = css.replace(/:root(?=[\s,{:.[])/g, ":host").replace(/(?<![-\w.])html(\[[^\]]*\])?(?![-\w])/g, (_m, attr3) => attr3 ? `:host(${attr3})` : ":host").replace(/(?<!\()\[(data-(?:theme|section)="[^"]*")\]/g, ":host([$1])").replace(/(?<![-\w.])body(?![-\w])/g, ".hs-live-root");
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
function allFontCss(fontsCss, resourcePath) {
  const rules = [];
  for (const block2 of fontsCss.match(/@font-face\s*\{[^}]*\}/g) ?? []) {
    let missing = false;
    const rule = block2.replace(/url\((["']?)\/([^)"']+)\1\)/g, (_m, _q, sitePath) => {
      const url = resourcePath(sitePath);
      if (!url) {
        missing = true;
        return "url()";
      }
      return `url("${url.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
    });
    if (!missing) rules.push(rule);
  }
  return rules.join("\n");
}

// src/editor.ts
var PHOTO_LAYOUTS = /* @__PURE__ */ new Set(["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"]);
var TAG2 = /<\?!(\/?)\s*([a-z][a-z-]*)((?:"[^"]*"|[^"?]|\?(?!>))*)\?>/g;
var PHOTO_ARG = /(?:^|\s)(?:photo=)?"?([\w.-]+\.(?:jpe?g|png|webp|gif))"?/i;
var PHOTO_LINE = /^(@ )?([\w.-]+\.(?:jpe?g|png|webp|gif))\s*(\||$)/i;
var refreshLiveBlocks = import_state.StateEffect.define();
var heights = /* @__PURE__ */ new Map();
var LiveBlock = class extends import_view.WidgetType {
  constructor(at, key, live, edit2) {
    super();
    this.at = at;
    this.key = key;
    this.live = live;
    this.edit = edit2;
  }
  eq(other2) {
    return other2.key === this.key && other2.at === this.at;
  }
  get estimatedHeight() {
    return heights.get(this.key) ?? -1;
  }
  toDOM(view) {
    try {
      return this.build(view);
    } catch (e) {
      console.error("hasib site: live block widget", e);
      const host2 = document.createElement("div");
      host2.className = "hs-live-block hs-missing";
      host2.textContent = "Block \u2014 tap to change it";
      this.wireTap(host2, view);
      return host2;
    }
  }
  build(view) {
    const host2 = document.createElement("div");
    host2.className = "hs-live-block";
    host2.setAttribute("lang", this.live.lang);
    host2.setAttribute("data-theme", this.live.theme);
    host2.setAttribute("data-section", this.live.section);
    host2.title = "Tap to change it";
    const wrap2 = document.createElement("div");
    wrap2.className = "hs-live-root";
    wrap2.innerHTML = `${this.live.icons}<div class="prose">${this.live.html}</div>`;
    for (const img of Array.from(wrap2.querySelectorAll("img"))) {
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
    }
    let root = null;
    try {
      root = host2.attachShadow({ mode: "open" });
    } catch {
      root = null;
    }
    if (root) {
      let adopted = false;
      if (typeof this.live.sheet !== "string") {
        try {
          root.adoptedStyleSheets = [this.live.sheet];
          adopted = true;
        } catch {
          adopted = false;
        }
      }
      if (!adopted) {
        const style = document.createElement("style");
        try {
          style.textContent = typeof this.live.sheet === "string" ? this.live.sheet : Array.from(this.live.sheet.cssRules).map((r) => r.cssText).join("\n");
        } catch {
          style.textContent = "";
        }
        root.appendChild(style);
      }
      root.appendChild(wrap2);
    } else {
      host2.appendChild(wrap2);
    }
    this.wireTap(host2, view);
    requestAnimationFrame(() => {
      if (host2.isConnected && host2.offsetHeight) heights.set(this.key, host2.offsetHeight);
    });
    return host2;
  }
  wireTap(host2, view) {
    let down = null;
    host2.addEventListener("touchstart", (e) => {
      const t = e.changedTouches[0];
      down = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    host2.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0];
      const tap = down && Math.hypot(t.clientX - down.x, t.clientY - down.y) <= 24;
      down = null;
      if (tap) {
        e.preventDefault();
        e.stopPropagation();
        this.edit(view, this.at);
      }
    });
    host2.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    host2.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.edit(view, this.at);
    });
  }
  ignoreEvent() {
    return true;
  }
};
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
var parsed = /* @__PURE__ */ new WeakMap();
function parse(state) {
  let hit = parsed.get(state.doc);
  if (!hit) {
    const text2 = state.doc.toString();
    hit = { text: text2, codes: findAll(text2), quiet: quietRanges(text2) };
    parsed.set(state.doc, hit);
  }
  return hit;
}
function liveDecorations(state, edit2, host2) {
  try {
    const file = state.field(import_obsidian3.editorInfoField, false)?.file ?? null;
    const livePreview = state.field(import_obsidian3.editorLivePreviewField, false) ?? false;
    if (!host2.enabled() || !livePreview || !file) return import_view.Decoration.none;
    const { text: text2, codes, quiet } = parse(state);
    const moments = codes.filter((s) => s.name === "moment");
    const looks = looksFor(moments.map((s) => {
      const frame = get(s.args, "frame", 8)?.trim().toLowerCase();
      return { look: get(s.args, "look", 6)?.toLowerCase() ?? null, wide: !!frame && MOMENT_WIDE.includes(frame) };
    }), file.basename);
    const lookOf = new Map(moments.map((s, i) => [s.from, looks[i]]));
    const ranges = [];
    for (const s of codes) {
      if (!isLiveBlock(s.name) || inRanges(quiet, s.from) || !standsAlone(text2, s.from, s.to)) continue;
      try {
        const rendered = host2.render(file, s, lookOf.get(s.from) ?? null);
        if (!rendered) continue;
        const key = `${file.path}|${rendered.version}|${rendered.theme}|${text2.slice(s.from, s.to)}`;
        ranges.push(import_view.Decoration.replace({ widget: new LiveBlock(s.from, key, rendered, edit2), block: true }).range(s.from, s.to));
      } catch (e) {
        console.error("hasib site: live block render", e);
      }
    }
    return import_view.Decoration.set(ranges, true);
  } catch (e) {
    console.error("hasib site: live blocks", e);
    return import_view.Decoration.none;
  }
}
function chipDecorations(view, resolve, edit2, live) {
  try {
    const file = view.state.field(import_obsidian3.editorInfoField, false)?.file ?? null;
    const drawn = [];
    live.between(0, view.state.doc.length, (from, to) => {
      drawn.push({ from, to });
    });
    const isDrawn = (at) => drawn.some((d) => at >= d.from && at < d.to);
    const all = [];
    const thumb = (photo) => {
      const src = resolve(file, photo);
      return src ? import_view.Decoration.widget({ widget: new Thumb(src), side: 1 }) : null;
    };
    for (const { from, to } of view.visibleRanges) {
      let pos2 = from;
      while (pos2 <= to) {
        const line = view.state.doc.lineAt(pos2);
        const text2 = line.text;
        const found = [];
        const row = PHOTO_LINE.exec(text2);
        if (row && !isDrawn(line.from)) {
          const t = thumb(row[2]);
          const start = line.from + (row[1]?.length ?? 0);
          if (t) found.push({ from: start, to: start, deco: t });
          found.push({ from: start, to: start + row[2].length, deco: import_view.Decoration.mark({ class: "hs-file" }) });
        }
        TAG2.lastIndex = 0;
        let m;
        while (m = TAG2.exec(text2)) {
          const a = line.from + m.index, z = a + m[0].length;
          if (isDrawn(a)) continue;
          const k = kind(m[2]);
          const nameAt = a + m[0].indexOf(m[2], 3);
          found.push({ from: a, to: z, deco: import_view.Decoration.mark({ class: `hs-sc hs-sc--${k}${m[1] ? " hs-sc--close" : ""}` }) });
          found.push({ from: nameAt, to: nameAt + m[2].length, deco: import_view.Decoration.mark({ class: "hs-sc-name" }) });
          if (!m[1]) found.push({ from: z, to: z, deco: import_view.Decoration.widget({ widget: new EditButton(a, edit2), side: 2 }) });
          if (!m[1] && (k === "photo" || k === "moment")) {
            const p = PHOTO_ARG.exec(m[3]);
            const t = p ? thumb(p[1]) : null;
            if (t) found.push({ from: z, to: z, deco: t });
          }
        }
        for (const f of found) all.push(f.deco.range(f.from, f.to));
        pos2 = line.to + 1;
      }
    }
    return import_view.Decoration.set(all, true);
  } catch (e) {
    console.error("hasib site: shortcode chips", e);
    return import_view.Decoration.none;
  }
}
function shortcodeHighlighter(resolve, edit2, host2) {
  const liveField = import_state.StateField.define({
    create: (state) => liveDecorations(state, edit2, host2),
    update: (value, tr) => {
      const fileOf = (state) => state.field(import_obsidian3.editorInfoField, false)?.file?.path ?? null;
      const previewOf = (state) => state.field(import_obsidian3.editorLivePreviewField, false) ?? false;
      if (tr.docChanged || fileOf(tr.startState) !== fileOf(tr.state) || previewOf(tr.startState) !== previewOf(tr.state) || tr.effects.some((e) => e.is(refreshLiveBlocks))) {
        return liveDecorations(tr.state, edit2, host2);
      }
      return value;
    },
    provide: (field2) => [
      import_view.EditorView.decorations.from(field2),
      // The cursor steps over a drawn block whole, and backspace takes it
      // whole, the way Obsidian treats its own embeds. Tap to change it;
      // source mode shows the text.
      import_view.EditorView.atomicRanges.of((view) => view.state.field(field2, false) ?? import_view.Decoration.none)
    ]
  });
  const chips = import_view.ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = chipDecorations(view, resolve, edit2, view.state.field(liveField, false) ?? import_view.Decoration.none);
      }
      update(u) {
        if (u.docChanged || u.viewportChanged || u.startState.field(liveField, false) !== u.state.field(liveField, false) || u.transactions.some((t) => t.effects.some((e) => e.is(refreshLiveBlocks)))) {
          this.decorations = chipDecorations(u.view, resolve, edit2, u.state.field(liveField, false) ?? import_view.Decoration.none);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
  return [liveField, chips];
}

// src/preview.ts
var import_obsidian4 = require("obsidian");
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
var PHONE_W = 390;
var PC_W = 1200;
var PreviewView = class _PreviewView extends import_obsidian4.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.file = null;
    this.ready = null;
    this.photos = /* @__PURE__ */ new Map();
    this.strings = {};
    /** PC width (scaled down to fit the pane) instead of phone width. */
    this.pc = false;
    this.lang = "";
    /** The line the post's body starts on (after the front matter), for matching preview and editor lines. */
    this.bodyStart = 0;
    this.lastLine = -1;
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
    const button = (icon3, label, run) => {
      const b = bar.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label } });
      (0, import_obsidian4.setIcon)(b, icon3);
      b.onclick = () => run(b);
      return b;
    };
    if (import_obsidian4.Platform.isMobile) button("pencil", "Back to the note", () => {
      if (this.file) void this.plugin.jumpTo(this.file, this.visibleLine());
    });
    this.pc = this.plugin.settings.previewPc ?? !import_obsidian4.Platform.isMobile;
    button(this.pc ? "smartphone" : "monitor", this.pc ? "Phone width" : "PC width", (b) => {
      this.pc = !this.pc;
      this.plugin.settings.previewPc = this.pc;
      void this.plugin.saveSettings();
      (0, import_obsidian4.setIcon)(b, this.pc ? "smartphone" : "monitor");
      b.setAttr("aria-label", this.pc ? "Phone width" : "PC width");
      this.layout();
      if (this.file && this.lastLine >= 0) this.follow(this.file, this.lastLine, false);
    });
    const icons = { auto: "sun-moon", light: "sun", dark: "moon" };
    button(icons.auto, "Light or dark: as Obsidian", (b) => {
      this.theme = this.theme === "auto" ? "light" : this.theme === "light" ? "dark" : "auto";
      (0, import_obsidian4.setIcon)(b, icons[this.theme]);
      b.setAttr("aria-label", this.theme === "auto" ? "Light or dark: as Obsidian" : this.theme === "light" ? "Light" : "Dark");
      this.applyTheme();
    });
    button("refresh-cw", "Reload (after changing the site's CSS)", () => {
      this.ready = null;
      this.photos.clear();
      this.strings = {};
      void this.update();
    });
    this.stage = this.contentEl.createDiv("hs-preview-stage");
    this.frame = this.stage.createEl("iframe", { cls: "hs-preview-frame" });
    this.layout();
    const ro = new ResizeObserver(() => this.layout());
    ro.observe(this.stage);
    this.register(() => ro.disconnect());
    const soon = (0, import_obsidian4.debounce)(() => void this.update(), 450, true);
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian4.MarkdownView && this.plugin.post(leaf.view.file)) {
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
    const active = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView)?.file ?? this.plugin.lastPost;
    if (active && this.plugin.post(active)) this.file = active;
    await this.update();
  }
  /** Follow a post opened from somewhere else (the command, the menu). */
  show(file) {
    this.file = file;
    void this.update();
  }
  /**
   * Size the frame to the width it pretends to be. PC width renders at
   * 1200px inside the iframe (so columns, wide blocks and margins lay out
   * as on a computer) and scales down to fit the pane; the frame's height
   * grows by the same factor, so scrolling covers the whole post. Inside
   * the iframe nothing changes — its own coordinates, scroll and the
   * double-tap line jump all work as before. A pane wider than 1200px
   * (desktop Obsidian) just gets its natural width, unscaled.
   */
  layout() {
    if (!this.stage || !this.frame) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    if (!w || !h) return;
    const target = this.pc ? Math.max(PC_W, w) : Math.min(PHONE_W, w);
    const scale = Math.min(1, w / target);
    const st = this.frame.style;
    st.width = `${target}px`;
    st.height = `${h / scale}px`;
    st.left = `${Math.max(0, (w - target * scale) / 2)}px`;
    st.transform = scale < 1 ? `scale(${scale})` : "";
  }
  dark() {
    return this.theme === "auto" ? document.body.hasClass("theme-dark") : this.theme === "dark";
  }
  applyTheme() {
    this.frame.contentDocument?.documentElement.setAttribute("data-theme", this.dark() ? "dark" : "light");
  }
  async read(path) {
    const p = (0, import_obsidian4.normalizePath)(path);
    return await this.app.vault.adapter.exists(p) ? this.app.vault.adapter.read(p) : null;
  }
  /** The shell: the site's CSS (fonts pointing into the vault) and icons. */
  async loadShell(lang) {
    const path = (p) => this.plugin.path(p);
    const site = await this.read(path("output/css/site.css")) ?? await this.read(`${this.plugin.manifest.dir}/site.css`) ?? "";
    const fonts = await this.plugin.siteFonts();
    const blocks = await this.read(path("input/css/blocks.css")) ?? "";
    const icons = await this.plugin.siteIcons();
    const strings = await this.stringsFor(lang);
    const html2 = shell(fonts + "\n" + site + "\n" + blocks + "\n" + styleText(strings), icons);
    await new Promise((done) => {
      this.frame.onload = () => done();
      this.frame.srcdoc = html2;
    });
    this.frame.contentDocument?.addEventListener("dblclick", (e) => {
      const el = e.target.closest("[data-line]");
      if (el && this.file) void this.plugin.jumpTo(this.file, +el.getAttribute("data-line") + this.bodyStart);
    });
  }
  async stringsFor(lang) {
    if (!this.strings[lang]) {
      try {
        this.strings[lang] = (0, import_obsidian4.parseYaml)(await this.read(this.plugin.path(`data/strings/${lang}.yml`)) ?? "") ?? {};
      } catch {
        this.strings[lang] = {};
      }
    }
    return this.strings[lang];
  }
  /** A photo's shape and colour, read once per file version. */
  async photo(folder, name) {
    const f = this.app.vault.getAbstractFileByPath(`${folder}/${name}`);
    if (!(f instanceof import_obsidian4.TFile)) {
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
    this.contentEl.querySelector(".hs-preview-error")?.remove();
    try {
      await this.draw();
    } catch (e) {
      console.error("hasib site preview", e);
      this.contentEl.insertAfter?.(createDiv({ cls: "hs-preview-error hs-hint is-warn", text: `The preview couldn't draw this: ${e?.message ?? e}` }), this.contentEl.querySelector(".hs-preview-bar"));
    }
  }
  async draw() {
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
      fm = m ? (0, import_obsidian4.parseYaml)(m[1]) ?? {} : {};
    } catch {
    }
    const body = m ? text2.slice(m[0].length) : text2;
    this.bodyStart = m ? (m[0].match(/\n/g) ?? []).length : 0;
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
      draft: !!fm.Draft,
      author: this.plugin.author,
      seed: file.basename
    });
    const doc = this.frame.contentDocument;
    if (!doc) return;
    doc.documentElement.lang = post.lang;
    doc.documentElement.dataset.section = post.section;
    this.applyTheme();
    doc.getElementById("main").innerHTML = html2;
    if (this.lastLine >= 0) this.follow(file, this.lastLine, false);
  }
  /** The note's line for what's at the top of the preview now. */
  visibleLine() {
    const doc = this.frame.contentDocument;
    if (!doc) return 0;
    let line = 0;
    for (const el of Array.from(doc.querySelectorAll("[data-line]"))) {
      if (el.getBoundingClientRect().top > 40) break;
      line = +el.dataset.line;
    }
    return line + this.bodyStart;
  }
  /** Scrolls the preview to what the cursor is on, unless it's already in view. */
  follow(file, line, smooth = true) {
    if (file !== this.file) return;
    this.lastLine = line;
    const doc = this.frame.contentDocument, win = this.frame.contentWindow;
    if (!doc || !win) return;
    const target = line - this.bodyStart;
    let best = null;
    for (const el of Array.from(doc.querySelectorAll("[data-line]"))) {
      if (+el.dataset.line <= target) best = el;
      else break;
    }
    if (!best) {
      if (target < 0) win.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      return;
    }
    const top = best.getBoundingClientRect().top;
    if (top > win.innerHeight * 0.12 && top < win.innerHeight * 0.7) return;
    win.scrollTo({ top: Math.max(0, top + win.scrollY - win.innerHeight * 0.25), behavior: smooth ? "smooth" : "auto" });
  }
  static async open(plugin, file) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(PREVIEW)[0];
    if (!leaf) {
      leaf = import_obsidian4.Platform.isMobile ? workspace.getLeaf("tab") : workspace.getLeaf("split", "vertical");
      await leaf.setViewState({ type: PREVIEW, active: true });
    }
    await workspace.revealLeaf(leaf);
    if (file && leaf.view instanceof _PreviewView) leaf.view.show(file);
  }
};

// src/dashboard.ts
var import_obsidian5 = require("obsidian");
var DASHBOARD = "hs-dashboard";
var DashboardView = class extends import_obsidian5.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.filter = "all";
    this.busy = false;
  }
  getViewType() {
    return DASHBOARD;
  }
  getDisplayText() {
    return "Posts";
  }
  getIcon() {
    return "layout-list";
  }
  async onOpen() {
    const soon = (0, import_obsidian5.debounce)(() => void this.draw(), 1500, true);
    this.registerEvent(this.app.vault.on("modify", (f) => {
      if (f.path.startsWith(this.plugin.path("input/"))) soon();
    }));
    this.registerEvent(this.app.vault.on("create", soon));
    this.registerEvent(this.app.vault.on("delete", soon));
    this.registerEvent(this.app.vault.on("rename", soon));
    await this.draw();
  }
  /** Every tech and life post, English and Bangla. */
  posts() {
    return this.app.vault.getMarkdownFiles().filter((f) => {
      const p = this.plugin.post(f);
      return p && ["tech", "life"].includes(p.section) && !f.name.startsWith("_");
    });
  }
  async row(file, keys) {
    const post = this.plugin.post(file);
    const text2 = await this.app.vault.cachedRead(file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian5.parseYaml)(m[1]) ?? {} : {};
    } catch {
    }
    const body = m ? text2.slice(m[0].length) : text2;
    const issues = check(fm, body, this.plugin.photosIn({ ...post, folder: String(fm.Photos ?? post.folder) }).map((f) => f.name), await this.plugin.knownShortcodes(), true, this.plugin.links());
    const warnings = [...new Set(issues.filter((i) => i.level === "warn").map((i) => i.tag ?? "check"))];
    return {
      file,
      lang: post.lang,
      section: post.section,
      title: String(fm.Title ?? file.basename),
      published: String(fm.Published ?? ""),
      draft: !!fm.Draft,
      pinned: !!fm.Pinned,
      errors: issues.filter((i) => i.level === "error").length + (m ? 0 : 1),
      warnings,
      translated: !!fm.Translation && keys.has(`${fm.Translation}|${post.lang === "bn" ? "en" : "bn"}`),
      series: fm.Series ? `${fm.Series}${fm.SeriesPart ? ` \xB7 ${fm.SeriesPart}` : ""}` : ""
    };
  }
  async draw() {
    if (this.busy) return;
    this.busy = true;
    try {
      const files = this.posts();
      const keys = /* @__PURE__ */ new Set();
      for (const f of files) {
        const t = this.app.metadataCache.getFileCache(f)?.frontmatter?.Translation;
        if (t) keys.add(`${t}|${this.plugin.post(f).lang}`);
      }
      const rows = await Promise.all(files.map((f) => this.row(f, keys)));
      rows.sort((a, b) => b.published.localeCompare(a.published));
      this.render(rows);
    } catch (e) {
      paneError(this.contentEl, e);
    } finally {
      this.busy = false;
    }
  }
  render(rows) {
    const el = this.contentEl;
    el.empty();
    el.addClass("hs-dash");
    const bar = el.createDiv("hs-dash-bar");
    const work = rows.filter((r) => r.errors || r.warnings.length).length;
    for (const [k, label] of [["all", "All"], ["bn", "\u09AC\u09BE\u0982\u09B2\u09BE"], ["en", "English"], ["work", `Needs work ${work}`]]) {
      const b = bar.createEl("button", { text: label, cls: this.filter === k ? "is-on" : "" });
      b.onclick = () => {
        this.filter = k;
        this.render(rows);
      };
    }
    bar.createEl("button", { text: "+ New post" }).onclick = () => this.plugin.newPost();
    const shown = rows.filter((r) => this.filter === "all" || (this.filter === "work" ? r.errors || r.warnings.length : r.lang === this.filter));
    for (const [title, list4] of [["Drafts", shown.filter((r) => r.draft)], ["Published", shown.filter((r) => !r.draft)]]) {
      el.createEl("h4", { text: `${title} (${list4.length})` });
      if (!list4.length) el.createDiv({ cls: "hs-hint", text: title === "Drafts" ? "No drafts." : "Nothing published yet." });
      const ul = el.createEl("ul", { cls: "hs-dash-list" });
      for (const r of list4) {
        const li = ul.createEl("li");
        li.onclick = () => void this.app.workspace.getLeaf(false).openFile(r.file);
        const top = li.createDiv("hs-dash-top");
        top.createSpan({ cls: "hs-dash-title", text: r.title });
        const meta2 = li.createDiv("hs-dash-meta");
        meta2.createSpan({ cls: `hs-tag is-${r.section}`, text: `${r.lang === "bn" ? "\u09AC\u09BE\u0982\u09B2\u09BE" : "EN"} \xB7 ${r.section}` });
        if (r.published) meta2.createSpan({ text: r.published });
        if (r.pinned) meta2.createSpan({ cls: "hs-tag", text: "\u{1F4CC} pinned" });
        if (r.series) meta2.createSpan({ cls: "hs-tag", text: `\u25A4 ${r.series}` });
        meta2.createSpan({ cls: "hs-tag" + (r.translated ? " is-ok" : ""), text: r.translated ? "translated" : "no translation" });
        if (r.errors) meta2.createSpan({ cls: "hs-tag is-error", text: `${r.errors} to fix` });
        for (const w of r.warnings) meta2.createSpan({ cls: "hs-tag is-warn", text: w });
        if (!r.errors && !r.warnings.length) meta2.createSpan({ cls: "hs-tag is-ok", text: "\u2713 ready" });
      }
    }
  }
  static async open(plugin) {
    const { workspace } = plugin.app;
    let leaf = workspace.getLeavesOfType(DASHBOARD)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: DASHBOARD, active: true });
    }
    await workspace.revealLeaf(leaf);
  }
};

// src/sync.ts
var import_obsidian6 = require("obsidian");
var commands = (app) => app.commands;
function gitCommand(app, kind2) {
  const all = Object.values(commands(app).commands).filter((c) => c.id.startsWith("obsidian-git:"));
  const name = (c) => c.name.replace(/^[^:]*:\s*/, "").toLowerCase();
  if (kind2 === "pull") return all.find((c) => name(c) === "pull")?.id ?? null;
  const sync = all.find((c) => name(c) === "commit-and-sync") ?? all.find((c) => name(c) === "create backup") ?? all.find((c) => /commit.*(sync|push)/.test(name(c)) && !/close|message|specific|staged/.test(name(c))) ?? all.find((c) => name(c) === "push");
  return sync?.id ?? null;
}
function runGit(app, kind2, quiet = false) {
  const id = gitCommand(app, kind2);
  if (!id) {
    if (!quiet) new import_obsidian6.Notice("The Git plugin isn't on. Settings \u2192 Community plugins \u2192 Git.");
    return false;
  }
  commands(app).executeCommandById(id);
  return true;
}
async function repoFromGit(app, root) {
  try {
    const config = await app.vault.adapter.read((root ? root + "/" : "") + ".git/config");
    const m = /\[remote "origin"\][^[]*?url\s*=\s*(\S+)/.exec(config);
    const r = m && /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?$/.exec(m[1]);
    return r ? r[1] : null;
  } catch {
    return null;
  }
}
async function latestRun(repo, token) {
  const res = await (0, import_obsidian6.requestUrl)({
    url: `https://api.github.com/repos/${repo}/actions/runs?branch=master&per_page=1`,
    headers: { Accept: "application/vnd.github+json", ...token ? { Authorization: `Bearer ${token}` } : {} },
    throw: false
  });
  if (res.status !== 200) throw new Error(res.status === 404 ? "GitHub can't see the repo: it may be private, so add a token in the settings." : `GitHub said ${res.status}.`);
  const run = res.json.workflow_runs?.[0];
  return run ? { status: run.status, conclusion: run.conclusion, url: run.html_url, created: Date.parse(run.created_at) } : null;
}
var DeployWatch = class {
  constructor(bar, repo, token, register) {
    this.bar = bar;
    this.repo = repo;
    this.token = token;
    this.register = register;
    this.timer = null;
    bar.addClass("hs-deploy");
    bar.hide();
  }
  set(text2, cls, open) {
    this.bar.show();
    this.bar.setText(text2);
    this.bar.className = `status-bar-item hs-deploy ${cls}`;
    this.bar.onclick = open ? () => window.open(open) : null;
    this.bar.setAttr("aria-label", open ? "Tap to open" : "");
  }
  /** Watches the run started at or after `since` (ms). `then` is the post's address on the site. */
  async watch(since, then) {
    if (this.timer !== null) window.clearInterval(this.timer);
    const repo = await this.repo();
    if (!repo) return new import_obsidian6.Notice("Can't tell which GitHub repo this is (no .git/config). Set it in the plugin's settings.");
    this.set("Deploy: waiting for GitHub\u2026", "is-wait");
    const started = Date.now();
    const tick = async () => {
      try {
        const run = await latestRun(repo, this.token());
        if (!run || run.created < since - 9e4) {
          if (Date.now() - started > 3 * 6e4) {
            this.set("Deploy: no run started", "is-fail");
            this.stop();
          }
          return;
        }
        if (run.status !== "completed") return this.set("Deploy: building\u2026", "is-wait", run.url);
        this.stop();
        if (run.conclusion === "success") {
          this.set(then ? "Deploy: live \u2713 (tap to open)" : "Deploy: live \u2713", "is-ok", then);
          new import_obsidian6.Notice(then ? "The site is updated. Tap the status bar to open the post." : "The site is updated.");
        } else {
          this.set(`Deploy: ${run.conclusion ?? "failed"} \u2717 (tap for why)`, "is-fail", run.url);
          new import_obsidian6.Notice("The site's build failed. Tap the status bar to see why on GitHub.", 1e4);
        }
      } catch (e) {
        this.set("Deploy: can't reach GitHub", "is-fail");
        this.stop();
        new import_obsidian6.Notice(String(e.message ?? e));
      }
      if (Date.now() - started > 20 * 6e4) this.stop();
    };
    this.timer = window.setInterval(tick, 15e3);
    this.register(this.timer);
    window.setTimeout(tick, 8e3);
  }
  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }
};

// src/github.ts
var import_obsidian7 = require("obsidian");

// src/githubsync.ts
function planPublish(local, remote, photoDir) {
  const remoteBlobs = new Map(remote.filter((e) => e.type === "blob").map((e) => [e.path, e.sha]));
  const plan = { upload: [], remove: [], unchanged: [] };
  for (const f of local) {
    if (remoteBlobs.get(f.path) === f.sha) plan.unchanged.push(f.path);
    else plan.upload.push(f);
  }
  const prefix2 = photoDir.replace(/\/+$/, "") + "/";
  const localPaths = new Set(local.map((f) => f.path));
  for (const path of remoteBlobs.keys()) {
    if (path.startsWith(prefix2) && !path.slice(prefix2.length).includes("/") && !localPaths.has(path)) {
      plan.remove.push(path);
    }
  }
  plan.remove.sort();
  return plan;
}
var PULL_DIRS = ["input", "photos", "data"];
var PULL_PLUGIN_FILES = [
  ".obsidian/plugins/hasib-site/main.js",
  ".obsidian/plugins/hasib-site/styles.css",
  ".obsidian/plugins/hasib-site/manifest.json"
];
function inPullScope(path) {
  return PULL_PLUGIN_FILES.includes(path) || PULL_DIRS.some((d) => path.startsWith(d + "/"));
}
var RESET_SKIP_DIRS = ["output", "cache", "node_modules", "bin", "obj", ".og-cache", ".img-cache"];
function inResetScope(path) {
  if (PULL_PLUGIN_FILES.includes(path)) return true;
  const top = path.split("/")[0];
  if (top === ".git" || top === ".obsidian") return false;
  if (RESET_SKIP_DIRS.includes(top)) return false;
  return true;
}
function planPull(local, remote) {
  return planDownload(local, remote, inPullScope);
}
function planReset(local, remote) {
  return planDownload(local, remote, inResetScope);
}
function planDownload(local, remote, inScope) {
  const remoteBlobs = new Map(
    remote.filter((e) => e.type === "blob" && inScope(e.path)).map((e) => [e.path, e.sha])
  );
  const localBlobs = new Map(
    local.filter((f) => inScope(f.path)).map((f) => [f.path, f.sha])
  );
  const plan = { download: [], remove: [], unchanged: [] };
  for (const [path, sha] of [...remoteBlobs].sort(([a], [b]) => a.localeCompare(b))) {
    const here = localBlobs.get(path);
    if (here === sha) plan.unchanged.push(path);
    else plan.download.push({ path, sha, kind: here === void 0 ? "new" : "changed" });
  }
  for (const path of localBlobs.keys()) {
    if (!remoteBlobs.has(path)) plan.remove.push(path);
  }
  plan.remove.sort();
  return plan;
}
function blobBytes(data) {
  const head = new TextEncoder().encode(`blob ${data.byteLength}\0`);
  const out = new Uint8Array(head.length + data.byteLength);
  out.set(head);
  out.set(new Uint8Array(data), head.length);
  return out;
}
async function blobSha(data) {
  const digest = await crypto.subtle.digest("SHA-1", blobBytes(data));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function parseRepo(repo) {
  const m = /^([\w.-]+)\/([\w.-]+)$/.exec(repo.trim().replace(/\.git$/, ""));
  return m ? { owner: m[1], name: m[2] } : null;
}

// src/github.ts
var BRANCH = "master";
var GithubError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
async function api(token, method, path, body) {
  let res;
  try {
    res = await (0, import_obsidian7.requestUrl)({
      url: `https://api.github.com${path}`,
      method,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...body !== void 0 ? { "Content-Type": "application/json" } : {}
      },
      body: body !== void 0 ? JSON.stringify(body) : void 0,
      throw: false
    });
  } catch {
    throw new GithubError(0, "Can't reach GitHub. Check the connection and try again.");
  }
  if (res.status >= 200 && res.status < 300) return res.json;
  const said = res.json?.message ?? "";
  if (res.status === 401) throw new GithubError(401, "GitHub rejected the token. Make a new fine-grained token and put it in Settings \u2192 hasib site \u2192 GitHub token.");
  if (res.status === 403 && /rate limit/i.test(said)) throw new GithubError(403, "GitHub's rate limit is used up for now. Try again in a while.");
  if (res.status === 403) throw new GithubError(403, "The token can't use this repo's contents. It needs Contents: read (and write, for publishing) on this repository (Settings \u2192 hasib site \u2192 GitHub token).");
  if (res.status === 404) throw new GithubError(404, "GitHub can't see the repo with this token. Check the repo name in the settings, and that the token is allowed this repository.");
  throw new GithubError(res.status, `GitHub said ${res.status}${said ? `: ${said}` : ""}.`);
}
var encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
async function remoteState(repo, token) {
  const ref = await api(token, "GET", `/repos/${repo}/git/ref/heads/${BRANCH}`);
  const commit = await api(token, "GET", `/repos/${repo}/git/commits/${ref.object.sha}`);
  const tree = await api(
    token,
    "GET",
    `/repos/${repo}/git/trees/${commit.tree.sha}?recursive=1`
  );
  if (tree.truncated) throw new GithubError(0, "The repo's file list is too long to compare safely. Sync with GitSync instead.");
  return { head: ref.object.sha, baseTree: commit.tree.sha, entries: tree.tree };
}
async function publishWithGithub(o) {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new import_obsidian7.Notice("Set the GitHub repo (owner/name) in Settings \u2192 hasib site first.");
  if (!o.token) return void new import_obsidian7.Notice("Publishing with GitHub needs a token: a fine-grained token with Contents: read and write on this repo, in Settings \u2192 hasib site \u2192 GitHub token.", 1e4);
  const notice = new import_obsidian7.Notice("Comparing with GitHub\u2026", 0);
  try {
    const remote = await remoteState(repo, o.token);
    const local = await Promise.all(o.files.map(async (f) => ({ path: f.path, sha: await blobSha(await f.read()) })));
    const plan = planPublish(local, remote.entries, o.photoDir);
    if (o.draft && plan.unchanged.includes(o.postPath)) {
      plan.unchanged = plan.unchanged.filter((p) => p !== o.postPath);
      plan.upload.unshift({ path: o.postPath, sha: "" });
    }
    notice.hide();
    if (!plan.upload.length && !plan.remove.length) {
      return void new import_obsidian7.Notice("Nothing to publish: GitHub already has this post and its photos, exactly as they are here.");
    }
    const remotePaths = new Set(remote.entries.filter((e) => e.type === "blob").map((e) => e.path));
    new ConfirmPublishModal(o, repo, remote.head, remote.baseTree, plan, remotePaths).open();
  } catch (e) {
    notice.hide();
    new import_obsidian7.Notice(e.message, 1e4);
  }
}
var ConfirmPublishModal = class extends import_obsidian7.Modal {
  constructor(o, repo, head, baseTree, plan, remotePaths) {
    super(o.app);
    this.o = o;
    this.repo = repo;
    this.head = head;
    this.baseTree = baseTree;
    this.plan = plan;
    this.remotePaths = remotePaths;
    this.busy = false;
  }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Publish with GitHub");
    el.createDiv({
      cls: "hs-hint",
      text: `One commit to ${this.repo} (${BRANCH}): \u201C${this.o.title}\u201D and its photos. Nothing else in the repo is touched.`
    });
    if (this.o.draft) el.createDiv({ cls: "hs-hint", text: "Draft is removed first, so the post goes live when the site builds." });
    const list4 = el.createEl("ul", { cls: "hs-issues" });
    for (const f of this.plan.upload) {
      const li = list4.createEl("li", { cls: "hs-issue" });
      li.createSpan({ text: `${this.remotePaths.has(f.path) ? "Changed" : "New"}: ` });
      li.createSpan({ cls: "hs-file", text: f.path });
    }
    for (const path of this.plan.remove) {
      const li = list4.createEl("li", { cls: "hs-issue is-warn" });
      li.createSpan({ text: "Deleted on GitHub (gone from the photo folder here): " });
      li.createSpan({ cls: "hs-file", text: path });
    }
    if (this.plan.unchanged.length) {
      el.createDiv({ cls: "hs-hint", text: `${this.plan.unchanged.length} file(s) already match GitHub and aren't sent again.` });
    }
    el.createDiv({
      cls: "hs-hint",
      text: "If the same post was changed on another device and not pulled here, those changes are overwritten. Pull or sync first if in doubt."
    });
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new import_obsidian7.Setting(el);
    actions.addButton((b) => b.setButtonText("Publish").setCta().onClick(() => void this.publish(b, status)));
    actions.addButton((b) => b.setButtonText("Cancel").onClick(() => {
      if (!this.busy) this.close();
    }));
  }
  async publish(button, status) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      if (this.o.draft) {
        status.setText("Removing Draft\u2026");
        await this.o.removeDraft();
      }
      const byPath = new Map(this.o.files.map((f) => [f.path, f]));
      const entries = [];
      for (const [i, f] of this.plan.upload.entries()) {
        status.setText(`Uploading ${f.path} (${i + 1} of ${this.plan.upload.length})\u2026`);
        const blob2 = await api(this.o.token, "POST", `/repos/${this.repo}/git/blobs`, {
          content: (0, import_obsidian7.arrayBufferToBase64)(await byPath.get(f.path).read()),
          encoding: "base64"
        });
        entries.push({ path: f.path, mode: "100644", type: "blob", sha: blob2.sha });
      }
      for (const path of this.plan.remove) entries.push({ path, mode: "100644", type: "blob", sha: null });
      status.setText("Committing\u2026");
      const tree = await api(
        this.o.token,
        "POST",
        `/repos/${this.repo}/git/trees`,
        { base_tree: this.baseTree, tree: entries }
      );
      const commit = await api(this.o.token, "POST", `/repos/${this.repo}/git/commits`, {
        message: `${this.o.draft ? "Publish" : "Update"} post: ${this.o.title}`,
        tree: tree.sha,
        parents: [this.head]
      });
      try {
        await api(
          this.o.token,
          "PATCH",
          `/repos/${this.repo}/git/refs/heads/${BRANCH}`,
          { sha: commit.sha, force: false }
        );
      } catch (e) {
        if (e instanceof GithubError && e.status === 422) {
          throw new GithubError(422, "GitHub's master moved while publishing, so nothing was overwritten. Pull or sync first, then publish again.");
        }
        throw e;
      }
      this.close();
      new import_obsidian7.Notice("Published to GitHub. The site is building\u2026");
      this.o.onPublished();
    } catch (e) {
      status.setText(e.message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};
async function pullPostFromGithub(o) {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new import_obsidian7.Notice("Set the GitHub repo (owner/name) in Settings \u2192 hasib site first.");
  if (!o.token) return void new import_obsidian7.Notice("Pulling from GitHub needs a token in Settings \u2192 hasib site \u2192 GitHub token (Contents: read is enough for pulling).", 1e4);
  let text2;
  try {
    const res = await (0, import_obsidian7.requestUrl)({
      url: `https://api.github.com/repos/${repo}/contents/${encodePath(o.postPath)}?ref=${BRANCH}`,
      headers: { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${o.token}` },
      throw: false
    });
    if (res.status === 404) return void new import_obsidian7.Notice("This post isn't on GitHub yet, so there's nothing to pull.");
    if (res.status === 401 || res.status === 403) return void new import_obsidian7.Notice("GitHub rejected the token. Check Settings \u2192 hasib site \u2192 GitHub token.", 1e4);
    if (res.status !== 200) return void new import_obsidian7.Notice(`GitHub said ${res.status}.`);
    text2 = res.text;
  } catch {
    return void new import_obsidian7.Notice("Can't reach GitHub. Check the connection and try again.");
  }
  new ConfirmPullModal(o.app, o.postPath, async () => {
    await o.apply(text2);
    new import_obsidian7.Notice("Pulled from GitHub. Photos weren't pulled \u2014 sync the repo for those.");
  }).open();
}
var ConfirmPullModal = class extends import_obsidian7.Modal {
  constructor(app, path, apply) {
    super(app);
    this.path = path;
    this.apply = apply;
  }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    this.setTitle("Pull this post from GitHub?");
    this.contentEl.createDiv({
      cls: "hs-hint",
      text: `The copy of ${this.path} on GitHub replaces the one here. Any changes on this device that aren't on GitHub yet are lost. Photos aren't pulled.`
    });
    const actions = new import_obsidian7.Setting(this.contentEl);
    actions.addButton((b) => b.setButtonText("Replace with GitHub's copy").setWarning().onClick(async () => {
      this.close();
      await this.apply();
    }));
    actions.addButton((b) => b.setButtonText("Cancel").onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};
async function localPullFiles(o) {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath) => (0, import_obsidian7.normalizePath)(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  const found = [];
  const walk = async (dir) => {
    const target = dir ? vaultPath(dir) : o.siteRoot;
    if (target && !await adapter.exists(target)) return;
    const { files, folders } = await adapter.list(target);
    for (const f of files) {
      const repoPath = o.siteRoot && f.startsWith(o.siteRoot + "/") ? f.slice(o.siteRoot.length + 1) : f;
      if (inPullScope(repoPath)) found.push(repoPath);
    }
    for (const folder of folders) {
      const repoPath = o.siteRoot && folder.startsWith(o.siteRoot + "/") ? folder.slice(o.siteRoot.length + 1) : folder;
      await walk(repoPath);
    }
  };
  for (const dir of PULL_DIRS) await walk(dir);
  for (const f of PULL_PLUGIN_FILES) {
    if (await adapter.exists(vaultPath(f))) found.push(f);
  }
  const out = [];
  for (const path of [...new Set(found)].sort()) {
    out.push({ path, sha: await blobSha(await adapter.readBinary(vaultPath(path))) });
  }
  return out;
}
async function pullFromGithub(o) {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new import_obsidian7.Notice("Set the GitHub repo (owner/name) in Settings \u2192 hasib site first.");
  if (!o.token) return void new import_obsidian7.Notice("Pulling from GitHub needs a token in Settings \u2192 hasib site \u2192 GitHub token (Contents: read is enough for pulling).", 1e4);
  const notice = new import_obsidian7.Notice("Comparing with GitHub\u2026", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const plan = planPull(await localPullFiles(o), remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      return void new import_obsidian7.Notice("Already up to date: posts, photos, data and the plugin match GitHub.");
    }
    new ConfirmPullAllModal(o, repo, remote.head, plan).open();
  } catch (e) {
    notice.hide();
    new import_obsidian7.Notice(e.message, 1e4);
  }
}
var LIST_CAP = 40;
function fileList(el, title, paths, warn = false) {
  if (!paths.length) return;
  el.createDiv({ cls: "hs-hint", text: `${title} (${paths.length}):` });
  const list4 = el.createEl("ul", { cls: "hs-issues" });
  for (const path of paths.slice(0, LIST_CAP)) {
    const li = list4.createEl("li", { cls: `hs-issue${warn ? " is-warn" : ""}` });
    li.createSpan({ cls: "hs-file", text: path });
  }
  if (paths.length > LIST_CAP) {
    el.createDiv({ cls: "hs-hint", text: `\u2026and ${paths.length - LIST_CAP} more.` });
  }
}
var ConfirmPullAllModal = class extends import_obsidian7.Modal {
  constructor(o, repo, head, plan) {
    super(o.app);
    this.o = o;
    this.repo = repo;
    this.head = head;
    this.plan = plan;
    this.busy = false;
    this.deleteLocalOnly = false;
  }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Pull from GitHub");
    el.createDiv({
      cls: "hs-hint",
      text: `From ${this.repo} (${BRANCH}): posts and site text (input/), photos, data, and the plugin itself. Site code and tools aren't touched.`
    });
    const fresh = this.plan.download.filter((f) => f.kind === "new").map((f) => f.path);
    const changed = this.plan.download.filter((f) => f.kind === "changed").map((f) => f.path);
    fileList(el, "New here", fresh);
    fileList(el, "Changed on GitHub \u2014 the copy here is overwritten", changed, true);
    const openChanged = changed.filter((p) => this.o.openPaths.includes(p));
    if (openChanged.length) {
      el.createDiv({
        cls: "hs-hint is-warn",
        text: `Open in the editor right now and will be overwritten: ${openChanged.join(", ")}. Unsaved typing in them was saved first, but it will still be replaced by GitHub's copy.`
      });
    }
    if (this.plan.download.some((f) => PULL_PLUGIN_FILES.includes(f.path))) {
      el.createDiv({
        cls: "hs-hint",
        text: "The plugin itself updates too. Turn hasib site off and on (or restart Obsidian) afterwards so the new version runs."
      });
    }
    if (this.plan.remove.length) {
      fileList(el, "Here, but not on GitHub \u2014 kept, unless you ask to delete", this.plan.remove, true);
      el.createDiv({
        cls: "hs-hint",
        text: "One of these may be a new draft that was never pushed. Deleting can't be undone."
      });
      new import_obsidian7.Setting(el).setName("Also delete those files").setDesc("Off by default. On: this device matches GitHub exactly in the pulled folders.").addToggle((t) => t.setValue(false).onChange((v) => this.deleteLocalOnly = v));
    }
    if (this.plan.unchanged.length) {
      el.createDiv({ cls: "hs-hint", text: `${this.plan.unchanged.length} file(s) already match GitHub.` });
    }
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new import_obsidian7.Setting(el);
    actions.addButton((b) => b.setButtonText("Pull").setCta().onClick(() => void this.pull(b, status)));
    actions.addButton((b) => b.setButtonText("Cancel").onClick(() => {
      if (!this.busy) this.close();
    }));
  }
  async pull(button, status) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      const { done, deleted, pluginUpdated } = await applyDownloadPlan(
        this.o,
        this.repo,
        this.head,
        this.plan,
        this.deleteLocalOnly,
        status,
        "Downloading"
      );
      this.close();
      new import_obsidian7.Notice(
        `Pulled ${done} file(s) from GitHub${deleted ? ` and deleted ${deleted}` : ""}.` + (pluginUpdated ? " The plugin updated: turn hasib site off and on to run the new version." : ""),
        pluginUpdated ? 1e4 : 5e3
      );
    } catch (e) {
      status.setText(e.message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};
async function applyDownloadPlan(o, repo, head, plan, deleteLocalOnly, status, verb) {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath) => (0, import_obsidian7.normalizePath)(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  let done = 0, deleted = 0;
  try {
    const ref = await api(
      o.token,
      "GET",
      `/repos/${repo}/git/ref/heads/${BRANCH}`
    );
    if (ref.object.sha !== head) {
      throw new GithubError(0, "GitHub's master moved since the comparison, so nothing was changed. Run it again to see the new list.");
    }
    for (const [i, f] of plan.download.entries()) {
      status.setText(`${verb} ${f.path} (${i + 1} of ${plan.download.length})\u2026`);
      const blob2 = await api(
        o.token,
        "GET",
        `/repos/${repo}/git/blobs/${f.sha}`
      );
      if (blob2.encoding !== "base64") throw new GithubError(0, `GitHub sent ${f.path} in an unexpected form (${blob2.encoding}).`);
      const target = vaultPath(f.path);
      const parts2 = target.split("/").slice(0, -1);
      for (let n = 1; n <= parts2.length; n++) {
        const dir = parts2.slice(0, n).join("/");
        if (!await adapter.exists(dir)) await adapter.mkdir(dir);
      }
      await adapter.writeBinary(target, (0, import_obsidian7.base64ToArrayBuffer)(blob2.content.replace(/\n/g, "")));
      done++;
    }
    if (deleteLocalOnly) {
      const emptied = /* @__PURE__ */ new Set();
      for (const path of plan.remove) {
        status.setText(`Deleting ${path}\u2026`);
        await adapter.remove(vaultPath(path));
        deleted++;
        const parts2 = path.split("/").slice(0, -1);
        for (let n = 1; n <= parts2.length; n++) emptied.add(parts2.slice(0, n).join("/"));
      }
      for (const dir of [...emptied].sort((a, b) => b.length - a.length)) {
        try {
          const { files, folders } = await adapter.list(vaultPath(dir));
          if (!files.length && !folders.length) await adapter.rmdir(vaultPath(dir), false);
        } catch {
        }
      }
    }
  } catch (e) {
    const partial = done || deleted ? ` ${done} file(s) were already downloaded${deleted ? ` and ${deleted} deleted` : ""}; running it again will finish the rest.` : "";
    throw new Error(e.message + partial);
  }
  return { done, deleted, pluginUpdated: plan.download.some((f) => PULL_PLUGIN_FILES.includes(f.path)) };
}
async function localResetFiles(o) {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath) => (0, import_obsidian7.normalizePath)(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  const toRepo = (vault) => o.siteRoot && vault.startsWith(o.siteRoot + "/") ? vault.slice(o.siteRoot.length + 1) : vault;
  const found = [];
  const walk = async (dir) => {
    const target = dir ? vaultPath(dir) : o.siteRoot;
    if (target && !await adapter.exists(target)) return;
    const { files, folders } = await adapter.list(target);
    for (const f of files) {
      const repoPath = toRepo(f);
      if (inResetScope(repoPath)) found.push(repoPath);
    }
    for (const folder of folders) {
      const repoPath = toRepo(folder);
      const top = repoPath.split("/")[0];
      if (top === ".git" || top === ".obsidian" || RESET_SKIP_DIRS.includes(top)) continue;
      await walk(repoPath);
    }
  };
  await walk("");
  for (const f of PULL_PLUGIN_FILES) {
    if (await adapter.exists(vaultPath(f))) found.push(f);
  }
  const out = [];
  for (const path of [...new Set(found)].sort()) {
    out.push({ path, sha: await blobSha(await adapter.readBinary(vaultPath(path))) });
  }
  return out;
}
async function resetToGithub(o) {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new import_obsidian7.Notice("Set the GitHub repo (owner/name) in Settings \u2192 hasib site first.");
  if (!o.token) return void new import_obsidian7.Notice("Resetting to GitHub needs a token in Settings \u2192 hasib site \u2192 GitHub token (Contents: read is enough).", 1e4);
  const notice = new import_obsidian7.Notice("Comparing the whole vault with GitHub\u2026", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const plan = planReset(await localResetFiles(o), remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      return void new import_obsidian7.Notice("Already exactly as GitHub has it \u2014 nothing to reset.");
    }
    new ConfirmResetModal(o, repo, remote.head, plan).open();
  } catch (e) {
    notice.hide();
    new import_obsidian7.Notice(e.message, 1e4);
  }
}
var ConfirmResetModal = class extends import_obsidian7.Modal {
  constructor(o, repo, head, plan) {
    super(o.app);
    this.o = o;
    this.repo = repo;
    this.head = head;
    this.plan = plan;
    this.busy = false;
  }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Reset to GitHub?");
    el.createDiv({
      cls: "hs-hint is-warn",
      text: `This makes this device exactly match ${this.repo} (${BRANCH}). Every change here that isn't on GitHub is lost, and every file here that GitHub doesn't have is deleted. This can't be undone.`
    });
    const fresh = this.plan.download.filter((f) => f.kind === "new").map((f) => f.path);
    const changed = this.plan.download.filter((f) => f.kind === "changed").map((f) => f.path);
    fileList(el, "New from GitHub", fresh);
    fileList(el, "Changed here \u2014 overwritten by GitHub's copy", changed, true);
    fileList(el, "Only here \u2014 deleted", this.plan.remove, true);
    const openHit = [...changed, ...this.plan.remove].filter((p) => this.o.openPaths.includes(p));
    if (openHit.length) {
      el.createDiv({
        cls: "hs-hint is-warn",
        text: `Open in the editor right now and will be overwritten or deleted: ${openHit.join(", ")}.`
      });
    }
    if (this.plan.download.some((f) => PULL_PLUGIN_FILES.includes(f.path))) {
      el.createDiv({
        cls: "hs-hint",
        text: "The plugin itself is reset too. Turn hasib site off and on (or restart Obsidian) afterwards so the GitHub version runs."
      });
    }
    el.createDiv({
      cls: "hs-hint",
      text: `Never touched: .git, Obsidian's settings and workspace, the plugin's settings and token, and build output (${RESET_SKIP_DIRS.map((d) => d + "/").join(", ")}).` + (this.plan.unchanged.length ? ` ${this.plan.unchanged.length} file(s) already match GitHub.` : "")
    });
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new import_obsidian7.Setting(el);
    let resetButton = null;
    new import_obsidian7.Setting(el).setName("Type RESET to confirm").addText((t) => t.setPlaceholder("RESET").onChange((v) => resetButton?.setDisabled(v.trim() !== "RESET")));
    actions.addButton((b) => {
      resetButton = b;
      b.setButtonText("Reset everything").setWarning().setDisabled(true).onClick(() => void this.reset(b, status));
    });
    actions.addButton((b) => b.setButtonText("Cancel").onClick(() => {
      if (!this.busy) this.close();
    }));
  }
  async reset(button, status) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      const { done, deleted, pluginUpdated } = await applyDownloadPlan(
        this.o,
        this.repo,
        this.head,
        this.plan,
        true,
        status,
        "Downloading"
      );
      this.close();
      new import_obsidian7.Notice(
        `Reset to GitHub: ${done} file(s) downloaded, ${deleted} deleted. This device now matches GitHub.` + (pluginUpdated ? " The plugin was reset too: turn hasib site off and on." : ""),
        1e4
      );
    } catch (e) {
      status.setText(e.message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/sharecard.ts
var TILTS = [[0, 0, -3], [-14, 10, -7], [18, 14, 6]];
function cardHtml(c) {
  const bn = c.lang === "bn";
  const pile = c.photos.slice(0, 3).map((src, i) => ({ src, i })).reverse().map(({ src, i }) => {
    const [x, y, r] = TILTS[i];
    return `<div class="pol" style="transform:translate(${x}px,${y}px) rotate(${r}deg);z-index:${3 - i}"><div class="pol-img" style="background-image:url('${src}')"></div>` + (i === 0 && c.caption ? `<div class="pol-cap">${esc2(c.caption)}</div>` : "") + (i === 0 ? `<i class="tape t1"></i><i class="tape t2"></i>` : "") + `</div>`;
  }).join("");
  const right = c.photos.length ? `<div class="pile">${pile}</div>` : `<div class="sticker" style="color:${c.accent}"><i class="tape t1"></i><svg aria-hidden="true"><use href="#${esc2(c.icon.replace(/^#/, ""))}"/></svg></div>`;
  return `<div class="og ${c.warm ? "warm" : ""} ${bn ? "bn" : ""}">
<div class="lines"></div>
<div class="col">
  <div class="label" style="color:${c.accent}">${esc2(c.label)}</div>
  <div class="title">${esc2(c.title)}</div>
  <div class="desc">${esc2(c.description)}</div>
</div>
${right}
<div class="foot"><span class="mark"><i></i><b>\u2713</b></span><b class="brand">${esc2(c.brand)}</b><span class="host">${esc2(c.host)}</span><span class="meta">${esc2(c.meta)}</span></div>
</div>`;
}
var CSS2 = `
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
function sharePage(c, fonts, icons) {
  const card = c.built ? `<img src="${c.built}" alt="">` : cardHtml(c);
  const domain = c.host;
  const scaled = `<div class="scale">${card}</div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts}${CSS2}</style></head><body>${icons}
<h3>THE CARD</h3>${scaled}
<p class="note">${c.built ? "The card from the last build." : "A close likeness: the real card is drawn when the site builds."}</p>
<h3>FACEBOOK</h3><div class="fb">${scaled}<div class="t"><div class="d">${esc2(domain)}</div><div class="h">${esc2(c.title)}</div><div class="s">${esc2(c.description)}</div></div></div>
<h3>WHATSAPP</h3><div class="wa"><div class="b"><div class="p">${scaled}<div class="t"><div class="h">${esc2(c.title)}</div><div class="s">${esc2(c.description)}</div><div class="d">${esc2(domain)}</div></div></div><div class="u">${esc2(c.url)}</div><div class="tm">10:42 \u2713\u2713</div></div></div>
<h3>X</h3><div class="x">${scaled}<span class="tag">${esc2(c.title)}</span></div><div class="src">From ${esc2(domain)}</div>
<script>
const fit = () => document.querySelectorAll(".scale").forEach(s => { const og = s.querySelector(".og"); if (og) og.style.transform = "scale(" + s.clientWidth / 1200 + ")"; });
fit(); addEventListener("resize", fit);
<\/script></body></html>`;
}

// src/templates.ts
var KINDS = [
  { id: "blank", name: "Blank", hint: "Just the front matter." },
  { id: "trip", name: "Trip", section: "life", hint: "An opening, three moments (stops on the way) and a closing after a divider. Add a photo to each moment with \u270E." },
  { id: "book", name: "Book", section: "life", hint: "A book card, then what it's about, what stayed with you and who should read it." },
  { id: "reflection", name: "Reflection", section: "life", hint: "What happened, what you thought, and what you'd tell yourself: with a pull quote." },
  { id: "tutorial", name: "Tutorial", section: "tech", hint: "The point first, what you need, the steps, the code, and what can go wrong." }
];
var C = CURSOR;
var TEXT = {
  blank: { en: C, bn: C },
  trip: {
    en: `${C}Where we went, who with, and why.

<?! moment "The first stop" date="" time="" place="" /?>

What happened here.

<?! moment "On the way" date="" time="" place="" /?>

What happened here.

<?! moment "The last stop" date="" time="" place="" /?>

What happened here.

<?! divider /?>

What I'd do again, and what I wouldn't.
`,
    bn: `${C}\u0995\u09CB\u09A5\u09BE\u09AF\u09BC \u0997\u09C7\u09B2\u09BE\u09AE, \u0995\u09BE\u09B0 \u09B8\u09BE\u09A5\u09C7, \u0995\u09C7\u09A8\u0964

<?! moment "\u09AA\u09CD\u09B0\u09A5\u09AE \u09A5\u09BE\u09AE\u09BE" date="" time="" place="" /?>

\u098F\u0996\u09BE\u09A8\u09C7 \u0995\u09C0 \u09B9\u09B2\u09CB\u0964

<?! moment "\u09AA\u09A5\u09C7" date="" time="" place="" /?>

\u098F\u0996\u09BE\u09A8\u09C7 \u0995\u09C0 \u09B9\u09B2\u09CB\u0964

<?! moment "\u09B6\u09C7\u09B7 \u09A5\u09BE\u09AE\u09BE" date="" time="" place="" /?>

\u098F\u0996\u09BE\u09A8\u09C7 \u0995\u09C0 \u09B9\u09B2\u09CB\u0964

<?! divider /?>

\u0986\u09AC\u09BE\u09B0 \u0997\u09C7\u09B2\u09C7 \u0995\u09C0 \u0995\u09B0\u09AC, \u0995\u09C0 \u0995\u09B0\u09AC \u09A8\u09BE\u0964
`
  },
  book: {
    en: `<?! book "${C}" author="" year="" status="read" /?>

## What it's about

## What stayed with me

<?! quote by="" ?>

<?!/ quote ?>

## Who should read it
`,
    bn: `<?! book "${C}" author="" year="" status="read" /?>

## \u09AC\u0987\u099F\u09BE \u0995\u09C0 \u09A8\u09BF\u09AF\u09BC\u09C7

## \u09AF\u09BE \u09AE\u09A8\u09C7 \u09B0\u09AF\u09BC\u09C7 \u0997\u09C7\u09B2

<?! quote by="" ?>

<?!/ quote ?>

## \u0995\u09BE\u09B0 \u09AA\u09A1\u09BC\u09BE \u0989\u099A\u09BF\u09A4
`
  },
  reflection: {
    en: `${C}

## What happened

## What I thought

<?! quote ?>

<?!/ quote ?>

## What I'd tell myself
`,
    bn: `${C}

## \u0995\u09C0 \u09B9\u09AF\u09BC\u09C7\u099B\u09BF\u09B2

## \u0995\u09C0 \u09AD\u09BE\u09AC\u09B2\u09BE\u09AE

<?! quote ?>

<?!/ quote ?>

## \u09A8\u09BF\u099C\u09C7\u0995\u09C7 \u09AF\u09BE \u09AC\u09B2\u09AC
`
  },
  tutorial: {
    en: `<?! tldr ?>
- ${C}
<?!/ tldr ?>

## What you need

## Steps

<?! steps ?>
@

@
<?!/ steps ?>

## The code

\`\`\`csharp
\`\`\`

## What can go wrong
`,
    bn: `<?! tldr ?>
- ${C}
<?!/ tldr ?>

## \u09AF\u09BE \u09B2\u09BE\u0997\u09AC\u09C7

## \u09A7\u09BE\u09AA\u0997\u09C1\u09B2\u09CB

<?! steps ?>
@

@
<?!/ steps ?>

## \u0995\u09CB\u09A1

\`\`\`csharp
\`\`\`

## \u09AF\u09C7\u0996\u09BE\u09A8\u09C7 \u09AD\u09C1\u09B2 \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7
`
  }
};
function template(kind2, lang) {
  return (TEXT[kind2] ?? TEXT.blank)[lang];
}

// src/suggest.ts
var import_obsidian8 = require("obsidian");
var PHOTO_ROWS = ["pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story"];
function slashQuery(line) {
  const m = /(?:^|\s)\/([A-Za-z-]*)$/.exec(line);
  if (!m) return null;
  const before = line.slice(0, line.length - m[1].length - 1);
  if (before.includes("<?!")) return null;
  if ((before.match(/`/g) ?? []).length % 2 === 1) return null;
  return m[1];
}
var ShortcodeSuggest = class extends import_obsidian8.EditorSuggest {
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
    if (this.plugin.settings.slashMenu && slashQuery(line) !== null && !this.inFenceOrFrontMatter(editor, cursor.line) && !this.insideShortcode(editor, cursor)) {
      return at(line.slice(line.lastIndexOf("/")), "slash");
    }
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
  /** Front matter (--- … --- at the top) or a ``` / ~~~ code fence above this line. */
  inFenceOrFrontMatter(editor, lineNo) {
    if (editor.getLine(0).trim() === "---") {
      for (let i = 1; i <= lineNo; i++) {
        if (/^(---|\.\.\.)\s*$/.test(editor.getLine(i))) break;
        if (i === lineNo) return true;
      }
      if (lineNo === 0) return true;
    }
    let fence = "";
    for (let i = 0; i < lineNo; i++) {
      const m = /^\s*(```+|~~~+)/.exec(editor.getLine(i));
      if (!m) continue;
      if (!fence) fence = m[1][0];
      else if (m[1][0] === fence) fence = "";
    }
    return fence !== "";
  }
  /** Inside an open <?! … ?> … <?!/ … ?> block (or its tag), where a block can't nest. */
  insideShortcode(editor, cursor) {
    const text2 = editor.getValue().slice(0, editor.posToOffset(cursor));
    if (/<\?![^?]*$/.test(text2.slice(text2.lastIndexOf("\n") + 1))) return true;
    let depth = 0;
    for (const m of text2.matchAll(/<\?!(\/?)\s*([a-z-]+)([^>]*?)(\/?)\?>/g)) {
      if (m[1]) depth = Math.max(0, depth - 1);
      else if (!m[4]) depth++;
    }
    return depth > 0;
  }
  photos() {
    const post = this.plugin.post();
    if (!post) return [];
    return this.plugin.photosIn(post).map((f) => ({ label: f.name, hint: "", insert: f.name, thumb: this.app.vault.getResourcePath(f) }));
  }
  getSuggestions(ctx) {
    const q3 = ctx.query.toLowerCase().replace(/^<\?!\s*/, "").replace(/^\//, "");
    let items = [];
    switch (this.kind) {
      case "slash":
        items = [
          ...LAYOUTS.map((l) => ({ label: l.id, hint: l.name.split(": ")[1] ?? "", insert: "", run: (e) => this.plugin.photosFor(e, l.id) })),
          { label: "moment", hint: "a stop on a trip", insert: "", run: (e) => this.plugin.addMoment(e) },
          // All 60 blocks (divider among them), in the picker's group order.
          ...BLOCK_GROUPS.flatMap((g) => g.ids).map((id) => ({
            label: id,
            hint: BLOCK_HELP[id]?.about ?? "",
            insert: blockText(id)
          }))
        ];
        break;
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
        const allowed = (id) => this.tag === "moment" ? MOMENT_FRAMES.includes(id) : !layout || layout.frames.includes(id);
        items = FRAMES.filter((f) => f.id && allowed(f.id)).flatMap((f) => [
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
    const hits = items.filter((i) => i.label.toLowerCase().includes(q3) || i.hint.toLowerCase().includes(q3));
    if (this.kind === "slash") {
      hits.sort((a, b) => Number(b.label.startsWith(q3)) - Number(a.label.startsWith(q3)));
      return hits.slice(0, 30);
    }
    return hits.slice(0, 60);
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

// src/editform.ts
var import_obsidian10 = require("obsidian");

// src/livepreview.ts
var import_obsidian9 = require("obsidian");
var shellCache = /* @__PURE__ */ new Map();
var LivePreview = class {
  /** render turns the form's current state into the site's HTML, given the strings. */
  constructor(plugin, lang, render) {
    this.plugin = plugin;
    this.lang = lang;
    this.render = render;
    /** The iframe and its shell, kept across redraws so the site's CSS loads once. */
    this.frame = null;
    this.ready = null;
    this.strings = null;
    this.soon = (0, import_obsidian9.debounce)(() => this.draw(), 400, true);
  }
  mount(el) {
    const box = el.createDiv("hs-block-preview");
    box.createDiv({ cls: "hs-hint", text: "How it will look:" });
    this.frame ?? (this.frame = document.createElement("iframe"));
    this.frame.className = "hs-block-preview-frame";
    if (this.frame.srcdoc) this.frame.onload = () => this.draw();
    box.appendChild(this.frame);
    if (!this.ready) this.ready = this.loadShell().catch((e) => {
      console.error("hasib site form preview", e);
      box.createDiv({ cls: "hs-hint is-warn", text: "The preview couldn't load the site's CSS." });
    });
    this.soon();
  }
  async read(path) {
    const p = (0, import_obsidian9.normalizePath)(path);
    const adapter = this.plugin.app.vault.adapter;
    return await adapter.exists(p) ? adapter.read(p) : null;
  }
  /** The shell: the site's CSS (fonts pointing into the vault) and icons, as in the preview pane. */
  async loadShell() {
    const plugin = this.plugin;
    const files = [
      plugin.path("output/css/site.css"),
      `${plugin.manifest.dir}/site.css`,
      plugin.path("input/css/blocks.css"),
      plugin.path("input/css/fonts.css"),
      plugin.path("input/_partials/_Icons.cshtml"),
      plugin.path(`data/strings/${this.lang}.yml`)
    ];
    const stamps = await Promise.all(files.map(async (f) => {
      const st = await plugin.app.vault.adapter.stat((0, import_obsidian9.normalizePath)(f)).catch(() => null);
      return st ? `${st.mtime}:${st.size}` : "-";
    }));
    const key = stamps.join("|");
    let cached = shellCache.get(this.lang);
    if (!cached || cached.key !== key) {
      const site = await this.read(files[0]) ?? await this.read(files[1]) ?? "";
      const fonts = await plugin.siteFonts();
      const blocks = await this.read(files[2]) ?? "";
      const icons = await plugin.siteIcons();
      let strings = {};
      try {
        strings = (0, import_obsidian9.parseYaml)(await this.read(files[5]) ?? "") ?? {};
      } catch {
      }
      cached = { key, strings, html: shell(fonts + "\n" + site + "\n" + blocks + "\n" + styleText(strings), icons) };
      shellCache.set(this.lang, cached);
    }
    this.strings = cached.strings;
    const html2 = cached.html;
    await new Promise((done) => {
      this.frame.onload = () => done();
      this.frame.srcdoc = html2;
    });
    this.draw();
  }
  /** Redraws just the preview in the iframe; the form itself is left alone, so typing keeps its place. */
  draw() {
    const doc = this.frame?.contentDocument;
    if (!doc?.getElementById("main") || !this.strings) return;
    let html2;
    try {
      html2 = this.render(this.strings);
    } catch (e) {
      html2 = `<div class="hs-missing">preview: ${String(e)}</div>`;
    }
    doc.documentElement.lang = this.lang;
    doc.documentElement.setAttribute("data-theme", document.body.hasClass("theme-dark") ? "dark" : "light");
    doc.getElementById("main").innerHTML = `<div class="prose">${html2}</div>`;
    requestAnimationFrame(() => {
      if (!this.frame?.isConnected) return;
      const height = doc.documentElement.scrollHeight;
      this.frame.style.height = `${Math.min(Math.max(height, 72), 420)}px`;
    });
  }
};
var PhotoShapes = class {
  /** onLoad runs when a shape arrives, so the preview can redraw with the real ratio. */
  constructor(onLoad) {
    this.onLoad = onLoad;
    this.shapes = /* @__PURE__ */ new Map();
    this.loading = /* @__PURE__ */ new Set();
  }
  info(thumb) {
    if (!thumb) return null;
    const hit = this.shapes.get(thumb);
    if (hit) return hit;
    if (!this.loading.has(thumb)) {
      this.loading.add(thumb);
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight)
          this.shapes.set(thumb, { src: thumb, aspect: img.naturalWidth / img.naturalHeight, color: "#8a8576" });
        this.onLoad();
      };
      img.src = thumb;
    }
    return { src: thumb, aspect: 1.5, color: "#8a8576" };
  }
};
function renderShortcode(lang, strings, author, folder, s, photo) {
  const r = new Renderer({ body: "", lang, folder, strings, photo, author, seed: s.name });
  return r.shortcode(s);
}

// src/editform.ts
var ORDINAL = ["First value", "Second value", "Third value", "Fourth value", "Fifth value"];
var ShortcodeModal = class extends import_obsidian10.Modal {
  constructor(app, editor, s, plugin = null, lang = "en") {
    super(app);
    this.editor = editor;
    this.s = s;
    this.plugin = plugin;
    this.lang = lang;
    this.exampleOpen = false;
    this.live = null;
    this.previewSoon = () => this.live?.soon();
    this.args = s.args.map((a) => ({ ...a }));
    this.content = s.content;
    this.help = BLOCK_HELP[s.name];
    if (plugin) this.live = new LivePreview(plugin, lang, (strings) => renderShortcode(lang, strings, plugin.author, "", { name: this.s.name, args: this.args, content: this.content, from: 0, to: 0, openTo: 0 }, () => null));
  }
  onOpen() {
    this.setTitle(`Change: ${this.s.name}`);
    this.modalEl.addClass("hs-modal");
    this.draw();
  }
  /** The bare values, in order: what the positional options line up with. */
  bare() {
    return this.args.filter((a) => !a.key);
  }
  /** Is this known option already in the form (by name, or as a bare value)? */
  present(o) {
    if (this.args.some((a) => a.key === o.name)) return true;
    const positional = this.help?.options.filter((x) => x.positional) ?? [];
    if (o.positional) return this.bare().length > positional.indexOf(o);
    return o.at !== void 0 && this.bare().length > o.at;
  }
  /** The known option a field is, for its hint and example. */
  known(a, bareAt) {
    const options2 = this.help?.options ?? [];
    if (a.key) return options2.find((o) => !o.positional && o.name === a.key);
    return options2.filter((o) => o.positional)[bareAt] ?? options2.find((o) => o.at === bareAt);
  }
  /** Tapping a chip: the option joins the form, filled with its example, ready to edit. */
  add(o) {
    if (o.positional) {
      const positional = this.help.options.filter((x) => x.positional);
      const missing = positional.slice(this.bare().length, positional.indexOf(o) + 1);
      const at = this.args.findIndex((a) => a.key);
      this.args.splice(at < 0 ? this.args.length : at, 0, ...missing.map((x) => ({ key: "", value: x.example })));
    } else {
      this.args.push({ key: o.name, value: o.example });
    }
    this.draw(o.name);
  }
  draw(focus) {
    const el = this.contentEl;
    el.empty();
    const bar = el.createDiv("hs-focus-bar");
    const back = bar.createEl("button", { text: "\u2190 Back to the form", attr: { type: "button" } });
    back.onclick = () => {
      this.modalEl.removeClass("is-focus");
      document.activeElement?.blur();
    };
    const save = bar.createEl("button", { text: "Save", cls: "mod-cta", attr: { type: "button" } });
    save.onclick = () => this.replace(writeShortcode(this.s.name, this.args, this.content));
    const about = this.help?.about ?? BLOCKS.find((b) => b.id === this.s.name)?.name.split(": ")[1];
    if (about) el.createDiv({ cls: "hs-hint", text: `${this.s.name}: ${about}` });
    if (this.help) this.drawHelp(el, this.help);
    this.drawPreview(el);
    let n = 0;
    for (const a of this.args) {
      const known = this.known(a, n);
      const label = a.key || known?.name || (this.bare().length === 1 ? "Value" : ORDINAL[n] ?? `Value ${n + 1}`);
      if (!a.key) n++;
      const row = new import_obsidian10.Setting(el).setName(label);
      if (known) row.setDesc(`${known.hint} Example: ${known.example}`);
      const changed = (v) => {
        a.value = v;
        this.previewSoon();
      };
      if (a.value.length > 50) row.addTextArea((t) => {
        t.setValue(a.value).onChange(changed);
        t.inputEl.rows = 2;
        if (known) t.setPlaceholder(known.example);
        t.inputEl.dataset.option = label;
      });
      else row.addText((t) => {
        t.setValue(a.value).onChange(changed);
        if (known) t.setPlaceholder(known.example);
        t.inputEl.dataset.option = label;
      });
      row.addExtraButton((b) => b.setIcon("x").setTooltip("Remove").onClick(() => {
        this.args.splice(this.args.indexOf(a), 1);
        this.draw();
      }));
    }
    let key = "", val = "";
    new import_obsidian10.Setting(el).setName("Add an option").setDesc("name and value, e.g. title and the words").addText((t) => t.setPlaceholder("name").onChange((v) => key = v.trim().toLowerCase())).addText((t) => t.setPlaceholder("value").onChange((v) => val = v)).addButton((b) => b.setButtonText("Add").onClick(() => {
      if (!/^[a-z][\w-]*$/.test(key)) return new import_obsidian10.Notice("The name is one English word.");
      this.args.push({ key, value: val });
      this.draw(key);
    }));
    if (this.content !== null) {
      const inside = el.createDiv("hs-inside");
      inside.createEl("h4", { text: "Inside it" });
      if (this.help?.inside) inside.createDiv({ cls: "hs-hint", text: this.help.inside });
      const area = inside.createEl("textarea", { cls: "hs-sc-content" });
      area.addEventListener("focus", () => this.modalEl.addClass("is-focus"));
      area.value = this.content;
      area.rows = Math.min(18, Math.max(8, this.content.split("\n").length + 1));
      const grow = () => {
        area.style.height = "auto";
        area.style.height = `${area.scrollHeight + 2}px`;
      };
      area.oninput = () => {
        this.content = area.value;
        grow();
        this.previewSoon();
      };
      requestAnimationFrame(grow);
    }
    new import_obsidian10.Setting(el).addButton((b) => b.setButtonText("Delete").setWarning().onClick(() => {
      if (!confirm(`Delete this ${this.s.name} from the post?`)) return;
      this.replace("");
    })).addButton((b) => b.setButtonText("Save").setCta().onClick(() => this.replace(writeShortcode(this.s.name, this.args, this.content))));
    if (focus) {
      const input = el.querySelector(`[data-option="${CSS.escape(focus)}"]`);
      input?.focus();
      input?.select();
    }
    this.previewSoon();
  }
  /** The options this block takes that aren't in the form yet, and an example of the whole thing. */
  drawHelp(el, help) {
    const missing = help.options.filter((o) => !this.present(o));
    if (missing.length) {
      const box = el.createDiv("hs-block-help");
      box.createDiv({ cls: "hs-hint", text: "Options this block takes \u2014 tap one to add it:" });
      const chips = box.createDiv("hs-option-chips");
      for (const o of missing) {
        const chip = chips.createEl("button", { cls: "hs-option-chip", attr: { type: "button" } });
        chip.createSpan({ cls: "hs-option-name", text: o.positional ? o.example : o.name });
        chip.createSpan({ cls: "hs-option-example", text: o.positional ? o.name : `\u2014 ${o.example}` });
        chip.createSpan({ cls: "hs-option-hint", text: o.hint });
        chip.onclick = () => this.add(o);
      }
    }
    const details = el.createEl("details", { cls: "hs-block-example" });
    details.open = this.exampleOpen;
    details.ontoggle = () => this.exampleOpen = details.open;
    details.createEl("summary", { text: "Example" });
    details.createEl("pre", { text: exampleShortcode(this.s.name, help) });
    if (help.inside && this.content === null) details.createDiv({ cls: "hs-hint", text: help.inside });
  }
  drawPreview(el) {
    this.live?.mount(el);
  }
  replace(text2) {
    const at = this.editor.getValue().slice(this.s.from, this.s.from + this.s.name.length + 10);
    if (!new RegExp(`^<\\?!\\s*${this.s.name}(?![\\w-])`).test(at)) {
      new import_obsidian10.Notice("The note changed while the form was open: tap \u270E again.");
      return this.close();
    }
    const from = this.editor.offsetToPos(this.s.from), to = this.editor.offsetToPos(this.s.to);
    this.editor.replaceRange(text2, from, to);
    this.editor.setCursor(this.editor.offsetToPos(this.s.from + text2.length));
    this.close();
    this.editor.focus();
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/details.ts
var import_obsidian11 = require("obsidian");
var str = (v) => v === null || v === void 0 ? "" : String(v);
var list3 = (v) => Array.isArray(v) ? v.map(str).filter(Boolean) : str(v).split(",").map((s) => s.trim()).filter(Boolean);
var date = (v) => v instanceof Date ? v.toISOString().slice(0, 10) : str(v).slice(0, 10);
var DetailsModal = class extends import_obsidian11.Modal {
  constructor(app, post, fm, topics, allTags, focus, extras = { projects: [], series: [], icons: [], photos: [] }) {
    super(app);
    this.post = post;
    this.topics = topics;
    this.allTags = allTags;
    this.focus = focus;
    this.extras = extras;
    this.v = {};
    this.toggles = {};
    this.inputs = /* @__PURE__ */ new Map();
    this.bodies = /* @__PURE__ */ new Map();
    this.headers = /* @__PURE__ */ new Map();
    this.fm = fm;
    for (const key of [
      "Title",
      "Description",
      "Topic",
      "Place",
      "When",
      "CoverPhoto",
      "CoverAlt",
      "PhotoSize",
      "Image",
      "Icon",
      "Series",
      "Project",
      "PaperTitle",
      "PaperVenue",
      "PaperLink",
      "PaperCode",
      "Translation",
      "TranslatedFrom"
    ])
      this.v[key] = str(fm[key]);
    this.v.Published = date(fm.Published);
    this.v.Updated = date(fm.Updated);
    this.v.Tags = list3(fm.Tags).join(", ");
    this.v.PaperAuthors = list3(fm.PaperAuthors).join(", ");
    this.v.PilePhotos = list3(fm.PilePhotos).join(", ");
    this.v.SeriesPart = fm.SeriesPart === void 0 ? "" : str(fm.SeriesPart);
    this.v.PaperYear = fm.PaperYear === void 0 ? "" : str(fm.PaperYear);
    this.toggles.Draft = !!fm.Draft;
    this.toggles.Pinned = !!fm.Pinned;
    this.toggles.Numbered = fm.Numbered !== false;
  }
  isSet(key) {
    if (key === "Numbered") return this.fm.Numbered === false;
    if (key in this.toggles) return this.toggles[key];
    return !!str(this.fm[key]).trim() || Array.isArray(this.fm[key]) && this.fm[key].length > 0;
  }
  groups() {
    const bn = this.post.lang === "bn";
    const ex = this.extras;
    const dropdown = (values, current) => {
      const opts = [["", "\u2014 none \u2014"], ...values.map((v) => [v, v])];
      if (current && !values.includes(current)) opts.push([current, current]);
      return opts;
    };
    return [
      { name: "Main", fields: [
        { key: "Title", label: "Title", desc: "The post's name. Required.", example: bn ? "\u09AA\u09CB\u09B8\u09CD\u099F\u09C7\u09B0 \u09A8\u09BE\u09AE" : "The post's name" },
        { key: "Description", label: "Description", desc: "One or two sentences; used in the lists, on Google, the share card and RSS. Around 100\u2013160 characters reads best." },
        { key: "Published", label: "Published", desc: "The date on the post. A future date keeps it hidden until then.", kind: "date" },
        { key: "Updated", label: "Updated", desc: "Only if you later change the post in a way readers should know about.", kind: "date" },
        {
          key: "Topic",
          label: "Topic",
          desc: "The category inside this section.",
          kind: "dropdown",
          options: [
            ["", "\u2014 none \u2014"],
            ...this.topics.map((t) => [t.key, bn && t.nameBn ? t.nameBn : t.name]),
            ...this.v.Topic && !this.topics.some((t) => t.key === this.v.Topic) ? [[this.v.Topic, this.v.Topic]] : []
          ]
        },
        { key: "Tags", label: "Tags", desc: "Comma separated, in English. The first tag with a logo becomes the post's icon. Tap a tag below to add it.", example: "dotnet, css", kind: "list" }
      ] },
      { name: "Photos and icon", fields: [
        {
          key: "CoverPhoto",
          label: "Cover photo (CoverPhoto)",
          desc: "Shown in the lists, the share card and Google; not on the page itself.",
          kind: ex.photos.length ? "dropdown" : "text",
          options: dropdown(ex.photos, this.v.CoverPhoto),
          example: "hills.jpg"
        },
        { key: "CoverAlt", label: "Cover alt text (CoverAlt)", desc: "What the cover photo shows, for screen readers and Google.", example: "Clouds over the hills at dawn" },
        {
          key: "PilePhotos",
          label: "Photo pile (PilePhotos)",
          desc: "Up to three photos dropped in a pile in the lists and on the share card. Empty: the cover and the post's first photos are used. Tap a photo to add it.",
          example: "a.jpg, b.jpg, c.jpg",
          kind: "list",
          chips: ex.photos,
          chipAppend: true
        },
        {
          key: "PhotoSize",
          label: "Photo size (PhotoSize)",
          desc: "How big this post's photos are by default; a photo can still say its own size.",
          kind: "dropdown",
          options: [
            ["", "\u2014 default (medium) \u2014"],
            ["s", "Small"],
            ["m", "Medium"],
            ["l", "Large"],
            ...this.v.PhotoSize && !["s", "m", "l"].includes(this.v.PhotoSize) ? [[this.v.PhotoSize, this.v.PhotoSize]] : []
          ]
        },
        { key: "Image", label: "Share image (Image)", desc: "A ready-made picture for Facebook/WhatsApp instead of the generated card.", example: "/assets/posts/cover.png" },
        {
          key: "Icon",
          label: "Icon",
          desc: "Overrides the icon the tags/topic would give. A file in /assets/icons, or a doodle id. Tap one to use it.",
          example: "postgresql.svg or #d-coffee",
          chips: ex.icons
        }
      ] },
      { name: "Series and project", fields: [
        {
          key: "Series",
          label: "Series",
          desc: "Posts with the same series name are linked together, in part order. Tap an existing one to join it.",
          example: "Building ServiceHub BD",
          chips: ex.series
        },
        { key: "SeriesPart", label: "Series part (SeriesPart)", desc: "This post's number in the series.", example: "1", kind: "number" },
        {
          key: "Project",
          label: "Project",
          desc: "Puts the post in that project's build log on the work page.",
          kind: "dropdown",
          options: dropdown(ex.projects, this.v.Project)
        }
      ] },
      { name: "Paper", fields: [
        { key: "PaperTitle", label: "Paper title (PaperTitle)", desc: "If the post is about a paper, this shows a paper card under the title.", example: "Attention Is All You Need" },
        { key: "PaperAuthors", label: "Paper authors (PaperAuthors)", desc: "Comma separated; more than three become \u201CA, B and 6 others\u201D.", example: "Vaswani, Shazeer, Parmar", kind: "list" },
        { key: "PaperVenue", label: "Paper venue (PaperVenue)", desc: "Where the paper appeared.", example: "NeurIPS" },
        { key: "PaperYear", label: "Paper year (PaperYear)", desc: "The year it appeared.", example: "2017", kind: "number" },
        { key: "PaperLink", label: "Paper link (PaperLink)", desc: "An arXiv id, a DOI, or any link.", example: "1706.03762" },
        { key: "PaperCode", label: "Paper code (PaperCode)", desc: "The paper's code, if there is any.", example: "https://github.com/\u2026" }
      ] },
      { name: "Place and time", fields: [
        { key: "Place", label: "Place", desc: "Where it happened.", example: bn ? "\u09AC\u09BE\u09A8\u09CD\u09A6\u09B0\u09AC\u09BE\u09A8, \u09AC\u09BE\u0982\u09B2\u09BE\u09A6\u09C7\u09B6" : "Bandarban, Bangladesh" },
        { key: "When", label: "When", desc: "When it happened, in words \u2014 shown with the place.", example: bn ? "\u09E7\u09E8\u2013\u09E7\u09EB \u0986\u0997\u09B8\u09CD\u099F \u09E8\u09E6\u09E8\u09EC" : "12\u201315 August 2026" }
      ] },
      { name: "Other", fields: [
        ...this.post.section === "tech" || this.fm.Numbered !== void 0 ? [{ key: "Numbered", label: "Numbered headings", desc: "Tech posts number their headings (1, 1.1, 2 \u2026). Turn off for a post where that looks wrong.", kind: "toggle" }] : [],
        { key: "Pinned", label: "Pinned", desc: "Shows on the film strip at the top of the section's page.", kind: "toggle" },
        { key: "Draft", label: "Draft", desc: "Drafts stay off the site until published.", kind: "toggle" },
        { key: "Translation", label: "Translation key", desc: "Links the English and Bangla versions; both must carry the same key. The translation command sets this \u2014 edit only to fix a mismatch.", example: "stop-mocking-db" },
        {
          key: "TranslatedFrom",
          label: "Translated from",
          desc: "Only on the translated version: which language it was translated from.",
          kind: "dropdown",
          options: [
            ["", "\u2014 none \u2014"],
            ["en", "English"],
            ["bn", "Bangla"],
            ...this.v.TranslatedFrom && !["en", "bn"].includes(this.v.TranslatedFrom) ? [[this.v.TranslatedFrom, this.v.TranslatedFrom]] : []
          ]
        }
      ] }
    ];
  }
  onOpen() {
    this.setTitle("Post details");
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    const groups = this.groups();
    const unset = groups.flatMap((g) => g.fields.filter((f) => f.key !== "Title" && f.kind !== "toggle" && !this.isSet(f.key)).map((f) => ({ group: g.name, field: f })));
    if (unset.length) {
      el.createDiv({ cls: "hs-prop-add-label", text: "Add a property \u2014 tap one to fill it in:" });
      const chips = el.createDiv("hs-tag-chips");
      for (const { group, field: field2 } of unset) {
        const chip = chips.createEl("button", {
          cls: "hs-tag-chip",
          attr: { type: "button", title: field2.desc },
          text: field2.example ? `${field2.label.split(" (")[0]} \u2014 ${field2.example}` : field2.label.split(" (")[0]
        });
        chip.onclick = () => {
          chip.remove();
          this.openGroup(group);
          this.land(field2.key);
        };
      }
    }
    for (const group of groups) {
      const open = group.name === "Main" || group.fields.some((f) => this.isSet(f.key));
      const header = el.createEl("button", { cls: "hs-prop-group", attr: { type: "button" } });
      const body = el.createDiv("hs-prop-body");
      this.headers.set(group.name, header);
      this.bodies.set(group.name, body);
      const setKeys = group.fields.filter((f) => this.isSet(f.key)).map((f) => f.label.split(" (")[0]);
      header.dataset.summary = setKeys.length ? setKeys.join(", ") : "nothing set";
      header.onclick = () => this.toggleGroup(group.name);
      body.toggle(open);
      this.paintHeader(group.name, open);
      for (const field2 of group.fields) this.drawField(body, field2);
    }
    if (this.fm.Photos !== void 0)
      new import_obsidian11.Setting(el).setName("Photo folder (Photos)").setDesc(`This post's photos live in photos/${str(this.fm.Photos)}/ (shared with its translation). The plugin manages this; it isn't edited here.`);
    if (this.fm.Sample)
      new import_obsidian11.Setting(el).setName("Sample").setDesc("This is dummy content (Sample: true). Delete sample posts before the real ones go up.");
    if (this.focus) this.land(this.focus === "title" ? "Title" : "Description");
    new import_obsidian11.Setting(el).addButton((b) => b.setButtonText("Cancel").onClick(() => this.close())).addButton((b) => b.setButtonText("Save").setCta().onClick(() => void this.save()));
  }
  paintHeader(name, open) {
    const header = this.headers.get(name);
    if (header) header.setText(`${open ? "\u25BE" : "\u25B8"} ${name} \u2014 ${header.dataset.summary ?? ""}`);
  }
  toggleGroup(name) {
    const body = this.bodies.get(name);
    if (!body) return;
    const open = body.style.display === "none";
    body.toggle(open);
    this.paintHeader(name, open);
  }
  openGroup(name) {
    this.bodies.get(name)?.toggle(true);
    this.paintHeader(name, true);
  }
  land(key) {
    const input = this.inputs.get(key);
    setTimeout(() => {
      input?.scrollIntoView({ block: "center" });
      input?.focus();
      if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.select();
    }, 80);
  }
  drawField(el, f) {
    const setting = new import_obsidian11.Setting(el).setName(f.label).setDesc(f.desc);
    if (f.kind === "toggle") {
      setting.addToggle((t) => t.setValue(this.toggles[f.key]).onChange((v) => this.toggles[f.key] = v));
      return;
    }
    if (f.kind === "dropdown") {
      setting.addDropdown((d) => {
        for (const [value, label] of f.options ?? []) d.addOption(value, label);
        d.setValue(this.v[f.key] ?? "").onChange((v) => this.v[f.key] = v);
        this.inputs.set(f.key, d.selectEl);
      });
      return;
    }
    if (f.key === "Description") {
      const count2 = el.createDiv("hs-desc-count");
      const meter = () => {
        const n = (this.v.Description ?? "").trim().length;
        count2.setText(`${n} characters${n < 50 ? " \u2014 a bit short" : n > 170 ? " \u2014 Google will cut it" : n >= 100 && n <= 160 ? " \u2014 good length" : ""}`);
        count2.toggleClass("is-warn", n < 50 || n > 170);
        count2.toggleClass("is-good", n >= 100 && n <= 160);
      };
      setting.addTextArea((t) => {
        t.setValue(this.v.Description).setPlaceholder("One or two sentences about the post.").onChange((v) => {
          this.v.Description = v;
          meter();
        });
        t.inputEl.rows = 3;
        t.inputEl.addClass("hs-desc-input");
        this.inputs.set(f.key, t.inputEl);
      });
      el.appendChild(count2);
      meter();
      return;
    }
    let input = null;
    setting.addText((t) => {
      input = t.inputEl;
      t.setValue(this.v[f.key] ?? "").setPlaceholder(f.example ?? "").onChange((v) => this.v[f.key] = v);
      if (f.kind === "date") t.inputEl.type = "date";
      if (f.kind === "number") {
        t.inputEl.type = "number";
        t.inputEl.inputMode = "numeric";
      }
      this.inputs.set(f.key, t.inputEl);
    });
    const chipValues = f.key === "Tags" ? this.allTags : f.chips ?? [];
    if (!chipValues.length) return;
    const chips = el.createDiv("hs-tag-chips" + (chipValues.length > 24 ? " hs-chips-scroll" : ""));
    const draw2 = () => {
      chips.empty();
      const have = new Set(list3(this.v[f.key]).map((s) => s.toLowerCase()));
      const shown = chipValues.filter((c) => f.chipAppend || f.key === "Tags" ? !have.has(c.toLowerCase()) : c !== this.v[f.key]);
      for (const value of f.key === "Tags" ? shown.slice(0, 24) : shown) {
        const chip = chips.createEl("button", { cls: "hs-tag-chip", text: value, attr: { type: "button" } });
        chip.onclick = () => {
          this.v[f.key] = f.chipAppend || f.key === "Tags" ? [...list3(this.v[f.key]), value].join(", ") : value;
          if (input) input.value = this.v[f.key];
          draw2();
        };
      }
    };
    draw2();
  }
  async save() {
    if (!this.v.Title.trim()) return new import_obsidian11.Notice("The post needs a title.");
    const v = this.v;
    const text2 = (fm, key) => {
      if (v[key]?.trim()) fm[key] = v[key].trim();
      else delete fm[key];
    };
    const num3 = (fm, key) => {
      const n = parseInt(v[key], 10);
      if (v[key].trim() && !Number.isNaN(n)) fm[key] = n;
      else delete fm[key];
    };
    const names = (fm, key, lower = false) => {
      const items = [...new Set(list3(v[key]).map((s) => lower ? s.toLowerCase() : s))];
      if (items.length) fm[key] = items;
      else delete fm[key];
    };
    await this.app.fileManager.processFrontMatter(this.post.file, (fm) => {
      fm.Title = v.Title.trim();
      for (const key of [
        "Description",
        "Published",
        "Updated",
        "Topic",
        "CoverPhoto",
        "CoverAlt",
        "PhotoSize",
        "Image",
        "Icon",
        "Series",
        "Project",
        "PaperTitle",
        "PaperVenue",
        "PaperLink",
        "PaperCode",
        "Place",
        "When",
        "Translation",
        "TranslatedFrom"
      ])
        text2(fm, key);
      names(fm, "Tags", true);
      names(fm, "PaperAuthors");
      names(fm, "PilePhotos");
      num3(fm, "SeriesPart");
      num3(fm, "PaperYear");
      if (this.post.section === "tech" || this.fm.Numbered !== void 0) {
        if (this.toggles.Numbered) delete fm.Numbered;
        else fm.Numbered = false;
      }
      if (this.toggles.Draft) fm.Draft = true;
      else delete fm.Draft;
      if (this.toggles.Pinned) fm.Pinned = true;
      else delete fm.Pinned;
    });
    new import_obsidian11.Notice("Post details saved.");
    this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
function collectTags(app, inputPrefix) {
  const counts = /* @__PURE__ */ new Map();
  for (const f of app.vault.getMarkdownFiles()) {
    if (!f.path.startsWith(inputPrefix)) continue;
    const fm = app.metadataCache.getFileCache(f)?.frontmatter;
    for (const tag2 of list3(fm?.Tags)) counts.set(tag2, (counts.get(tag2) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

// src/smartpaste.ts
var CURSOR2 = "\u2038";
var q = (s) => `"${s.replace(/"/g, "\u201D")}"`;
function oneUrl(pasted) {
  const t = pasted.trim();
  if (!t || /\s/.test(t)) return null;
  let u;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
  return u;
}
var host = (u) => u.hostname.toLowerCase().replace(/^www\./, "");
function startSeconds(v) {
  if (!v) return 0;
  if (/^\d+$/.test(v)) return parseInt(v);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(v);
  return m ? +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0) : 0;
}
function youtube(u) {
  const h = host(u);
  if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "youtu.be"].includes(h)) return null;
  let id = "";
  if (h === "youtu.be") id = u.pathname.split("/")[1] ?? "";
  else if (u.pathname === "/watch") id = u.searchParams.get("v") ?? "";
  else id = /^\/(?:shorts|live|embed|v)\/([\w-]+)/.exec(u.pathname)?.[1] ?? "";
  if (!/^[\w-]{11}$/.test(id)) return null;
  const start = startSeconds(u.searchParams.get("t") ?? u.searchParams.get("start"));
  return { text: `<?! yt ${id} title="${CURSOR2}"${start ? ` start=${start}` : ""} /?>` };
}
function spotify(u) {
  if (host(u) !== "open.spotify.com") return null;
  const m = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show)\/(\w+)/.exec(u.pathname);
  if (!m) return null;
  return { text: `<?! spotify https://open.spotify.com/${m[1]}/${m[2]} title="${CURSOR2}" artist="" /?>` };
}
function coordinates(text2) {
  const m = /^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/.exec(text2.trim());
  if (!m) return null;
  const lat = parseFloat(m[1]), lon = parseFloat(m[2]);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { text: `<?! map lat=${m[1]} lon=${m[2]} zoom=13 title="${CURSOR2}" /?>` };
}
function maps(u) {
  const h = host(u);
  const google = /(^|\.)google\.[a-z.]+$/.test(h) || h === "maps.google.com";
  if (!(google && u.pathname.startsWith("/maps")) && h !== "maps.app.goo.gl" && !(h === "goo.gl" && u.pathname.startsWith("/maps"))) return null;
  const at = /@(-?\d+\.\d+),(-?\d+\.\d+)(?:,(\d+(?:\.\d+)?)z)?/.exec(u.pathname);
  if (at) return { text: `<?! map lat=${at[1]} lon=${at[2]} zoom=${at[3] ? Math.round(parseFloat(at[3])) : 13} title="${CURSOR2}" /?>` };
  const place = /^\/maps\/place\/([^/@]+)/.exec(u.pathname)?.[1];
  const query = u.searchParams.get("q") ?? u.searchParams.get("query") ?? (place ? decodeURIComponent(place.replace(/\+/g, " ")) : null);
  if (query && !/^-?\d+\.\d+,-?\d+\.\d+$/.test(query)) return { text: `<?! map q=${q(query)} title="${CURSOR2}" /?>` };
  if (query) return coordinates(query);
  return null;
}
function codepen(u) {
  if (host(u) !== "codepen.io") return null;
  const m = /^\/([\w-]+)\/(?:pen|details|full|debug)\/(\w+)/.exec(u.pathname);
  if (!m) return null;
  return { text: `<?! pen user=${q(m[1])} id=${q(m[2])} title="${CURSOR2}" /?>` };
}
function figma(u) {
  if (host(u) !== "figma.com") return null;
  if (!/^\/(file|design|proto|board|slides)\//.test(u.pathname)) return null;
  return { text: `<?! figma ${u.href} title="${CURSOR2}" /?>` };
}
function linkcard(u) {
  return { text: `<?! linkcard ${u.href} title="${CURSOR2}" site=${q(host(u))} ?>

<?!/ linkcard ?>` };
}
function terminalOrError(pasted) {
  const text2 = pasted.replace(/\r\n?/g, "\n").trim();
  const lines3 = text2.split("\n");
  if (lines3.length < 2) return null;
  if (/^(```|~~~)/.test(text2) || text2.includes("<?!")) return null;
  const nonEmpty2 = lines3.filter((l) => l.trim());
  const frames = nonEmpty2.filter((l) => /^\s+at [\w.$<>]+\s*\(/.test(l) || /^\s*File "[^"]+", line \d+/.test(l)).length;
  const exception = nonEmpty2.some((l) => /^[\w.]+(Exception|Error)(:| )/.test(l.trim()) || /^Traceback \(most recent call last\):/.test(l.trim()));
  if (exception && frames >= 2) {
    return { text: `<?! error ?>
${text2}

@ the fix
${CURSOR2}
<?!/ error ?>` };
  }
  const commands2 = nonEmpty2.filter((l) => /^\s*\$\s+\S/.test(l) || /^PS [A-Z]:\\[^>]*>\s+\S/.test(l)).length;
  const markdown = nonEmpty2.filter((l) => /^#{1,6}\s/.test(l) || /^[-*+]\s/.test(l)).length;
  if (markdown > commands2) return null;
  if (commands2 >= 2 || commands2 === 1 && nonEmpty2.length >= 3) {
    return { text: `<?! terminal title="${CURSOR2}" ?>
${text2}
<?!/ terminal ?>` };
  }
  return null;
}
function smartPaste(pasted, selection = "") {
  if (!pasted.trim() || pasted.includes("<?!")) return null;
  const u = oneUrl(pasted);
  if (u) {
    const words = selection.trim();
    if (words && !words.includes("\n")) {
      return { text: `[${words.replace(/([[\]])/g, "\\$1")}](${u.href})`, inline: true };
    }
    if (selection) return null;
    return youtube(u) ?? spotify(u) ?? maps(u) ?? codepen(u) ?? figma(u) ?? linkcard(u);
  }
  if (selection) return null;
  return coordinates(pasted) ?? terminalOrError(pasted);
}

// src/editorfonts.ts
var EDITOR_FONT_FAMILIES = [
  "Newsreader",
  // body text (the site's serif role)
  "Fraunces",
  // headings (the display role)
  "Hind Siliguri",
  // Bangla body text
  "Tiro Bangla",
  // Bangla in headings / serif fallback
  "JetBrains Mono"
  // code
];
function editorFontCss(fontsCss, resourcePath) {
  const keep = new Set(EDITOR_FONT_FAMILIES);
  const rules = [];
  for (const block2 of fontsCss.match(/@font-face\s*\{[^}]*\}/g) ?? []) {
    const family = /font-family:\s*['"]([^'"]+)['"]/.exec(block2)?.[1];
    if (!family || !keep.has(family)) continue;
    let missing = false;
    const rule = block2.replace(/url\((["']?)\/([^)"']+)\1\)/g, (_m, _q, sitePath) => {
      const url = resourcePath(sitePath);
      if (!url) {
        missing = true;
        return "url()";
      }
      return `url("${url.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
    });
    if (!missing) rules.push(rule);
  }
  return rules.join("\n");
}

// src/toolbar.ts
var import_obsidian12 = require("obsidian");
function wrap(editor, marker) {
  const from = editor.getCursor("from"), to = editor.getCursor("to");
  const sel = editor.getSelection();
  const before = editor.getRange({ line: from.line, ch: Math.max(0, from.ch - marker.length) }, from);
  const after = editor.getRange(to, { line: to.line, ch: to.ch + marker.length });
  if (sel && before === marker && after === marker) {
    editor.replaceRange(sel, { line: from.line, ch: from.ch - marker.length }, { line: to.line, ch: to.ch + marker.length });
    editor.setSelection({ line: from.line, ch: from.ch - marker.length }, { line: to.line, ch: to.ch - marker.length });
  } else if (sel.startsWith(marker) && sel.endsWith(marker) && sel.length > marker.length * 2) {
    const inner = sel.slice(marker.length, -marker.length);
    editor.replaceSelection(inner);
    editor.setSelection(from, { line: from.line, ch: from.ch + inner.length });
  } else {
    editor.replaceSelection(marker + sel + marker);
    editor.setSelection(
      { line: from.line, ch: from.ch + marker.length },
      sel ? { line: to.line, ch: to.ch + marker.length } : { line: from.line, ch: from.ch + marker.length }
    );
  }
  editor.focus();
}
function lines2(editor) {
  return [editor.getCursor("from").line, editor.getCursor("to").line];
}
function prefix(editor, mark) {
  const [a, b] = lines2(editor);
  const all = Array.from({ length: b - a + 1 }, (_, i) => editor.getLine(a + i));
  const has = all.filter((l) => l.trim()).every((l) => l.startsWith(mark));
  all.forEach((l, i) => {
    if (!l.trim() && b > a) return;
    editor.setLine(a + i, has ? l.slice(mark.length) : mark + l);
  });
  editor.focus();
}
function heading2(editor) {
  const line = editor.getCursor().line;
  const text2 = editor.getLine(line);
  const m = /^(#{1,6}) /.exec(text2);
  const next = !m ? "## " : m[1].length < 3 ? "#".repeat(m[1].length + 1) + " " : "";
  editor.setLine(line, next + text2.slice(m ? m[0].length : 0));
  editor.focus();
}
function link4(editor) {
  const sel = editor.getSelection();
  const from = editor.getCursor("from");
  if (/^https?:\/\//.test(sel.trim())) {
    editor.replaceSelection(`[](${sel.trim()})`);
    editor.setCursor({ line: from.line, ch: from.ch + 1 });
  } else {
    editor.replaceSelection(`[${sel}]()`);
    editor.setCursor({ line: from.line, ch: from.ch + sel.length + 3 });
  }
  editor.focus();
}
var BUTTONS = [
  { icon: "heading-2", label: "Heading (tap again for smaller, again for none)", run: (e) => heading2(e) },
  { icon: "bold", label: "Bold", run: (e) => wrap(e, "**") },
  { icon: "italic", label: "Italic", run: (e) => wrap(e, "*") },
  { icon: "link", label: "Link", run: (e) => link4(e) },
  { icon: "quote", label: "Quote", run: (e) => prefix(e, "> ") },
  { icon: "list", label: "List", run: (e) => prefix(e, "- ") },
  { icon: "minus", label: "Divider line", run: (e, a) => a.divider(e) },
  { icon: "blocks", label: "Add a block", run: (e, a) => a.block(e) },
  { icon: "image-plus", label: "Add photos", run: (e, a) => a.photo(e) }
];
function attachToolbar(view, actions) {
  const bar = view.containerEl.createDiv("hs-toolbar is-hidden");
  let typing = false, covered = 0, keyboardUp = false;
  const paint = () => {
    bar.toggleClass("is-hidden", !typing);
    bar.style.transform = `translateY(calc(${typing ? "0%" : "110%"} - ${covered}px))`;
  };
  const setTyping = (on) => {
    if (typing !== on) {
      typing = on;
      paint();
    }
  };
  for (const b of BUTTONS) {
    const btn = bar.createEl("button", { cls: "hs-toolbar-btn", attr: { type: "button", "aria-label": b.label, title: b.label } });
    (0, import_obsidian12.setIcon)(btn, b.icon);
    let touch = null;
    let firedAt = 0;
    const fire = () => {
      firedAt = Date.now();
      b.run(view.editor, actions);
    };
    btn.addEventListener("touchstart", (e) => {
      const t = e.changedTouches[0];
      touch = { id: t.identifier, x: t.clientX, y: t.clientY, scroll: bar.scrollLeft };
      btn.addClass("is-down");
    }, { passive: true });
    btn.addEventListener("touchmove", (e) => {
      const t = e.changedTouches[0];
      if (touch && Math.hypot(t.clientX - touch.x, t.clientY - touch.y) > 24) btn.removeClass("is-down");
    }, { passive: true });
    btn.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0];
      btn.removeClass("is-down");
      if (!touch || t.identifier !== touch.id) {
        touch = null;
        return;
      }
      const tap = Math.hypot(t.clientX - touch.x, t.clientY - touch.y) <= 24 && Math.abs(bar.scrollLeft - touch.scroll) <= 4;
      touch = null;
      if (tap) {
        e.preventDefault();
        fire();
      }
    });
    btn.addEventListener("touchcancel", () => {
      touch = null;
      btn.removeClass("is-down");
    });
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      if (Date.now() - firedAt > 700) fire();
    });
  }
  view.contentEl.addClass("hs-has-toolbar");
  const onFocusIn = () => setTyping(true);
  const onFocusOut = (e) => {
    const to = e.relatedTarget;
    if (!to || !view.contentEl.contains(to) && !bar.contains(to)) setTyping(false);
  };
  let tapAt = null;
  const onDown = (e) => {
    tapAt = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e) => {
    if (tapAt && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) <= 10) setTyping(true);
    tapAt = null;
  };
  view.contentEl.addEventListener("focusin", onFocusIn);
  view.contentEl.addEventListener("focusout", onFocusOut);
  view.contentEl.addEventListener("pointerdown", onDown);
  view.contentEl.addEventListener("pointerup", onUp);
  if (view.contentEl.contains(document.activeElement)) setTyping(true);
  const vv = window.visualViewport;
  const lift = () => {
    if (!vv) return;
    const now = window.innerHeight - vv.height - vv.offsetTop;
    covered = now > 40 ? now : 0;
    if (covered && view.contentEl.contains(document.activeElement)) {
      keyboardUp = true;
      typing = true;
    } else if (!covered && keyboardUp) {
      keyboardUp = false;
      typing = false;
    }
    paint();
  };
  vv?.addEventListener("resize", lift);
  vv?.addEventListener("scroll", lift);
  paint();
  bar.hsCleanup = () => {
    vv?.removeEventListener("resize", lift);
    vv?.removeEventListener("scroll", lift);
    view.contentEl.removeEventListener("focusin", onFocusIn);
    view.contentEl.removeEventListener("focusout", onFocusOut);
    view.contentEl.removeEventListener("pointerdown", onDown);
    view.contentEl.removeEventListener("pointerup", onUp);
    view.contentEl.removeClass("hs-has-toolbar");
  };
  return bar;
}
function detachToolbar(bar) {
  bar.hsCleanup?.();
  bar.remove();
}

// src/explorer.ts
var import_obsidian13 = require("obsidian");
var USEFUL = /\.(md|jpe?g|png|webp|gif|pdf)$/i;
var SHOWN_TOP = ["input", "photos", "docs"];
var ALSO_HIDDEN = ["docs/guidebook/shots"];
function hiddenFolders(app, root) {
  const base = root ? root + "/" : "";
  const useful = /* @__PURE__ */ new Map();
  const walk = (folder) => {
    let any = false;
    for (const c of folder.children) {
      if (c instanceof import_obsidian13.TFolder) any = walk(c) || any;
      else if (c instanceof import_obsidian13.TFile && USEFUL.test(c.name)) any = true;
    }
    useful.set(folder.path, any);
    return any;
  };
  const top = root ? app.vault.getAbstractFileByPath(root) : app.vault.getRoot();
  if (!(top instanceof import_obsidian13.TFolder)) return [];
  walk(top);
  const out = [];
  for (const [path, any] of [...useful].sort((a, b) => a[0].length - b[0].length)) {
    if (path === top.path || path === "/") continue;
    const rel = path.slice(base.length);
    if (!rel || rel.startsWith(".")) continue;
    const first = rel.split("/")[0];
    const parentHidden = rel.includes("/") && out.some((p) => path.startsWith(p + "/"));
    if (parentHidden) continue;
    if (!rel.includes("/") ? !SHOWN_TOP.includes(first) : !any || ALSO_HIDDEN.includes(rel)) out.push(path);
  }
  return out;
}
function hidingCss(paths) {
  return paths.map((p) => `.nav-folder:has(> .nav-folder-title[data-path="${p.replace(/["\\]/g, "\\$&")}"])`).join(",\n") + (paths.length ? " { display: none; }" : "");
}

// src/main.ts
var import_view2 = require("@codemirror/view");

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
    const count2 = u32(entry + 4);
    const off = count2 > 4 ? u32(entry + 8) : entry + 8;
    let s = "";
    for (let i = 0; i < count2 - 1; i++) s += String.fromCharCode(v.getUint8(tiff + off + i));
    return s;
  };
  const raw = (exifPtr !== null ? read(find(u32(exifPtr + 8), 36867)) : null) ?? read(find(ifd0, 306));
  const m = raw && /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(raw);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

// src/main.ts
var DEFAULTS = {
  siteRoot: "",
  defaultLang: "bn",
  maxSize: 2400,
  quality: 0.85,
  pullOnOpen: true,
  pushAfterPublish: true,
  githubRepo: "",
  githubToken: "",
  tidyFiles: true,
  writingToolbar: true,
  smartPaste: true,
  slashMenu: true,
  editorFonts: true,
  liveBlocks: true,
  websiteTheme: true
};
var IMAGE3 = /\.(jpe?g|png|webp|gif)$/i;
var q2 = (s) => `"${s.replace(/"/g, "\u201D")}"`;
var attr2 = (k, v) => v.trim() ? ` ${k}=${q2(v.trim())}` : "";
var SitePlugin = class extends import_obsidian14.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULTS;
    /** The post last open in an editor, for the preview to fall back on. */
    this.lastPost = null;
    /** The site owner's name, for blocks that sign things (receipts, comments …). */
    this.author = "";
    this.known = null;
    this.fonts = null;
    /** Redraws which folders the file list hides. */
    this.tidy = () => {
    };
    /** Re-attach the top buttons and writing toolbar (after a settings change). */
    this.refreshChrome = () => {
    };
    /** The injected @font-face rules for the editor, and the siteRoot they were read for. */
    this.fontStyle = null;
    this.fontCssFor = null;
    /** Re-read the fonts after the site folder changes (not on every keystroke). */
    this.reapplyFonts = (0, import_obsidian14.debounce)(() => {
      void this.applyEditorFonts();
    }, 800, true);
    /** Live blocks: the site's CSS/strings/icons, loaded once (see loadLiveAssets). */
    this.liveAssets = null;
    this.liveLoading = null;
    this.liveFontStyle = null;
    this.liveShapes = new PhotoShapes(() => {
      this.liveCache.clear();
      this.refreshLiveSoon();
    });
    this.liveCache = /* @__PURE__ */ new Map();
    this.refreshLiveSoon = (0, import_obsidian14.debounce)(() => this.refreshLive(), 300, true);
    this.brand = "";
    this.host = "";
  }
  /** Rebuild every editor's decorations (live blocks on/off, theme, assets, photo shapes). */
  refreshLive() {
    for (const v of this.views()) {
      const cm = v.editor.cm;
      cm?.dispatch({ effects: refreshLiveBlocks.of(null) });
    }
  }
  /**
   * The site's stylesheet for live blocks, scoped for a shadow root and parsed
   * once into a constructable stylesheet every widget adopts — so ten drawn
   * blocks cost one CSS parse, not ten. Strings and icons come along; the
   * @font-face rules go at document level (shadow roots can't be trusted
   * with them), pointing into the vault like the editor fonts.
   */
  loadLiveAssets() {
    if (!this.settings.liveBlocks) return Promise.resolve();
    return this.liveLoading ?? (this.liveLoading = (async () => {
      try {
        const read = async (p) => {
          const path = (0, import_obsidian14.normalizePath)(p);
          return await this.app.vault.adapter.exists(path) ? this.app.vault.adapter.read(path) : "";
        };
        const site = await read(this.path("output/css/site.css")) || await read(`${this.manifest.dir}/site.css`);
        const blocks = await read(this.path("input/css/blocks.css"));
        const strings = {
          en: await this.strings("en"),
          bn: await this.strings("bn")
        };
        const css = scopeSiteCss(site + "\n" + blocks + "\n" + styleText(strings.en) + "\n" + styleText(strings.bn).replace(":root", ':host([lang="bn"])'));
        let sheet = css;
        try {
          const adopted = new CSSStyleSheet();
          adopted.replaceSync(css);
          sheet = adopted;
        } catch {
        }
        this.liveAssets = { sheet, icons: await this.siteIcons(), strings, version: `${site.length}:${blocks.length}:${Date.now()}` };
        this.liveCache.clear();
        const fontsCss = await read(this.path("input/css/fonts.css"));
        if (fontsCss) {
          this.liveFontStyle ?? (this.liveFontStyle = document.head.createEl("style", { attr: { id: "hs-live-fonts" } }));
          this.liveFontStyle.textContent = allFontCss(fontsCss, (sitePath) => {
            const file = this.path(`input/${sitePath}`);
            return this.app.vault.getAbstractFileByPath(file) ? this.app.vault.adapter.getResourcePath(file) : null;
          });
        }
        this.refreshLive();
      } catch (e) {
        console.error("hasib site: live blocks", e);
      }
    })());
  }
  /** One shortcode as the site draws it, for the editor widget. Null keeps the chip. */
  renderLive(file, s, momentLook) {
    const post = this.post(file);
    const assets = this.liveAssets;
    if (!post || !assets) return null;
    const photo = (name) => {
      const url = this.photoUrl(file, name);
      return url ? this.liveShapes.info(url) : null;
    };
    const key = `${file.path}|${assets.version}|${momentLook ?? ""}|${JSON.stringify(s)}`;
    let html2 = this.liveCache.get(key);
    if (html2 === void 0) {
      try {
        const r = new Renderer({
          body: "",
          lang: post.lang,
          folder: post.folder,
          strings: assets.strings[post.lang],
          photo,
          author: this.author,
          seed: file.basename
        });
        html2 = r.shortcode(s);
        if (s.name === "moment" && momentLook)
          html2 = `<section class="leg leg--${momentLook}">${html2}</section>`;
      } catch (e) {
        html2 = `<div class="hs-missing">${s.name}: ${String(e)}</div>`;
      }
      if (this.liveCache.size > 200) this.liveCache.clear();
      this.liveCache.set(key, html2);
    }
    return {
      html: html2,
      sheet: assets.sheet,
      icons: assets.icons,
      lang: post.lang,
      theme: document.body.hasClass("theme-dark") ? "dark" : "light",
      section: post.section,
      version: assets.version
    };
  }
  /**
   * The site's fonts in the editor: @font-face rules from input/css/fonts.css,
   * pointing at the font files in the vault, plus the body class styles.css keys
   * the editor's font variables off. Off (or no fonts.css in the vault) removes
   * both, and Obsidian's own fonts come back. Only the subsets a post's text
   * needs are ever loaded, so this costs the phone almost nothing.
   */
  async applyEditorFonts() {
    const on = this.settings.editorFonts;
    document.body.toggleClass("hs-site-fonts", on);
    if (!on) {
      this.fontStyle?.remove();
      this.fontStyle = null;
      this.fontCssFor = null;
      return;
    }
    if (this.fontStyle && this.fontCssFor === this.settings.siteRoot) return;
    const root = this.settings.siteRoot;
    let css = "";
    try {
      const p = this.path("input/css/fonts.css");
      if (await this.app.vault.adapter.exists(p) && await this.app.vault.adapter.exists(this.path("input/fonts"))) {
        css = editorFontCss(await this.app.vault.adapter.read(p), (sitePath) => {
          const file = this.path(`input/${sitePath}`);
          return this.app.vault.adapter.getResourcePath(file);
        });
      }
    } catch (e) {
      console.error("hasib site: editor fonts", e);
    }
    if (!this.settings.editorFonts || this.settings.siteRoot !== root) return;
    this.fontStyle ?? (this.fontStyle = document.head.createEl("style", { attr: { id: "hs-editor-fonts" } }));
    this.fontStyle.textContent = css;
    this.fontCssFor = root;
  }
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    const failed = [];
    const step = (name, run) => {
      try {
        run();
      } catch (e) {
        console.error(`hasib site: ${name}`, e);
        failed.push(`${name}: ${e?.message ?? e}`);
      }
    };
    step("settings", () => this.addSettingTab(new SiteSettings(this.app, this)));
    step("site fonts in the editor", () => {
      void this.applyEditorFonts();
      this.register(() => {
        document.body.removeClass("hs-site-fonts");
        this.fontStyle?.remove();
        this.fontStyle = null;
        this.fontCssFor = null;
      });
    });
    step("website theme", () => {
      document.body.toggleClass("hs-site-theme", this.settings.websiteTheme);
      this.register(() => document.body.removeClass("hs-site-theme"));
    });
    step("editor chips and live blocks", () => {
      this.registerEditorExtension(shortcodeHighlighter(
        (file, photo) => this.photoUrl(file, photo),
        (view, at) => this.editAt(view, at),
        { enabled: () => this.settings.liveBlocks, render: (file, sc, look) => this.renderLive(file, sc, look) }
      ));
      void this.loadLiveAssets();
      const observer = new MutationObserver(() => this.refreshLive());
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      this.register(() => {
        observer.disconnect();
        this.liveFontStyle?.remove();
        this.liveFontStyle = null;
      });
    });
    step("preview follows the cursor", () => {
      const follow = (0, import_obsidian14.debounce)((file, line) => {
        for (const l of this.app.workspace.getLeavesOfType(PREVIEW)) l.view.follow(file, line);
      }, 250, true);
      this.registerEditorExtension(import_view2.EditorView.updateListener.of((u) => {
        if (!u.selectionSet && !u.docChanged) return;
        const file = u.state.field(import_obsidian14.editorInfoField, false)?.file;
        if (file && this.app.workspace.getLeavesOfType(PREVIEW).length) follow(file, u.state.doc.lineAt(u.state.selection.main.head).number - 1);
      }));
    });
    step("suggestions", () => this.registerEditorSuggest(new ShortcodeSuggest(this)));
    step("panes", () => {
      this.registerView(PREVIEW, (leaf) => new PreviewView(leaf, this));
      this.registerView(DASHBOARD, (leaf) => new DashboardView(leaf, this));
      this.registerView(LIBRARY, (leaf) => new LibraryView(leaf, this));
    });
    step("deploy status", () => {
      this.deploy = new DeployWatch(this.addStatusBarItem(), () => this.repo(), () => this.settings.githubToken, (id) => this.registerInterval(id));
    });
    void this.readProfile();
    this.app.workspace.onLayoutReady(() => {
      if (this.settings.pullOnOpen) window.setTimeout(() => {
        try {
          runGit(this.app, "pull", true);
        } catch (e) {
          console.error("hasib site: pull", e);
        }
      }, 3e3);
    });
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian14.MarkdownView && this.post(leaf.view.file)) this.lastPost = leaf.view.file;
    }));
    const actions = [
      { id: "add-photos", group: "Write", name: "Add photos", icon: "image-plus", editor: true, top: true, run: (e) => this.addPhotosAny(e) },
      { id: "moment", group: "Write", name: "Add a moment (a stop on a trip)", icon: "map-pin", editor: true, top: true, run: (e) => this.addMoment(e) },
      { id: "block", group: "Write", name: "Add a block (tldr, quote, steps \u2026)", icon: "blocks", editor: true, top: true, run: (e) => new BlockModal(this.app, e).open() },
      { id: "divider", group: "Write", name: "Add a divider line", icon: "minus", editor: true, run: (e) => new DividerModal(this.app, e).open() },
      { id: "edit", group: "Write", name: "Change the shortcode under the cursor (\u270E)", icon: "pencil", editor: true, top: true, run: (e) => this.editAtCursor(e) },
      { id: "preview", group: "See", name: "Site preview", icon: "eye", run: () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost) },
      { id: "share", group: "See", name: "How it looks when shared (Facebook, WhatsApp)", icon: "share-2", editor: true, run: () => this.shareCard() },
      { id: "publish", group: "Publish", name: "Check and publish", icon: "send", editor: true, top: true, run: () => this.checkPost(true) },
      { id: "check", group: "Publish", name: "Check the post (photos, alt text, links)", icon: "list-checks", editor: true, run: () => this.checkPost(false) },
      { id: "github-publish", group: "Publish", name: "Publish with GitHub (no GitSync needed)", icon: "github", editor: true, run: () => this.publishGithub() },
      { id: "details", group: "This post", name: "Post details (title, description, tags \u2026)", icon: "list", editor: true, top: true, run: () => this.postDetails() },
      { id: "cover", group: "This post", name: "Choose the cover photo", icon: "image", editor: true, run: () => this.chooseCover() },
      { id: "series", group: "This post", name: "Series: add to one or change the part", icon: "list-ordered", editor: true, run: () => this.series() },
      { id: "translate", group: "This post", name: "Translation (\u09AC\u09BE\u0982\u09B2\u09BE \u21C4 English)", icon: "languages", editor: true, run: () => this.translation() },
      { id: "pinned", group: "This post", name: "Pin or unpin", icon: "pin", editor: true, run: () => this.togglePinned() },
      { id: "updated", group: "This post", name: "Mark as updated today", icon: "calendar-check", editor: true, run: () => this.markUpdated() },
      { id: "new-post", group: "Site", name: "New post", icon: "file-plus", run: () => this.newPost() },
      { id: "dashboard", group: "Site", name: "All posts", icon: "layout-list", run: () => DashboardView.open(this) },
      { id: "library", group: "Site", name: "All photos", icon: "images", run: () => LibraryView.open(this) },
      { id: "push", group: "Git", name: "Commit and push", icon: "upload-cloud", run: () => this.push() },
      { id: "pull", group: "Git", name: "Pull the latest", icon: "download-cloud", run: () => runGit(this.app, "pull") },
      { id: "github-pull-all", group: "Git", name: "Pull from GitHub (posts, photos, plugin)", icon: "github", run: () => this.pullGithubAll() },
      { id: "github-pull", group: "Git", name: "Pull this post from GitHub", icon: "download", editor: true, run: () => this.pullGithub() },
      { id: "github-reset", group: "Git", name: "Reset to GitHub (discard my local changes)", icon: "history", run: () => this.resetGithub() },
      { id: "deploy", group: "Git", name: "Check the deploy on GitHub", icon: "activity", run: () => this.deploy?.watch(0) }
    ];
    step("commands", () => {
      for (const a of actions) {
        if (a.editor) this.addCommand({ id: a.id, name: a.name, icon: a.icon, editorCallback: (e) => a.run(e) });
        else this.addCommand({ id: a.id, name: a.name, icon: a.icon, callback: () => a.run(null) });
      }
      this.addCommand({ id: "use-photos", name: "Use photos already in the post's folder", icon: "images", editorCallback: (e) => this.usePhotos(e) });
      this.addCommand({ id: "menu", name: "Post tools", icon: "pen-line", callback: () => this.openMenu(actions) });
      this.addRibbonIcon("pen-line", "Post tools", () => this.openMenu(actions));
      this.addRibbonIcon("eye", "Site preview", () => PreviewView.open(this, this.app.workspace.getActiveFile() ?? this.lastPost));
      this.addRibbonIcon("layout-list", "All posts", () => DashboardView.open(this));
      this.addRibbonIcon("images", "All photos", () => LibraryView.open(this));
    });
    this.registerEvent(this.app.workspace.on("editor-menu", (menu, editor) => {
      if (!this.post()) return;
      for (const a of actions.filter((x) => x.top)) menu.addItem((i) => i.setTitle(a.name).setIcon(a.icon).setSection("site").onClick(() => a.run(editor)));
      menu.addItem((i) => i.setTitle("More post tools\u2026").setIcon("pen-line").setSection("site").onClick(() => this.openMenu(actions)));
    }));
    const buttons = () => {
      try {
        this.buttons(actions);
      } catch (e) {
        console.error("hasib site: buttons", e);
      }
    };
    this.refreshChrome = buttons;
    this.registerEvent(this.app.workspace.on("active-leaf-change", buttons));
    step("buttons at the top of a post", () => {
      this.app.workspace.onLayoutReady(buttons);
      this.registerEvent(this.app.workspace.on("file-open", buttons));
      this.registerEvent(this.app.workspace.on("layout-change", buttons));
      this.register(() => {
        for (const v of this.views()) {
          const view = v;
          view.hsButtons?.forEach((b) => b.remove());
          delete view.hsButtons;
          const tb = view;
          if (tb.hsToolbar) {
            detachToolbar(tb.hsToolbar);
            delete tb.hsToolbar;
          }
        }
      });
    });
    const takeImages = (files, evt, editor) => {
      const images = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
      const post = this.post(this.views().find((v) => v.editor === editor)?.file ?? null);
      if (!images.length || !post || evt.defaultPrevented) return;
      evt.preventDefault();
      void this.prepare(images).then((picks) => {
        if (picks.length) new PhotoModal(this, editor, post, picks).open();
      });
    };
    step("tidy file list", () => {
      const style = document.head.createEl("style", { attr: { id: "hs-tidy-files" } });
      this.register(() => style.remove());
      this.tidy = () => {
        style.textContent = this.settings.tidyFiles ? hidingCss(hiddenFolders(this.app, this.settings.siteRoot)) : "";
      };
      const soon = (0, import_obsidian14.debounce)(() => this.tidy(), 800, true);
      this.app.workspace.onLayoutReady(() => {
        this.tidy();
        this.registerEvent(this.app.vault.on("create", soon));
        this.registerEvent(this.app.vault.on("delete", soon));
        this.registerEvent(this.app.vault.on("rename", soon));
      });
    });
    step("pasting photos", () => {
      this.registerEvent(this.app.workspace.on("editor-paste", (evt, editor) => takeImages(evt.clipboardData?.files, evt, editor)));
      this.registerEvent(this.app.workspace.on("editor-drop", (evt, editor) => takeImages(evt.dataTransfer?.files, evt, editor)));
    });
    step("smart paste", () => {
      this.registerEvent(this.app.workspace.on("editor-paste", (evt, editor) => {
        if (!this.settings.smartPaste || evt.defaultPrevented) return;
        if (Array.from(evt.clipboardData?.files ?? []).some((f) => f.type.startsWith("image/"))) return;
        const file = this.views().find((v) => v.editor === editor)?.file ?? null;
        if (!this.post(file)) return;
        const text2 = evt.clipboardData?.getData("text/plain") ?? "";
        const made = smartPaste(text2, editor.getSelection());
        if (!made) return;
        const at = editor.posToOffset(editor.getCursor("from"));
        const whole = editor.getValue();
        const fm = /^---\r?\n[\s\S]*?\r?\n---/.exec(whole);
        if (fm && at < fm[0].length) return;
        if ((whole.slice(0, at).match(/^```/gm) ?? []).length % 2 === 1) return;
        if (findAll(whole, true).some((x) => at > x.from && at < x.to)) return;
        evt.preventDefault();
        if (made.inline) {
          editor.replaceSelection(made.text);
          editor.focus();
        } else insert(editor, made.text);
      }));
    });
    if (failed.length) new import_obsidian14.Notice(`hasib site: some parts didn't start. Send this to fix it:
${failed.join("\n")}`, 0);
  }
  /** The buttons at the top of each open post (and none on other notes). */
  buttons(actions) {
    for (const v of this.views()) {
      const view = v;
      const wantToolbar = import_obsidian14.Platform.isMobile && this.settings.writingToolbar && view.getMode() === "source" && !!this.post(view.file);
      if (wantToolbar && !view.hsToolbar) {
        view.hsToolbar = attachToolbar(view, {
          photo: (e) => this.addPhotosAny(e),
          block: (e) => new BlockModal(this.app, e).open(),
          divider: (e) => new DividerModal(this.app, e).open()
        });
      } else if (!wantToolbar && view.hsToolbar) {
        detachToolbar(view.hsToolbar);
        delete view.hsToolbar;
      }
      const isPost = !!this.post(view.file);
      if (isPost && !view.hsButtons) {
        view.hsButtons = [
          view.addAction("pen-line", "Post tools", () => this.openMenu(actions)),
          view.addAction("eye", "Site preview", () => PreviewView.open(this, view.file)),
          view.addAction("image-plus", "Add photos", () => this.addPhotosAny(view.editor))
        ];
      } else if (!isPost && view.hsButtons) {
        view.hsButtons.forEach((b) => b.remove());
        delete view.hsButtons;
      }
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  /** The open notes' views. Tabs Obsidian hasn't loaded yet (after a restart) have no editor, so they're left out. */
  views() {
    return this.app.workspace.getLeavesOfType("markdown").map((l) => l.view).filter((v) => v instanceof import_obsidian14.MarkdownView && !!v.editor);
  }
  // ------------------------------------------------------------------ paths
  path(p) {
    return (0, import_obsidian14.normalizePath)(this.settings.siteRoot ? `${this.settings.siteRoot}/${p}` : p);
  }
  /** The post in a file; with no argument, the active file. A tab not loaded yet has no file: that's no post. */
  post(...args) {
    const file = args.length ? args[0] : this.app.workspace.getActiveFile();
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
    if (!p) new import_obsidian14.Notice("Open a post first (a file under input/).");
    return p;
  }
  photoFolder(post) {
    return this.path(`photos/${post.folder}`);
  }
  photoUrl(file, photo) {
    const post = this.post(file);
    if (!post) return null;
    const f = this.app.vault.getAbstractFileByPath(`${this.photoFolder(post)}/${photo}`);
    return f instanceof import_obsidian14.TFile ? this.app.vault.getResourcePath(f) : null;
  }
  shot(name) {
    const f = this.app.vault.getAbstractFileByPath(this.path(`docs/guidebook/shots/${name}.jpg`));
    return f instanceof import_obsidian14.TFile ? this.app.vault.getResourcePath(f) : null;
  }
  photosIn(post) {
    const prefix2 = this.photoFolder(post) + "/";
    return this.app.vault.getFiles().filter((f) => f.path.startsWith(prefix2) && !f.path.slice(prefix2.length).includes("/") && IMAGE3.test(f.name)).sort((a, b) => a.name.localeCompare(b.name));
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
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView)?.editor ?? null;
    new ActionModal(this.app, actions.filter((a) => !a.editor || editor && this.post()), (a) => a.run(editor)).open();
  }
  async importFromPhone(_post, multiple = true) {
    return this.prepare(await pickFiles(multiple));
  }
  /** Photos from outside the vault, made ready: upright, shrunk, EXIF gone (but the date kept). */
  async prepare(files) {
    if (!files.length) return [];
    const note2 = new import_obsidian14.Notice(`Getting ${files.length} photo${files.length > 1 ? "s" : ""} ready\u2026`, 0);
    const picks = [];
    try {
      for (const f of files) {
        const taken = await takenAt(f);
        const p = await processPhoto(f, this.settings.maxSize, this.settings.quality);
        picks.push({ name: goodName(f.name), thumb: p.thumb, alt: "", note: "", data: p.data, taken });
      }
    } catch (e) {
      new import_obsidian14.Notice(String(e.message ?? e));
    } finally {
      note2.hide();
    }
    return picks;
  }
  /** Add photos: from the phone, or from the post's folder when it has some. */
  addPhotosAny(editor) {
    const post = this.needPost();
    if (!post) return;
    if (!this.photosIn(post).length) return void this.addPhotos(editor);
    new ChoiceModal(this.app, "Which photos?", [
      ["From the phone", () => this.addPhotos(editor)],
      ["Already in the post's folder", () => this.usePhotos(editor)]
    ]).open();
  }
  /** The editor of the open post whose photos are in this folder, if there is one. */
  editorFor(folder) {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView) ?? (this.lastPost ? this.views().find((v) => v.file === this.lastPost) : void 0);
    const post = view ? this.post(view.file) : null;
    return view && post && post.folder === folder ? view.editor : null;
  }
  /** Photos from the post's folder into the post, through the photo form. */
  placePhotos(editor, files) {
    const view = this.views().find((v) => v.editor === editor);
    const post = this.post(view?.file ?? null);
    if (!post) return;
    new PhotoModal(this, editor, post, files.map((f) => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" }))).open();
  }
  series() {
    const post = this.needPost();
    if (!post) return;
    if (!["tech", "life"].includes(post.section)) return new import_obsidian14.Notice("Only tech and life posts can be in a series.");
    new SeriesModal(this, post).open();
  }
  /** What a link on the site points at, for the checklist. */
  links() {
    const vault = this.app.vault;
    const has = (p) => !!vault.getAbstractFileByPath(this.path(p));
    const MADE = /^\/(bn\/)?(og|api|tags|series|feeds?|writing|search|photos|img|assets|css|js|fonts|resources)(\/|$)|\.(xml|json|png|jpg|webp|svg|pdf)$/;
    return {
      site: (path) => {
        const p = path.replace(/\/+$/, "").replace(/\.html$/, "");
        if (!p) return "ok";
        const md2 = [`input${p}.md`, `input${p}/index.md`].find(has);
        if (md2) {
          const f = vault.getAbstractFileByPath(this.path(md2));
          return f instanceof import_obsidian14.TFile && this.app.metadataCache.getFileCache(f)?.frontmatter?.Draft ? "draft" : "ok";
        }
        if ([`input${p}.cshtml`, `input${p}/index.cshtml`, `input${p}`, `output${p}.html`, `output${p}/index.html`, `output${p}`].some(has)) return "ok";
        return MADE.test(p) ? "ok" : "missing";
      }
    };
  }
  /** Turns an Obsidian embed (![[Pasted image.png]]) into a photo in the post's folder, through the photo form. */
  async adoptEmbed(post, embed) {
    const file = this.app.metadataCache.getFirstLinkpathDest(embed.name, post.file.path);
    if (!file) return new import_obsidian14.Notice(`Can't find ${embed.name} in the vault.`);
    const data = await this.app.vault.readBinary(file);
    const type = file.extension === "png" ? "image/png" : file.extension === "webp" ? "image/webp" : "image/jpeg";
    const picks = await this.prepare([new File([data], file.name, { type })]);
    if (!picks.length) return;
    const leaf = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view.file === post.file) ?? this.app.workspace.getLeaf(false);
    if (leaf.view.file !== post.file) await leaf.openFile(post.file);
    const editor = leaf.view.editor;
    const text2 = editor.getValue();
    const at = text2.indexOf(`[[${embed.name}`);
    const from = text2.lastIndexOf("![[", at), to = text2.indexOf("]]", at) + 2;
    if (at < 0 || from < 0) return new import_obsidian14.Notice("The embed has moved: run the check again.");
    new PhotoModal(this, editor, post, picks, { range: { from, to }, after: async () => {
      if (!/^photos\//.test(file.path.slice(this.settings.siteRoot ? this.settings.siteRoot.length + 1 : 0))) await this.app.fileManager.trashFile(file);
    } }).open();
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
    if (!files.length) return new import_obsidian14.Notice(`No photos in ${this.photoFolder(post)} yet. Use "Add photos from the phone".`);
    new PhotoChooser(this, files, true, (chosen) => {
      const picks = chosen.map((f) => ({ name: f.name, thumb: this.app.vault.getResourcePath(f), alt: "", note: "" }));
      new PhotoModal(this, editor, post, picks).open();
    }).open();
  }
  addMoment(editor) {
    const post = this.needPost();
    if (post) new MomentModal(this, editor, post).open();
  }
  chooseCover(forPost) {
    const post = forPost ?? this.needPost();
    if (!post) return;
    const files = this.photosIn(post);
    if (!files.length) return new import_obsidian14.Notice("Add photos to the post first.");
    new PhotoChooser(this, files, false, ([f]) => this.setCover(post, f.name)).open();
  }
  async setCover(post, name) {
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.CoverPhoto = name;
    });
    new import_obsidian14.Notice(`Cover: ${name}`);
  }
  /** The front-matter form: every property, grouped, with explanations and choices. */
  async postDetails(focus, forPost) {
    const post = forPost ?? this.needPost();
    if (!post) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const topics = await this.yaml("data/topics.yml");
    const options2 = topics?.[post.section] ?? [];
    const work = this.path("input/work") + "/";
    const projects = this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(work) && !f.path.slice(work.length).includes("/")).map((f) => f.basename).sort();
    const iconMap = await this.yaml("data/icons.yml");
    const icons = new Set(Object.values(iconMap ?? {}).map(String));
    try {
      const partial = await this.app.vault.adapter.read(this.path("input/_partials/_Icons.cshtml"));
      for (const m of partial.matchAll(/id="(d-[a-z0-9-]+)"/g)) icons.add("#" + m[1]);
    } catch {
    }
    const extras = {
      projects,
      series: await seriesNames(this),
      icons: [...icons].sort(),
      photos: this.photosIn(post).map((f) => f.name)
    };
    new DetailsModal(this.app, post, fm, options2, collectTags(this.app, this.path("input") + "/"), focus, extras).open();
  }
  /** From the checklist: jump to an issue in the post, opening its ✎ form when it has one. */
  async openIssue(post, issue, addPhotos = false) {
    const leaf = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view.file === post.file) ?? this.app.workspace.getLeaf(false);
    if (leaf.view.file !== post.file) await leaf.openFile(post.file);
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    const editor = leaf.view.editor;
    if (addPhotos) return this.addPhotosAny(editor);
    const text2 = editor.getValue();
    const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text2);
    const offset = Math.min((fm ? fm[0].length : 0) + (issue.at ?? 0), text2.length);
    const pos2 = editor.offsetToPos(offset);
    editor.setCursor(pos2);
    editor.scrollIntoView({ from: pos2, to: pos2 }, true);
    editor.focus();
    if (issue.edit) {
      const sc = this.shortcodeAt(editor, offset);
      if (sc) this.edit(editor, sc, post.file);
    }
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
    new import_obsidian14.Notice(now ? "Pinned: it shows in the remembered section." : "Not pinned any more.");
  }
  async markUpdated() {
    const post = this.needPost();
    if (!post) return;
    await this.app.fileManager.processFrontMatter(post.file, (fm) => {
      fm.Updated = iso(/* @__PURE__ */ new Date());
    });
    new import_obsidian14.Notice("Updated date set to today.");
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
    const view = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView);
    const text2 = view?.file === post.file ? view.editor.getValue() : await this.app.vault.read(post.file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian14.parseYaml)(m[1]) ?? {} : {};
    } catch {
      return new import_obsidian14.Notice("The front matter (between the --- lines) has a mistake in it.");
    }
    const body = m ? text2.slice(m[0].length) : text2;
    const issues = check(fm, body, this.photosIn(post).map((f) => f.name), await this.knownShortcodes(), ["tech", "life"].includes(post.section), this.links());
    new CheckModal(this, post, issues, publish, !!fm.Draft, outsideLinks(body)).open();
  }
  async publishNow(post) {
    await this.app.fileManager.processFrontMatter(post.file, (f) => {
      delete f.Draft;
    });
    if (!this.settings.pushAfterPublish) return new import_obsidian14.Notice("Draft removed. Commit and push to put it on the site.");
    new import_obsidian14.Notice("Draft removed. Pushing it to the site\u2026");
    window.setTimeout(() => this.push(this.postUrl(post)), 1500);
  }
  /** A vault path as the repo knows it (the siteRoot prefix taken off). */
  repoPath(vaultPath) {
    const root = this.settings.siteRoot;
    return root && vaultPath.startsWith(root + "/") ? vaultPath.slice(root.length + 1) : vaultPath;
  }
  /**
   * Publish this post and its photos straight through the GitHub API, so the
   * phone needs neither GitSync nor Obsidian Git. Same red-item check first.
   */
  async publishGithub() {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView);
    if (view?.file === post.file) await view.save();
    const text2 = view?.file === post.file ? view.editor.getValue() : await this.app.vault.read(post.file);
    const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
    let fm = {};
    try {
      fm = m ? (0, import_obsidian14.parseYaml)(m[1]) ?? {} : {};
    } catch {
      return new import_obsidian14.Notice("The front matter (between the --- lines) has a mistake in it.");
    }
    const body = m ? text2.slice(m[0].length) : text2;
    const errors = check(
      fm,
      body,
      this.photosIn(post).map((f) => f.name),
      await this.knownShortcodes(),
      ["tech", "life"].includes(post.section),
      this.links()
    ).filter((i) => i.level === "error");
    if (errors.length) {
      return new import_obsidian14.Notice(`Fix these first (Check the post shows them): ${errors.map((i) => i.text).join(" ")}`, 1e4);
    }
    const prefix2 = this.photoFolder(post) + "/";
    const photos = this.app.vault.getFiles().filter((f) => f.path.startsWith(prefix2) && !f.path.slice(prefix2.length).includes("/")).sort((a, b) => a.name.localeCompare(b.name));
    const since = Date.now();
    await publishWithGithub({
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      title: String(fm.Title ?? post.file.basename),
      postPath: this.repoPath(post.file.path),
      files: [post.file, ...photos].map((f) => ({
        path: this.repoPath(f.path),
        read: () => this.app.vault.readBinary(f)
      })),
      photoDir: this.repoPath(this.photoFolder(post)),
      draft: !!fm.Draft,
      removeDraft: async () => {
        await this.app.fileManager.processFrontMatter(post.file, (f) => {
          delete f.Draft;
        });
      },
      onPublished: () => void this.deploy?.watch(since, this.postUrl(post))
    });
  }
  /** Replace this post's file with GitHub's copy (photos aren't pulled). */
  async pullGithub() {
    const post = this.needPost();
    if (!post) return;
    const view = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView);
    if (view?.file === post.file) await view.save();
    await pullPostFromGithub({
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      postPath: this.repoPath(post.file.path),
      apply: async (text2) => {
        await this.app.vault.modify(post.file, text2);
      }
    });
  }
  /**
   * Pull posts, photos, data and the plugin itself from GitHub through the API,
   * so the phone needs no GitSync. Local-only files are kept unless the confirm
   * modal's delete switch is turned on.
   */
  async pullGithubAll() {
    await pullFromGithub(await this.githubOptions());
  }
  /** Reset the whole vault to GitHub's master, discarding local changes. */
  async resetGithub() {
    await resetToGithub(await this.githubOptions());
  }
  async githubOptions() {
    return {
      app: this.app,
      repo: await this.repo(),
      token: this.settings.githubToken,
      siteRoot: this.settings.siteRoot,
      openPaths: this.views().filter((v) => v.file).map((v) => this.repoPath(v.file.path)),
      flush: async () => {
        for (const v of this.views()) if (v.file) await v.save();
      }
    };
  }
  newPost() {
    new NewPostModal(this).open();
  }
  // ------------------------------------------------------------------ the site
  async readProfile() {
    try {
      const p = (0, import_obsidian14.parseYaml)(await this.app.vault.adapter.read(this.path("data/profile.yml"))) ?? {};
      this.author = String(p.name ?? "");
      this.brand = String(p.wordmark || String(p.shortName ?? "").toLowerCase());
    } catch {
    }
    try {
      this.host = /^Host:\s*(\S+)/m.exec(await this.app.vault.adapter.read(this.path("settings.yml")))?.[1] ?? "";
    } catch {
    }
  }
  /** The post's address on the live site. */
  postUrl(post) {
    if (!this.host || !post.section) return void 0;
    return `https://${this.host}/${post.lang === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}`;
  }
  async repo() {
    return this.settings.githubRepo.trim() || await repoFromGit(this.app, this.settings.siteRoot);
  }
  /** The site's @font-face rules, with the fonts inside as data: URLs (an iframe can't always load them from the vault). */
  siteFonts() {
    return this.fonts ?? (this.fonts = (async () => {
      const read = async (p) => await this.app.vault.adapter.exists(p) ? this.app.vault.adapter.read(p) : "";
      let css = await read(this.path("input/css/fonts.css"));
      for (const f of new Set([...css.matchAll(/url\((["']?)\/fonts\/([^)"']+)\1\)/g)].map((m) => m[2]))) {
        const file = this.path(`input/fonts/${f}`);
        if (!await this.app.vault.adapter.exists(file)) continue;
        const data = (0, import_obsidian14.arrayBufferToBase64)(await this.app.vault.adapter.readBinary(file));
        css = css.split(`/fonts/${f}`).join(`data:font/woff2;base64,${data}`);
      }
      return css;
    })());
  }
  /** The site's icon sprite (an svg of <symbol>s). */
  async siteIcons() {
    const p = this.path("input/_partials/_Icons.cshtml");
    return await this.app.vault.adapter.exists(p) ? (await this.app.vault.adapter.read(p)).replace(/@\*[\s\S]*?\*@/g, "") : "";
  }
  /** Puts the cursor on a line of a note (from a double-tap in the preview). */
  async jumpTo(file, line) {
    const leaf = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view.file === file) ?? this.app.workspace.getLeaf(false);
    if (leaf.view.file !== file) await leaf.openFile(file);
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    const editor = leaf.view.editor;
    const pos2 = { line: Math.min(line, editor.lastLine()), ch: 0 };
    editor.setCursor(pos2);
    editor.scrollIntoView({ from: pos2, to: pos2 }, true);
    editor.focus();
  }
  // ------------------------------------------------------------------ translation
  /** The same post in the other language: opened beside this one, made first if there isn't one. */
  async translation() {
    const post = this.needPost();
    if (!post) return;
    if (!["tech", "life"].includes(post.section)) return new import_obsidian14.Notice("Only tech and life posts have translations.");
    const other2 = post.lang === "bn" ? "en" : "bn";
    const path = this.path(`input/${other2 === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}.md`);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof import_obsidian14.TFile)) {
      const text2 = await this.app.vault.read(post.file);
      const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text2);
      let fm = {};
      try {
        fm = m ? (0, import_obsidian14.parseYaml)(m[1]) ?? {} : {};
      } catch {
        return new import_obsidian14.Notice("The front matter has a mistake in it: fix it first.");
      }
      const key = String(fm.Translation ?? post.file.basename);
      const keep = ["Title", "Description", "Published", "Topic", "Tags", "CoverPhoto", "CoverAlt", "PilePhotos", "Place", "When", "Series", "SeriesPart"];
      const lines3 = ["---"];
      for (const k of keep) if (fm[k] !== void 0) lines3.push(yamlLine(k, fm[k]));
      lines3.push(`Photos: ${post.folder}`, `Translation: ${key}`, "Draft: true", "---", "");
      const body = m ? text2.slice(m[0].length) : text2;
      await this.ensureFolder(path.slice(0, path.lastIndexOf("/")));
      file = await this.app.vault.create(path, lines3.join("\n") + "\n" + body);
      await this.app.fileManager.processFrontMatter(post.file, (f) => {
        f.Translation = key;
        if (!f.Photos) f.Photos = post.folder;
      });
      new import_obsidian14.Notice(`Made ${path} as a draft, with the same photos. Translate the words, the photos stay.`);
    }
    const open = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view.file === file);
    if (open) return this.app.workspace.revealLeaf(open);
    const leaf = this.app.workspace.getLeaf("split", "vertical");
    await leaf.openFile(file);
  }
  // ------------------------------------------------------------------ share card
  async shareCard() {
    const post = this.needPost();
    if (!post) return;
    const fm = this.app.metadataCache.getFileCache(post.file)?.frontmatter ?? {};
    const text2 = await this.app.vault.read(post.file);
    const bn = post.lang === "bn";
    const strings = await this.strings(post.lang);
    const topics = await this.yaml("data/topics.yml");
    const topic = topics?.[post.section]?.find((t) => t.key === fm.Topic);
    const section = String(strings[`sec.${post.section}`] ?? post.section).toLowerCase();
    const label = topic ? `${section} \xB7 ${bn && topic.nameBn ? topic.nameBn : topic.name}` : section;
    const published = fm.Published ? new Date(String(fm.Published)) : /* @__PURE__ */ new Date();
    const month = String(strings[`month.${published.getMonth() + 1}`] ?? published.toLocaleString("en", { month: "long" }));
    const meta2 = String(strings["date.monthYear"] ?? "{month} {year}").replace("{month}", month).replace("{year}", digits(published.getFullYear(), post.lang));
    const names = Array.isArray(fm.PilePhotos) && fm.PilePhotos.length ? fm.PilePhotos.map(String) : [...fm.CoverPhoto ? [String(fm.CoverPhoto)] : [], ...photosNamed(text2)].filter((v, i, a) => a.indexOf(v) === i);
    const photos = names.map((n) => this.photoUrl(post.file, n)).filter((u) => !!u).slice(0, 3);
    const built = this.path(`output/og/${post.lang === "bn" ? "bn/" : ""}${post.section}/${post.file.basename}.png`);
    const theme = await this.yaml("data/theme.yml");
    const card = {
      title: String(fm.Title ?? post.file.basename),
      description: String(fm.Description ?? ""),
      lang: post.lang,
      label,
      accent: accentOf(theme, post.section),
      warm: post.section === "life",
      meta: meta2,
      photos,
      caption: String(fm.Place ?? ""),
      icon: post.section === "tech" ? "d-terminal" : "d-coffee",
      brand: this.brand || "hasib",
      host: this.host,
      built: await this.app.vault.adapter.exists(built) ? this.app.vault.adapter.getResourcePath(built) : null,
      url: this.postUrl(post) ?? ""
    };
    new ShareModal(this.app, sharePage(card, await this.siteFonts(), await this.siteIcons())).open();
  }
  async yaml(p) {
    try {
      return (0, import_obsidian14.parseYaml)(await this.app.vault.adapter.read(this.path(p))) ?? null;
    } catch {
      return null;
    }
  }
  async strings(lang) {
    return await this.yaml(`data/strings/${lang}.yml`) ?? {};
  }
  // ------------------------------------------------------------------ editing what's there
  /** The shortcode at an offset in the open note, with its text range. */
  /** The shortcode whose tag starts at this offset, else the innermost one around it (a photo inside a block wins). */
  shortcodeAt(editor, offset) {
    const all = findAll(editor.getValue(), true);
    return all.find((s) => s.from === offset) ?? all.filter((s) => offset >= s.from && offset <= s.to).sort((a, b) => a.to - a.from - (b.to - b.from))[0] ?? null;
  }
  editAtCursor(editor) {
    const s = this.shortcodeAt(editor, editor.posToOffset(editor.getCursor()));
    if (!s) return new import_obsidian14.Notice("Put the cursor inside a <?! \u2026 ?> first.");
    this.edit(editor, s);
  }
  /** From the ✎ button in the editor: the note it's in may not be the active one. */
  editAt(view, at) {
    const md2 = this.views().find((v) => v.editor.cm === view);
    if (!md2) return new import_obsidian14.Notice("Couldn't find this note's editor. Tap inside the note once and try again.");
    const s = this.shortcodeAt(md2.editor, at);
    if (!s) return new import_obsidian14.Notice("Couldn't read this shortcode: is its tag closed with ?> or /?>");
    this.edit(md2.editor, s, md2.file);
  }
  edit(editor, s, file = null) {
    const range = { from: s.from, to: s.to };
    if (s.name === "divider") return new DividerModal(this.app, editor, range).open();
    const layout = LAYOUTS.find((l) => l.id === s.name);
    if (s.name !== "moment" && !layout) {
      const lang = (file ? this.post(file) : this.post())?.lang ?? (file?.path.includes("/bn/") ? "bn" : "en");
      return new ShortcodeModal(this.app, editor, s, this, lang).open();
    }
    const post = file ? this.post(file) : this.needPost();
    if (!post) return new import_obsidian14.Notice("This note isn't a post (a file under input/).");
    if (s.name === "moment") return new MomentModal(this, editor, post, s.args, range).open();
    if (!layout) return;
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
  /** Commit and push with the Git plugin, then watch the deploy; `then` is opened from the status bar once it's live. */
  push(then) {
    const since = Date.now();
    if (runGit(this.app, "sync")) void this.deploy?.watch(since, then);
  }
};
function yamlLine(k, v) {
  if (Array.isArray(v)) return `${k}: [${v.map((x) => String(x)).join(", ")}]`;
  if (v instanceof Date) return `${k}: ${iso(v)}`;
  if (typeof v === "string") return /^[\w./-]+$/.test(v) && !/^(true|false|null|yes|no)$/i.test(v) ? `${k}: ${v}` : `${k}: ${q2(v)}`;
  return `${k}: ${String(v)}`;
}
function accentOf(theme, section) {
  const fallback = section === "tech" ? "#2652b8" : section === "life" ? "#b5533c" : "#2652b8";
  const find = (o) => {
    if (!o || typeof o !== "object") return null;
    for (const [k, v] of Object.entries(o)) {
      if (k === section) {
        if (typeof v === "string" && v.startsWith("#")) return v;
        const light = v?.light;
        if (typeof light === "string") return light;
      }
      const deeper = find(v);
      if (deeper) return deeper;
    }
    return null;
  };
  return find(theme) ?? fallback;
}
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
var ActionModal = class extends import_obsidian14.FuzzySuggestModal {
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
  renderSuggestion(m, el) {
    el.addClass("hs-action");
    (0, import_obsidian14.setIcon)(el.createSpan("hs-action-icon"), m.item.icon);
    el.createSpan({ cls: "hs-action-name", text: m.item.name });
    el.createSpan({ cls: "hs-action-group", text: m.item.group });
  }
  onChooseItem(a) {
    this.pick(a);
  }
};
var DividerModal = class extends import_obsidian14.FuzzySuggestModal {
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
    if (id === "label") new TextModal(this.app, "Words in the middle of the line", "\u09AA\u09B0\u09C7\u09B0 \u09A6\u09BF\u09A8", (t) => insert(this.editor, `<?! divider label ${q2(t)} /?>`, this.range)).open();
    else insert(this.editor, id === "stars" ? "<?! divider /?>" : `<?! divider ${id} /?>`, this.range);
  }
};
var BlockModal = class extends import_obsidian14.Modal {
  constructor(app, editor) {
    super(app);
    this.editor = editor;
  }
  onOpen() {
    this.setTitle("Add a block");
    this.modalEl.addClass("hs-modal", "hs-block-picker");
    const el = this.contentEl;
    const search = el.createEl("input", {
      cls: "hs-block-search",
      attr: { type: "search", placeholder: "Search blocks, e.g. ticket, rating, map\u2026" }
    });
    const list4 = el.createDiv("hs-block-list");
    const draw2 = () => {
      const q3 = search.value.trim().toLowerCase();
      list4.empty();
      let shown = 0;
      for (const group of BLOCK_GROUPS) {
        const ids = group.ids.filter((id) => {
          const help = BLOCK_HELP[id];
          if (!help || !q3) return !!help;
          return id.includes(q3) || help.about.toLowerCase().includes(q3) || help.options.some((o) => o.name.toLowerCase().includes(q3));
        });
        if (!ids.length) continue;
        list4.createDiv({ cls: "hs-block-group", text: group.title });
        for (const id of ids) {
          shown++;
          const help = BLOCK_HELP[id];
          const row = list4.createEl("button", { cls: "hs-block-row", attr: { type: "button" } });
          const head = row.createDiv("hs-block-row-head");
          head.createSpan({ cls: "hs-block-name", text: id });
          head.createSpan({ cls: "hs-block-about", text: help.about });
          const example = exampleShortcode(id, help).replace(/\s+/g, " ");
          row.createDiv({ cls: "hs-block-example-line", text: example.length > 110 ? example.slice(0, 110) + "\u2026" : example });
          row.onclick = () => {
            this.close();
            insert(this.editor, blockText(id));
          };
        }
      }
      if (!shown) list4.createDiv({ cls: "hs-hint", text: `No block matches "${search.value.trim()}".` });
    };
    search.addEventListener("input", draw2);
    draw2();
    setTimeout(() => search.focus(), 50);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var TextModal = class extends import_obsidian14.Modal {
  constructor(app, title, placeholder, done) {
    super(app);
    this.title = title;
    this.placeholder = placeholder;
    this.done = done;
  }
  onOpen() {
    this.setTitle(this.title);
    let value = "";
    new import_obsidian14.Setting(this.contentEl).addText((t) => {
      t.setPlaceholder(this.placeholder).onChange((v) => value = v);
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && value.trim()) {
          this.close();
          this.done(value.trim());
        }
      });
      setTimeout(() => t.inputEl.focus(), 50);
    });
    new import_obsidian14.Setting(this.contentEl).addButton((b) => b.setButtonText("Add").setCta().onClick(() => {
      if (!value.trim()) return;
      this.close();
      this.done(value.trim());
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoChooser = class extends import_obsidian14.Modal {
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
    if (this.many) new import_obsidian14.Setting(this.contentEl).addButton((b) => b.setButtonText("Next").setCta().onClick(() => {
      if (!this.chosen.length) return new import_obsidian14.Notice("Tap at least one photo.");
      this.close();
      this.done(this.chosen);
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PhotoModal = class extends import_obsidian14.Modal {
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
    this.shapes = new PhotoShapes(() => this.live.soon());
    this.live = new LivePreview(this.plugin, this.post.lang, (strings) => {
      const s = findAll(this.code())[0];
      if (!s) return "";
      return renderShortcode(
        this.post.lang,
        strings,
        this.plugin.author,
        this.post.folder,
        s,
        (file) => {
          const pick = this.picks.find((x) => x.name === file);
          return pick ? this.shapes.info(pick.thumb) : null;
        }
      );
    });
    const n = picks.length;
    this.layout = opts.layout ?? (n === 1 ? "photo" : n === 2 ? "pair" : "grid");
    const fm = plugin.app.metadataCache.getFileCache(post.file)?.frontmatter;
    this.cover = !fm?.CoverPhoto && !opts.args;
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
    this.setTitle(`${this.opts.args ? "Change: " : ""}${this.picks.length} photo${this.picks.length > 1 ? "s" : ""}`);
    this.modalEl.addClass("hs-modal");
    const { contentEl } = this;
    const list4 = contentEl.createDiv("hs-picks");
    this.picks.forEach((p, i) => {
      const row = list4.createDiv("hs-pick");
      row.createEl("img", { attr: { src: p.thumb, alt: "" } });
      const fields = row.createDiv("hs-pick-fields");
      if (p.data) {
        const name = fields.createEl("input", { type: "text", attr: { placeholder: "file name in English: bamboo-raft", value: p.name } });
        name.oninput = () => {
          p.name = name.value;
          this.live.soon();
        };
      } else fields.createDiv({ cls: "hs-pick-name", text: p.name });
      const alt = fields.createEl("textarea", { attr: { rows: "2", placeholder: "What's in it, for someone who can't see it (alt)" } });
      alt.value = p.alt;
      alt.oninput = () => {
        p.alt = alt.value;
        this.live.soon();
      };
      const note2 = fields.createEl("textarea", { cls: "hs-note", attr: { rows: "1", placeholder: "" } });
      note2.value = p.note;
      note2.oninput = () => {
        p.note = note2.value;
        this.live.soon();
      };
      row.dataset.i = String(i);
    });
    new import_obsidian14.Setting(contentEl).setName("Layout").addDropdown((d) => {
      for (const l of LAYOUTS) d.addOption(l.id, l.name);
      d.setValue(this.layout).onChange((v) => {
        this.layout = v;
        this.frame = "";
        this.draw();
      });
    });
    this.live.mount(contentEl);
    this.options = contentEl.createDiv();
    this.draw();
    new import_obsidian14.Setting(contentEl).addButton((b) => b.setButtonText(this.opts.args ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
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
      new import_obsidian14.Setting(el).setName("Frame").setDesc("How the photo is dressed. A mood name works too.").addDropdown((d) => {
        for (const f2 of layout.frames) d.addOption(f2, frameName(f2));
        d.setValue(this.frame).onChange((v) => {
          this.frame = v;
          this.draw();
        });
      });
      if (this.frame) this.preview(el, `frame-${this.frame}`);
    }
    new import_obsidian14.Setting(el).setName("Caption").addText((t) => t.setValue(this.caption).onChange((v) => {
      this.caption = v;
      this.live.soon();
    }));
    if (this.layout === "photo") {
      new import_obsidian14.Setting(el).setName("Size").addDropdown((d) => d.addOptions({ "": "Normal", s: "Small", l: "Large" }).setValue(this.size).onChange((v) => {
        this.size = v;
        this.live.soon();
      }));
      if (!["boarding-pass", "postcard"].includes(this.frame))
        new import_obsidian14.Setting(el).setName("Beside the text").setDesc("The text wraps around it; on a phone it sits on its own.").addDropdown((d) => d.addOptions({ "": "No", left: "Left", right: "Right" }).setValue(this.side).onChange((v) => {
          this.side = v;
          this.live.soon();
        }));
    }
    const f = FRAMES.find((x) => x.id === this.frame);
    const wants = new Set(f?.wants ?? []);
    if (this.layout === "booth") {
      wants.add("place");
      wants.add("date");
    }
    if (f?.hint) el.createDiv({ cls: "hs-hint", text: f.hint });
    if (wants.has("place")) new import_obsidian14.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => {
      this.place = v;
      this.live.soon();
    }));
    if (wants.has("date")) new import_obsidian14.Setting(el).setName("Date").addText((t) => t.setValue(this.date).onChange((v) => {
      this.date = v;
      this.live.soon();
    }));
    if (wants.has("label")) new import_obsidian14.Setting(el).setName("Label").addText((t) => t.setValue(this.label).onChange((v) => {
      this.label = v;
      this.live.soon();
    }));
    if (!this.opts.args) new import_obsidian14.Setting(el).setName("Make the first photo the cover").setDesc("Shown in the lists, the share card and Google; not on the page.").addToggle((t) => t.setValue(this.cover).onChange((v) => this.cover = v));
    this.live.soon();
  }
  preview(el, shot) {
    const src = this.plugin.shot(shot);
    if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
  }
  async finish() {
    const missing = this.picks.filter((p) => !p.alt.trim()).length;
    if (missing) return new import_obsidian14.Notice(`Write the alt text for ${missing === 1 ? "the photo" : `all ${missing} photos`}: it's what a screen reader says, and what Google reads.`);
    this.close();
    try {
      await this.plugin.save(this.post, this.picks);
    } catch (e) {
      return new import_obsidian14.Notice(`Couldn't save the photos: ${e.message}`);
    }
    insert(this.editor, this.code(), this.opts.range);
    if (this.cover) await this.plugin.setCover(this.post, this.picks[0].name);
    await this.opts.after?.();
  }
  code() {
    const l = this.layout;
    const opts = attr2("frame", this.frame) + attr2("size", this.size) + attr2("side", this.side) + attr2("place", this.place && this.wants("place") ? this.place : "") + attr2("date", this.date && this.wants("date") ? this.date : "") + attr2("label", this.label && this.wants("label") ? this.label : "");
    const cap = attr2("caption", this.caption);
    if (l === "photo" || l === "wide") {
      const p = this.picks[0];
      return `<?! ${l} ${p.name}${opts}${attr2("alt", p.alt)}${cap} /?>`;
    }
    const lines3 = this.picks.map((p) => {
      if (l === "story") return `@ ${p.name} | ${p.alt.trim()}
${p.note.trim() || "\u2026"}`;
      if (l === "scatter" && p.note.trim()) return `${p.name} | ${p.alt.trim()} | ${p.note.trim()}`;
      return `${p.name} | ${p.alt.trim()}`;
    });
    return `<?! ${l}${opts}${cap} ?>
${lines3.join(l === "story" ? "\n\n" : "\n")}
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
var MomentModal = class extends import_obsidian14.Modal {
  constructor(plugin, editor, post, args, range) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.post = post;
    this.range = range;
    this.shapes = new PhotoShapes(() => this.live.soon());
    this.live = new LivePreview(this.plugin, this.post.lang, (strings) => {
      const s = findAll(this.code())[0];
      if (!s) return "";
      return renderShortcode(
        this.post.lang,
        strings,
        this.plugin.author,
        this.post.folder,
        s,
        (file) => this.photo && this.photo.name === file ? this.shapes.info(this.photo.thumb) : null
      );
    });
    this.title = "";
    this.photo = null;
    this.alt = "";
    this.look = "";
    this.frame = "";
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
      const f = get(args, "frame", 8)?.toLowerCase() ?? "";
      this.frame = FRAMES.find((x) => x.mood && x.mood === f)?.id ?? f;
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
    new import_obsidian14.Setting(el).setName("Heading").addText((t) => t.setPlaceholder(bn ? "\u09AC\u09BE\u0981\u09B6\u09C7\u09B0 \u09AD\u09C7\u09B2\u09BE\u09AF\u09BC \u0995\u09AF\u09BC\u09C7\u0995 \u09AE\u09BF\u09A8\u09BF\u099F" : "A few minutes on a raft").setValue(this.title).onChange((v) => {
      this.title = v;
      this.live.soon();
    }));
    const photo = new import_obsidian14.Setting(el).setName("Photo");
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
      new import_obsidian14.Setting(el).setName("File name").setDesc("English, with dashes").addText((t) => t.setPlaceholder("bamboo-raft").setValue(this.photo.name).onChange((v) => {
        this.photo.name = v;
        this.live.soon();
      }));
    }
    if (this.photo) new import_obsidian14.Setting(el).setName("Alt text").addTextArea((t) => t.setValue(this.alt).onChange((v) => {
      this.alt = v;
      this.live.soon();
    }));
    new import_obsidian14.Setting(el).setName("Date").setDesc(this.photo?.taken ? "From the photo" : "").addText((t) => t.setValue(this.date).onChange((v) => {
      this.date = v;
      this.live.soon();
    }));
    new import_obsidian14.Setting(el).setName("Time").addText((t) => t.setValue(this.time).onChange((v) => {
      this.time = v;
      this.live.soon();
    }));
    new import_obsidian14.Setting(el).setName("Place").addText((t) => t.setValue(this.place).onChange((v) => {
      this.place = v;
      this.live.soon();
    }));
    if (this.photo) {
      const wide = MOMENT_WIDE.includes(this.frame);
      if (wide && ["split", "taped"].includes(this.look)) this.look = "";
      new import_obsidian14.Setting(el).setName("Look").setDesc(this.frame ? "Where the photo sits; the frame dresses it." : "Where the photo sits, and how it's dressed.").addDropdown((d) => {
        for (const [id, name] of MOMENT_LOOKS) if (!wide || !["split", "taped"].includes(id)) d.addOption(id, name);
        d.setValue(this.look).onChange((v) => {
          this.look = v;
          this.draw();
        });
      });
      if (!this.frame) {
        const src = this.plugin.shot(`moment-${this.look || "polaroid"}`);
        if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
      }
      new import_obsidian14.Setting(el).setName("Frame").setDesc("Optional. Instead of the look's own print.").addDropdown((d) => {
        d.addOption("", "None: the look's own");
        for (const f of MOMENT_FRAMES) d.addOption(f, frameName(f) + (MOMENT_WIDE.includes(f) ? " (wide: polaroid or full look)" : ""));
        d.setValue(this.frame).onChange((v) => {
          this.frame = v;
          this.draw();
        });
      });
      if (this.frame) {
        const src = this.plugin.shot(`frame-${this.frame}`);
        if (src) el.createEl("img", { cls: "hs-preview", attr: { src, alt: "" } });
        if (wide) el.createDiv({ cls: "hs-hint", text: "The place and date go on it: write the place as a route, like \u09A2\u09BE\u0995\u09BE \u2192 \u09A5\u09BE\u09A8\u099A\u09BF." });
      }
    }
    this.live.mount(el);
    new import_obsidian14.Setting(el).addButton((b) => b.setButtonText(this.range ? "Save" : "Add to the post").setCta().onClick(() => this.finish()));
  }
  /** The shortcode as it will be written; the preview reads this same code back. */
  code() {
    const photo = this.photo ? attr2("photo", this.photo.name) + attr2("alt", this.alt) + attr2("look", this.look) + attr2("frame", this.frame) : "";
    return `<?! moment ${q2(this.title.trim() || "\u2026")}${attr2("date", this.date)}${attr2("time", this.time)}${attr2("place", this.place)}${photo} /?>`;
  }
  async finish() {
    if (!this.title.trim()) return new import_obsidian14.Notice("Give the moment a heading.");
    if (this.photo && !this.alt.trim()) return new import_obsidian14.Notice("Write the alt text for the photo.");
    this.close();
    if (this.photo?.data) await this.plugin.save(this.post, [this.photo]);
    insert(this.editor, this.code() + (this.range ? "" : "\n\n" + CURSOR), this.range);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ChoiceModal = class extends import_obsidian14.Modal {
  constructor(app, title, choices) {
    super(app);
    this.title = title;
    this.choices = choices;
  }
  onOpen() {
    this.setTitle(this.title);
    const s = new import_obsidian14.Setting(this.contentEl);
    for (const [label, run] of this.choices) s.addButton((b) => b.setButtonText(label).onClick(() => {
      this.close();
      run();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var CheckModal = class extends import_obsidian14.Modal {
  constructor(plugin, post, issues, publish, draft, outside = []) {
    super(plugin.app);
    this.plugin = plugin;
    this.post = post;
    this.issues = issues;
    this.publish = publish;
    this.draft = draft;
    this.outside = outside;
    this.checking = false;
  }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    const errors = this.issues.filter((i) => i.level === "error");
    this.setTitle(errors.length ? `${errors.length} thing${errors.length > 1 ? "s" : ""} to fix` : this.issues.length ? "Nearly there" : "All good");
    if (!this.issues.length) el.createDiv({ cls: "hs-ok", text: "No problems found: the photos, alt text, links and front matter all check out." });
    if (errors.length) el.createDiv({ cls: "hs-hint", text: "The red ones would stop the site's build or show up broken." });
    const list4 = el.createEl("ul", { cls: "hs-issues" });
    for (const issue of [...errors, ...this.issues.filter((i) => i.level === "warn")]) {
      const li = list4.createEl("li", { cls: `hs-issue is-${issue.level}` });
      li.createSpan({ text: issue.text });
      if (issue.unused) {
        const thumb = this.plugin.photoUrl(this.post.file, issue.unused);
        if (thumb) li.prepend(createEl("img", { attr: { src: thumb, alt: "" } }));
        li.createEl("button", { text: "Delete" }).onclick = () => this.trash([issue]);
      }
      if (issue.cover) li.createEl("button", { text: "Choose" }).onclick = () => {
        this.close();
        this.plugin.chooseCover(this.post);
      };
      if (issue.embed) li.createEl("button", { text: "Fix" }).onclick = () => {
        this.close();
        void this.plugin.adoptEmbed(this.post, issue.embed);
      };
      if (issue.fix) li.createEl("button", { text: "Fix" }).onclick = () => {
        this.close();
        void this.plugin.postDetails(issue.fix, this.post);
      };
      if (issue.missingPhoto && !issue.cover) li.createEl("button", { text: "Add photos" }).onclick = () => {
        this.close();
        void this.plugin.openIssue(this.post, issue, true);
      };
      if (issue.at !== void 0 && !issue.embed) li.createEl("button", { text: issue.edit ? "Open" : "Go" }).onclick = () => {
        this.close();
        void this.plugin.openIssue(this.post, issue);
      };
    }
    const unused = this.issues.filter((i) => i.unused);
    if (unused.length > 1) new import_obsidian14.Setting(el).setDesc(`${unused.length} photos aren't used.`).addButton((b) => b.setButtonText("Delete them all").setWarning().onClick(() => this.trash(unused)));
    if (this.outside.length) {
      new import_obsidian14.Setting(el).setName("Links to other sites").setDesc(`${this.outside.length} in the post. Checking needs the internet.`).addButton((b) => b.setButtonText(this.checking ? "Checking\u2026" : "Check them").setDisabled(this.checking).onClick(() => this.tryOutside()));
    }
    const actions = new import_obsidian14.Setting(el);
    if (this.publish && this.draft) {
      actions.addButton((b) => {
        b.setButtonText(errors.length ? "Fix these first" : this.issues.length ? "Publish anyway" : "Publish").onClick(async () => {
          if (errors.length) return;
          this.close();
          await this.plugin.publishNow(this.post);
        });
        if (errors.length) b.setDisabled(true);
        else b.setCta();
      });
    } else if (this.publish) {
      el.createDiv({ cls: "hs-hint", text: "This post isn't a draft: it's already published. Commit and push to send the changes." });
      actions.addButton((b) => b.setButtonText("Commit and push").setCta().onClick(() => {
        this.close();
        this.plugin.push(this.plugin.postUrl(this.post));
      }));
    }
    actions.addButton((b) => b.setButtonText("Close").onClick(() => this.close()));
  }
  async trash(issues) {
    for (const issue of issues) {
      const f = this.app.vault.getAbstractFileByPath(`${this.plugin.photoFolder(this.post)}/${issue.unused}`);
      if (f) await this.app.fileManager.trashFile(f);
    }
    this.issues = this.issues.filter((i) => !issues.includes(i));
    this.draw();
  }
  /** Each outside link, asked for over the network; the ones that don't answer are added to the list. */
  async tryOutside() {
    this.checking = true;
    this.draw();
    const bad = [];
    await Promise.all(this.outside.map(async (url) => {
      try {
        const res = await (0, import_obsidian14.requestUrl)({ url, method: "GET", throw: false, headers: { "User-Agent": "Mozilla/5.0 (link check)" } });
        if (res.status === 404 || res.status === 410 || res.status >= 500) bad.push({ level: "warn", text: `${url} answers ${res.status}: the page may be gone.`, tag: "links" });
      } catch {
        bad.push({ level: "warn", text: `${url} doesn't answer: the address may be wrong.`, tag: "links" });
      }
    }));
    this.checking = false;
    this.outside = [];
    this.issues.push(...bad);
    if (!bad.length) new import_obsidian14.Notice("Every outside link works.");
    this.draw();
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ShareModal = class extends import_obsidian14.Modal {
  constructor(app, html2) {
    super(app);
    this.html = html2;
  }
  onOpen() {
    this.setTitle("When it's shared");
    this.modalEl.addClass("hs-modal", "hs-share");
    const frame = this.contentEl.createEl("iframe", { cls: "hs-share-frame" });
    frame.setAttr("sandbox", "allow-scripts");
    frame.srcdoc = this.html;
  }
  onClose() {
    this.contentEl.empty();
  }
};
var NewPostModal = class extends import_obsidian14.Modal {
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
    this.kind = "blank";
    this.series = "";
    this.allSeries = [];
    this.topics = {};
    this.lang = plugin.settings.defaultLang;
  }
  async onOpen() {
    this.setTitle("New post");
    this.modalEl.addClass("hs-modal");
    try {
      const yml = await this.app.vault.adapter.read(this.plugin.path("data/topics.yml"));
      this.topics = (0, import_obsidian14.parseYaml)(yml) ?? {};
    } catch {
      this.topics = {};
    }
    this.allSeries = await seriesNames(this.plugin);
    this.draw();
  }
  draw() {
    const el = this.contentEl;
    el.empty();
    new import_obsidian14.Setting(el).setName("Language").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(this.lang).onChange((v) => {
      this.lang = v;
      this.draw();
    }));
    new import_obsidian14.Setting(el).setName("Section").addDropdown((d) => d.addOptions({ life: "Life", tech: "Tech" }).setValue(this.section).onChange((v) => {
      this.section = v;
      this.topic = "";
      this.draw();
    }));
    new import_obsidian14.Setting(el).setName("Kind").setDesc(KINDS.find((k) => k.id === this.kind)?.hint ?? "").addDropdown((d) => d.addOptions(Object.fromEntries(KINDS.map((k) => [k.id, k.name]))).setValue(this.kind).onChange((v) => {
      this.kind = v;
      const k = KINDS.find((x) => x.id === v);
      if (k?.section) this.section = k.section;
      this.draw();
    }));
    let slugInput;
    new import_obsidian14.Setting(el).setName("Title").addText((t) => t.setValue(this.title).onChange((v) => {
      this.title = v;
      if (!this.slugTouched) {
        this.slug = slugify(v);
        slugInput?.setValue(this.slug);
      }
    }));
    new import_obsidian14.Setting(el).setName("Address").setDesc("English, with dashes: it becomes the link and the photo folder, e.g. thanchi-november-2026").addText((t) => {
      slugInput = t;
      t.setValue(this.slug).onChange((v) => {
        this.slug = v;
        this.slugTouched = true;
      });
    });
    new import_obsidian14.Setting(el).setName("Description").setDesc("One or two lines: shown in lists and on Google.").addTextArea((t) => t.setValue(this.description).onChange((v) => this.description = v));
    const topics = this.topics[this.section] ?? [];
    if (topics.length) new import_obsidian14.Setting(el).setName("Topic").addDropdown((d) => {
      d.addOption("", "\u2014");
      for (const t of topics) d.addOption(t.key, this.lang === "bn" && t.nameBn ? t.nameBn : t.name);
      d.setValue(this.topic).onChange((v) => this.topic = v);
    });
    new import_obsidian14.Setting(el).setName("Tags").setDesc("Comma separated, in English").addText((t) => t.setValue(this.tags).onChange((v) => this.tags = v));
    if (this.allSeries.length) new import_obsidian14.Setting(el).setName("Series").setDesc("Optional: it becomes the next part. A new series: use Series in the post tools.").addDropdown((d) => {
      d.addOption("", "\u2014");
      for (const n of this.allSeries) d.addOption(n, n);
      d.setValue(this.series).onChange((v) => this.series = v);
    });
    new import_obsidian14.Setting(el).addButton((b) => b.setButtonText("Create").setCta().onClick(() => this.create()));
  }
  async create() {
    const slug = slugify(this.slug);
    if (!this.title.trim()) return new import_obsidian14.Notice("Give it a title.");
    if (!slug) return new import_obsidian14.Notice("Give it an address in English letters.");
    const dir = this.plugin.path(`input/${this.lang === "bn" ? "bn/" : ""}${this.section}`);
    const path = `${dir}/${slug}.md`;
    if (await this.app.vault.adapter.exists(path)) return new import_obsidian14.Notice(`${path} already exists.`);
    const tags = this.tags.split(",").map((t) => slugify(t)).filter(Boolean);
    const fm = [
      "---",
      `Title: ${q2(this.title.trim())}`,
      `Description: ${q2(this.description.trim().replace(/\s+/g, " "))}`,
      `Published: ${iso(/* @__PURE__ */ new Date())}`,
      this.topic ? `Topic: ${this.topic}` : "",
      tags.length ? `Tags: [${tags.join(", ")}]` : "",
      this.series ? `Series: ${q2(this.series)}` : "",
      this.series ? `SeriesPart: ${Math.max(0, ...parts(this.plugin, this.series, this.lang).map((p) => p.part)) + 1}` : "",
      ...this.kind === "trip" ? ['Place: ""', 'When: ""'] : [],
      "Draft: true",
      "---"
    ].filter(Boolean).join("\n") + "\n\n";
    const body = template(this.kind, this.lang);
    const mark = body.indexOf(CURSOR);
    await this.plugin.ensureFolder(dir);
    const file = await this.app.vault.create(path, fm + body.replace(CURSOR, ""));
    this.close();
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    const editor = this.app.workspace.getActiveViewOfType(import_obsidian14.MarkdownView)?.editor;
    if (editor) editor.setCursor(mark >= 0 ? editor.offsetToPos(fm.length + mark) : { line: editor.lastLine(), ch: 0 });
    new import_obsidian14.Notice("Created as a draft. Photos go into photos/" + slug + "/");
  }
  onClose() {
    this.contentEl.empty();
  }
};
var SiteSettings = class extends import_obsidian14.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    new import_obsidian14.Setting(el).setName("Site folder").setDesc("Where the site's repo is in this vault. Empty when the vault is the repo itself.").addText((t) => t.setPlaceholder("portfolio").setValue(s.siteRoot).onChange((v) => {
      s.siteRoot = v.trim().replace(/^\/+|\/+$/g, "");
      save();
      this.plugin.reapplyFonts();
    }));
    new import_obsidian14.Setting(el).setName("New posts in").addDropdown((d) => d.addOptions({ bn: "\u09AC\u09BE\u0982\u09B2\u09BE", en: "English" }).setValue(s.defaultLang).onChange((v) => {
      s.defaultLang = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("Longest side of a photo").setDesc("Photos are shrunk to this before they're saved. The site makes its own sizes from it; 2400 is plenty.").addText((t) => t.setValue(String(s.maxSize)).onChange((v) => {
      const n = parseInt(v);
      if (n >= 800) {
        s.maxSize = n;
        save();
      }
    }));
    new import_obsidian14.Setting(el).setName("JPEG quality").setDesc("0.5 to 1. 0.85 looks the same and is a third of the size.").addSlider((sl) => sl.setLimits(0.5, 1, 0.05).setValue(s.quality).setDynamicTooltip().onChange((v) => {
      s.quality = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("Only the folders for writing").setDesc("The file list shows input/, photos/ and the guidebook, and only the folders in them with posts, pages, photos or PDFs. The site's code and build stay on disk, just out of sight.").addToggle((t) => t.setValue(s.tidyFiles).onChange((v) => {
      s.tidyFiles = v;
      save();
      this.plugin.tidy();
    }));
    new import_obsidian14.Setting(el).setName("Smart paste").setDesc("In a post, a pasted YouTube, Spotify, Maps, CodePen or Figma link becomes its block, any other lone link becomes a link card, a link pasted over words links the words, and terminal output or a stack trace becomes a terminal/error block.").addToggle((t) => t.setValue(s.smartPaste).onChange((v) => {
      s.smartPaste = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("Slash menu").setDesc("In a post, typing / at the start of a line (or after a space) lists every block, photo layout and moment to insert, filtered as you type.").addToggle((t) => t.setValue(s.slashMenu).onChange((v) => {
      s.slashMenu = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("Writing toolbar").setDesc("On the phone, a small bar at the bottom of a post while you type: heading, bold, link, quote, list, divider, block and photos as taps. It hides when the keyboard closes.").addToggle((t) => t.setValue(s.writingToolbar).onChange((v) => {
      s.writingToolbar = v;
      save();
      this.plugin.refreshChrome();
    }));
    new import_obsidian14.Setting(el).setName("Site fonts in the editor").setDesc("Write in the site's own fonts, from the repo itself: Newsreader for the text, Fraunces for headings, Hind Siliguri for Bangla, JetBrains Mono for code. Obsidian's menus keep their own font. Only the parts a post needs are loaded, so the phone barely notices.").addToggle((t) => t.setValue(s.editorFonts).onChange((v) => {
      s.editorFonts = v;
      save();
      void this.plugin.applyEditorFonts();
    }));
    new import_obsidian14.Setting(el).setName("Live blocks in the editor").setDesc("In Live Preview, a photo, moment or any block standing alone in a post is drawn as the thing itself, the way the site shows it, instead of its <?! \u2026 ?> text. Embeds show their poster only; nothing plays or loads a player. Tap a drawn block to change it; source mode always shows the text. Turn it off to get the coloured chips back at once.").addToggle((t) => t.setValue(s.liveBlocks).onChange((v) => {
      s.liveBlocks = v;
      save();
      if (v) void this.plugin.loadLiveAssets();
      this.plugin.refreshLive();
    }));
    new import_obsidian14.Setting(el).setName("Website theme").setDesc("Obsidian itself in the website's colours: dot-grid paper, ink and pen blue, following Obsidian's light/dark switch so day and night both match the site. Only colours change; turn it off to get your Obsidian theme back at once.").addToggle((t) => t.setValue(s.websiteTheme).onChange((v) => {
      s.websiteTheme = v;
      save();
      document.body.toggleClass("hs-site-theme", v);
    }));
    new import_obsidian14.Setting(el).setName("Git and the deploy").setHeading();
    new import_obsidian14.Setting(el).setName("Pull when Obsidian opens").setDesc("Gets what you wrote on the other device first, so the two don't clash.").addToggle((t) => t.setValue(s.pullOnOpen).onChange((v) => {
      s.pullOnOpen = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("Push after Publish").setDesc("Publish also commits, pushes and shows the deploy in the status bar.").addToggle((t) => t.setValue(s.pushAfterPublish).onChange((v) => {
      s.pushAfterPublish = v;
      save();
    }));
    new import_obsidian14.Setting(el).setName("GitHub repo").setDesc("owner/name. Empty: read from the vault's .git/config.").addText((t) => t.setPlaceholder("SMHasibHasnain/portfolio").setValue(s.githubRepo).onChange((v) => {
      s.githubRepo = v.trim();
      save();
    }));
    new import_obsidian14.Setting(el).setName("GitHub token").setDesc("A fine-grained token for this repo: Actions: read shows the deploy; add Contents: read and write to Publish with GitHub (no GitSync needed). Kept on this device only (data.json is gitignored, never committed).").addText((t) => {
      t.inputEl.type = "password";
      t.setValue(s.githubToken).onChange((v) => {
        s.githubToken = v.trim();
        save();
      });
    });
  }
};
