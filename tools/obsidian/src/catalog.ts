// What the site understands: layouts, frames, moment looks, dividers and blocks.
// Mirrors src/Photos/Frames.cs, src/Photos/PhotoShortcodes.cs, src/Blocks and BLOCKS.md.

export interface Layout {
  id: string;
  name: string;
  /** How many photos it wants: [min, max]. */
  count: [number, number];
  /** Frames it accepts; "" is no frame. */
  frames: string[];
  hint: string;
}

const NONE = "";
const FOR_PHOTO = [NONE, "boarding-pass", "postcard", "window", "dossier", "evidence", "classified", "surveillance",
  "caution", "cracked", "glitch", "stained", "gilded", "newspaper", "magazine", "gazette",
  "receipt", "deckle", "corners", "torn", "matted", "ambient", "washi"];
const FOR_WIDE = [NONE, "ambient", "gilded", "caution", "cracked", "glitch", "surveillance", "corners", "torn"];
const FOR_ROWS = [NONE, "deckle", "corners"];
const FOR_SCATTER = ["deckle", "corners", NONE];
const FOR_STORY = [NONE, "deckle", "corners", "window"];

export const LAYOUTS: Layout[] = [
  { id: "photo", name: "photo: one photo", count: [1, 1], frames: FOR_PHOTO, hint: "One photo in the text. Can take any frame, a size, a side, a focus point, a caption and a photo credit." },
  { id: "wide", name: "wide: full width", count: [1, 1], frames: FOR_WIDE, hint: "One photo, wider than the text." },
  { id: "pair", name: "pair: two side by side", count: [2, 2], frames: FOR_ROWS, hint: "Two photos next to each other." },
  { id: "grid", name: "grid: an even grid", count: [3, 12], frames: FOR_ROWS, hint: "Three or more, the same size." },
  { id: "scatter", name: "scatter: prints on a table", count: [2, 5], frames: FOR_SCATTER, hint: "Loose prints, each with a handwritten note." },
  { id: "mosaic", name: "mosaic: a magazine page", count: [3, 6], frames: [NONE], hint: "The first photo big, the rest around it. Photos are cropped to their cells; set a focus point on each." },
  { id: "stack", name: "stack: a pile of prints", count: [2, 6], frames: [NONE], hint: "Prints on top of each other; tap to go through." },
  { id: "booth", name: "booth: photo booth strip", count: [3, 4], frames: [NONE], hint: "A strip of 3 or 4, cropped square-ish. Takes place, date and a focus point per photo." },
  { id: "collage", name: "collage: a scrapbook page", count: [3, 5], frames: [NONE], hint: "Taped onto a page at angles, cropped to their spots; set a focus point on each." },
  { id: "story", name: "story: step by step", count: [2, 8], frames: FOR_STORY, hint: "Each photo with a few lines of text; the photo stays while you read." },
];

export interface Frame {
  id: string;
  mood: string;
  look: string;
  /** Extra fields worth filling for this frame. */
  wants: ("place" | "date" | "label")[];
  hint: string;
}

export const FRAMES: Frame[] = [
  { id: "", mood: "", look: "No frame", wants: [], hint: "" },
  { id: "boarding-pass", mood: "travel", look: "Boarding pass: route, seat, barcode", wants: ["place", "date"], hint: "place = the route, e.g. Dhaka → Thanchi" },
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
  { id: "torn", mood: "rough", look: "Torn scrap of paper", wants: [], hint: "" },
];

export const frameName = (id: string): string => {
  const f = FRAMES.find(x => x.id === id);
  if (!f) return id;
  if (!f.id) return f.look;
  return `${f.id}${f.mood ? ` (${f.mood})` : ""}: ${f.look}`;
};

export const MOMENT_LOOKS: [string, string][] = [
  ["", "Default: the looks take turns"],
  ["polaroid", "polaroid: a polaroid in the margin"],
  ["split", "split: photo beside the text"],
  ["full", "full: a big photo across the page"],
  ["taped", "taped: taped into the page"],
];

export const DIVIDERS: [string, string][] = [
  ["stars", "✻ ✻ ✻ the site's usual line"],
  ["wave", "A hand-drawn wave"],
  ["pen", "One pen stroke, thick in the middle"],
  ["stitch", "Stitches"],
  ["scissors", "Scissors and a cut line"],
  ["holes", "Ticket perforation"],
  ["torn", "Torn paper edge"],
  ["ledger", "Ledger double line"],
  ["fleuron", "❦ a flower with lines"],
  ["trail", "Dotted trail ending in a pin"],
  ["label", "Handwritten words in the middle"],
  ["fade", "A thin line fading at both ends"],
];

/** Where the cursor goes in a template. Not "|": photo lines and tables use that. */
export const CURSOR = "‸";

export interface BlockTemplate {
  id: string;
  name: string;
  /** "‸" marks where the cursor goes. */
  text: string;
}

export const BLOCKS: BlockTemplate[] = [
  { id: "tldr", name: "tldr: the point first", text: "<?! tldr ?>\n- ‸\n<?!/ tldr ?>" },
  { id: "quote", name: "quote: a big pull quote", text: "<?! quote by=\"\" ?>\n‸\n<?!/ quote ?>" },
  { id: "steps", name: "steps: numbered steps", text: "<?! steps ?>\n@ ‸\n\n@ \n<?!/ steps ?>" },
  { id: "timeline", name: "timeline: when | what", text: "<?! timeline ?>\n@ ‸ | \n<?!/ timeline ?>" },
  { id: "proscons", name: "proscons: pros and cons", text: "<?! proscons ?>\n@ pros\n- ‸\n\n@ cons\n- \n<?!/ proscons ?>" },
  { id: "stats", name: "stats: big numbers", text: "<?! stats ?>\n‸ | label | note\n<?!/ stats ?>" },
  { id: "receipt", name: "receipt: a till receipt", text: "<?! receipt title=\"\" date=\"\" ?>\n‸: \nTotal: \n<?!/ receipt ?>" },
  { id: "glossary", name: "glossary: Term: meaning", text: "<?! glossary ?>\n‸: \n<?!/ glossary ?>" },
  { id: "flashcard", name: "flashcard: question and answer", text: "<?! flashcard q=\"‸\" ?>\n\n<?!/ flashcard ?>" },
  { id: "messages", name: "messages: a chat thread", text: "<?! messages title=\"\" ?>\n@ me 10:42\n‸\n\n@ Friend 10:43\n\n<?!/ messages ?>" },
  { id: "ticket", name: "ticket: bug or postmortem", text: "<?! ticket ?>\n@ symptom\n‸\n\n@ cause\n\n@ fix\n\n@ lesson\n\n<?!/ ticket ?>" },
  { id: "keys", name: "keys: keyboard keys", text: "<?! keys ‸Ctrl+K /?>" },
  { id: "map", name: "map: a place on a map", text: "<?! map q=\"‸\" /?>" },
  { id: "yt", name: "yt: YouTube video", text: "<?! yt ‸ title=\"\" /?>" },
  { id: "spotify", name: "spotify: a track or playlist", text: "<?! spotify ‸ /?>" },
  { id: "linkcard", name: "linkcard: link preview", text: "<?! linkcard ‸ title=\"\" site=\"\" ?>\n\n<?!/ linkcard ?>" },
  { id: "terminal", name: "terminal: commands and output", text: "<?! terminal title=\"\" ?>\n$ ‸\n<?!/ terminal ?>" },
  { id: "browser", name: "browser: a browser window", text: "<?! browser url=\"‸\" ?>\n\n<?!/ browser ?>" },
  { id: "tests", name: "tests: a test run", text: "<?! tests title=\"\" ?>\n+ ‸\n<?!/ tests ?>" },
  { id: "tree", name: "tree: a folder tree", text: "<?! tree title=\"‸\" ?>\nsrc/\n  Program.cs\n<?!/ tree ?>" },
  { id: "commit", name: "commit: a commit", text: "<?! commit ?>\n‸\n<?!/ commit ?>" },
  { id: "error", name: "error: an error and its fix", text: "<?! error ?>\n‸\n\n@ the fix\n\n<?!/ error ?>" },
  { id: "chat", name: "chat: talking to a model", text: "<?! chat ?>\n@ me\n‸\n\n@ Claude\n\n<?!/ chat ?>" },
];

export const SHORTCODE_NAMES = ["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story",
  "moment", "divider", ...BLOCKS.map(b => b.id)];

// ------------------------------------------------------------------ block help
// Every block in BLOCKS.md, with the options it takes, an example value for each and
// what goes inside it. The ✎ form shows these as tappable chips and builds its
// example shortcode from them, so keep this in step with BLOCKS.md.

export interface BlockOption {
  /** The option's name, as written in the tag (for a positional value, what it is). */
  name: string;
  /** A value worth starting from: tapping the chip puts this in the form. */
  example: string;
  /** What it does, and the values it takes when only a few work. */
  hint: string;
  /** Written bare, without name=, in this order: `<?! endpoint POST /api/bookings 201 ?>`. */
  positional?: boolean;
  /** Also read from the n-th bare value, so `<?! ticket "Grey text" ?>` already has a title. */
  at?: number;
}

export interface BlockHelp {
  /** What the block is, in a line. */
  about: string;
  options: BlockOption[];
  /** What goes between the tags, and how to write it. */
  inside?: string;
  /** Example text for inside the tags; null when the tag closes itself. */
  example?: string | null;
}

const opt = (name: string, example: string, hint: string, at?: number): BlockOption => ({ name, example, hint, at });
const pos = (name: string, example: string, hint: string): BlockOption => ({ name, example, hint, positional: true });
const rating = () => opt("rating", "4.5/5", "stars out of five: 4/5, 4.5 or 8/10");
const link = (example = "https://example.com") => opt("link", example, "where the title links to");
const cover = (name: string, example: string) => opt(name, example, "an image; without one a cover is drawn from the title");

export const BLOCK_HELP: Record<string, BlockHelp> = {
  // ---- objects from the case studies
  browser: {
    about: "a browser window",
    options: [
      opt("url", "chatrabash.vercel.app", "the address in the bar", 0),
      opt("image", "/assets/app.png", "a screenshot instead of the text inside"),
      opt("alt", "The booking page", "what the screenshot shows, for screen readers"),
    ],
    inside: "Facts (Role: Backend) become a list; anything else is Markdown.",
    example: "Role: Backend\nTeam: 3",
  },
  terminal: {
    about: "a terminal, commands and output",
    options: [
      opt("title", "servicehub", "the name in the title bar", 0),
      opt("cursor", "false", "false hides the blinking cursor at the end"),
    ],
    inside: "$ lines are commands, # lines are comments, the rest is output.",
    example: "$ dotnet test\nPassed! - Failed: 0, Passed: 56",
  },
  spec: {
    about: "a blueprint spec sheet",
    options: [
      opt("name", "servicehub-bd", "the thing being specified", 0),
      opt("title", "SPEC", "the heading (SPEC if left out)"),
      opt("stamp", "56 of 56 tests pass", "a stamp across the corner"),
    ],
    inside: "Facts, one per line: Runtime: .NET 10",
    example: "Runtime: .NET 10\nDatabase: PostgreSQL",
  },
  folder: {
    about: "a manila client file",
    options: [
      opt("tab", "Chatrabash", "the label on the folder tab", 0),
      opt("quote", "Booking a slot takes ten seconds now.", "a testimonial taped to the file"),
      opt("by", "The hostel manager", "who said the quote"),
    ],
    inside: "Facts, one per line: Client: …",
    example: "Client: A student hostel\nWork: Booking system",
  },
  poster: {
    about: "a film poster with credits",
    options: [
      opt("title", "The Last Booking", "the big title", 0),
      opt("kicker", "A final-year project", "the small line above the title"),
      opt("quote", "It just works.", "a review quote under the credits"),
      opt("by", "The examiner", "who said the quote"),
    ],
    inside: "Facts become the credits: Directed by: …",
    example: "Directed by: S M Hasib Hasnain\nStarring: ASP.NET Core",
  },
  lab: {
    about: "graph paper with handwritten labels",
    options: [],
    inside: "Facts only, one per line: Tried: …",
    example: "Tried: Redis for the slot lock\nFound: A unique index was enough",
  },
  paperpage: {
    about: "the first page of a paper",
    options: [
      opt("venue", "DIU Research Day 2026", "where it was (or will be) presented"),
      opt("status", "accepted", "in-progress, under-review, accepted, published or preprint"),
      opt("authors", "S M Hasib Hasnain; A Rahman", "the authors, separated by ;"),
    ],
    inside: "The abstract, in Markdown.",
    example: "We built a booking system that cannot double-book a slot…",
  },

  // ---- backend and code
  endpoint: {
    about: "one API endpoint",
    options: [
      pos("method", "POST", "the HTTP method: GET, POST, PUT, DELETE…"),
      pos("path", "/api/bookings", "the route"),
      pos("status", "201", "the status it answers with"),
      opt("auth", "Customer", "who may call it"),
      opt("lang", "json", "the language of the request/response (json if left out)"),
    ],
    inside: "One line on what it does, then @ request and @ response sections.",
    example: "Books one slot for the signed-in customer.\n@ request\n{ \"slotId\": 42 }\n@ response\n{ \"id\": 1077 }",
  },
  http: {
    about: "a raw request and response, side by side",
    options: [],
    inside: "@ request and @ response sections, written as they go over the wire.",
    example: "@ request\nPOST /api/bookings HTTP/1.1\nContent-Type: application/json\n\n@ response\nHTTP/1.1 201 Created",
  },
  tests: {
    about: "a test run with a pass/fail bar",
    options: [
      opt("title", "ServiceHub.Tests", "the test project's name", 0),
      opt("time", "4.2 s", "how long the run took"),
      opt("passed", "56", "a count, when there are no + lines inside"),
      opt("failed", "0", "a count, when there are no - lines inside"),
      opt("skipped", "1", "a count, when there are no ~ lines inside"),
    ],
    inside: "One test per line: + passed, - failed, ~ skipped.",
    example: "+ Booking_a_free_slot_returns_201\n- Refund_after_cancel_is_issued",
  },
  tree: {
    about: "a folder tree",
    options: [opt("title", "ServiceHub", "the heading above the tree", 0)],
    inside: "Indentation (two spaces a level) makes the tree. A # after a name is a comment; a * before one highlights it.",
    example: "src/\n  Api/\n    Program.cs  # starts here\n  * Domain/     # the rules live here",
  },
  dbtable: {
    about: "one database table",
    options: [
      pos("name", "Bookings", "the table's name"),
      opt("note", "one row per slot", "a note beside the name"),
    ],
    inside: "One column per line: name type, then any of pk, fk Target, null, unique, and a # note.",
    example: "Id int pk\nSlotId int fk Slots unique\nStatus text # Pending, Confirmed",
  },
  diff: {
    about: "before and after, side by side",
    options: [
      opt("lang", "csharp", "the language, for highlighting the side-by-side form", 0),
      opt("title", "Program.cs", "a heading above the diff"),
    ],
    inside: "@ before and @ after sections, or a unified diff with + and - lines.",
    example: "@ before\nvar slot = slots.First();\n@ after\nvar slot = slots.FirstOrDefault();",
  },
  bench: {
    about: "bars scaled to the largest number",
    options: [
      opt("title", "Booking a slot", "the heading", 0),
      opt("unit", "ms", "the unit after every value"),
      opt("better", "lower", "lower or higher: the best bar turns green"),
    ],
    inside: "One bar per line: Label | value | note",
    example: "With the index | 12 | warm\nWithout | 340 | a full scan",
  },
  error: {
    about: "the exact error, then what it meant",
    options: [opt("title", "SqlException: timeout", "the heading (an unhandled exception if left out)", 0)],
    inside: "The exact error first, then @ sections such as @ what it meant and @ the fix.",
    example: "System.TimeoutException: The operation timed out.\n@ the fix\nThe query had no index on SlotId.",
  },
  commit: {
    about: "a commit",
    options: [
      opt("hash", "a1b2c3d", "the commit hash (the first seven show)", 0),
      opt("branch", "main", "the branch it landed on"),
      opt("date", "14 Dec 2026", "when it was made"),
      opt("add", "120", "lines added"),
      opt("del", "34", "lines removed"),
      opt("url", "https://github.com/SMHasibHasnain/servicehub-bd/commit/a1b2c3d", "where the commit lives"),
    ],
    inside: "The subject on the first line, the body under it.",
    example: "Stop two customers booking the same slot\n\nA unique index does what the lock could not.",
  },
  adr: {
    about: "a decision record",
    options: [
      opt("id", "ADR-001", "the record's number"),
      opt("title", "PostgreSQL for bookings", "the decision, in a line", 0),
      opt("status", "accepted", "accepted, proposed, superseded or rejected"),
      opt("date", "14 Dec 2026", "when it was decided"),
    ],
    inside: "@ context, @ decision and @ consequences sections (any heads work).",
    example: "@ context\nTwo customers booked the same slot.\n@ decision\nA unique index on SlotId.\n@ consequences\nThe second booking fails fast, with a clear error.",
  },

  // ---- research and AI
  model: {
    about: "a model card",
    options: [
      opt("name", "bangla-bert-base", "the model's name", 0),
      opt("link", "https://huggingface.co/example/bangla-bert-base", "where the model lives"),
      opt("kind", "Fine-tune", "the small label above the name"),
    ],
    inside: "Facts: Base, Params, Data, Metric, License…",
    example: "Base: bert-base-multilingual\nParams: 110M\nMetric: F1 0.87",
  },
  results: {
    about: "a results table, best number per column in bold",
    options: [
      opt("better", "higher", "higher or lower, or one per column: higher; lower"),
      opt("baseline", "mBERT", "the row others show ▲/▼ against"),
      opt("caption", "Test set, 3 runs", "the caption above the table", 0),
    ],
    inside: "A pipe table, first column the model names.",
    example: "| Model | F1 | Acc |\n| mBERT | 0.81 | 0.84 |\n| Ours | 0.87 | 0.88 |",
  },
  confusion: {
    about: "a confusion matrix",
    options: [
      opt("labels", "positive; neutral; negative", "the class names, separated by ;"),
      opt("caption", "Rows are true, columns predicted", "the caption above the matrix"),
    ],
    inside: "One row of numbers per line: rows are the true class, columns the predicted.",
    example: "50 3 1\n4 41 6\n0 5 47",
  },
  sparkline: {
    about: "a small line chart, inline in a sentence",
    options: [
      opt("values", "2.1, 1.4, 0.9, 0.7", "the numbers, separated by commas", 0),
      opt("label", "loss", "a label beside (or above) the line"),
      opt("size", "large", "large for a full-width chart; leave out for inline"),
    ],
    example: null,
  },
  chat: {
    about: "a conversation with a model",
    options: [opt("model", "Claude", "the model's name, at the top", 0)],
    inside: "@ me (or @ you, @ user) sits on the right; any other name on the left.",
    example: "@ me\nWhy did the booking fail?\n@ Claude\nThe slot was already taken.",
  },
  prompt: {
    about: "a prompt on an index card, with a copy button",
    options: [opt("title", "Summarise a post", "what the prompt is for", 0)],
    inside: "@ system and @ user sections, each with its own copy button.",
    example: "@ system\nYou summarise Bangla posts in two lines.\n@ user\nSummarise this post: …",
  },
  hypothesis: {
    about: "a notebook entry with a verdict stamp",
    options: [
      opt("verdict", "right", "right, wrong or mixed", 0),
      opt("date", "14 Dec 2026", "when you tried it"),
    ],
    inside: "Any @ sections: @ I thought, @ I tried, @ what happened…",
    example: "@ I thought\nAn index would fix the timeout.\n@ what happened\nIt did: 340 ms became 12 ms.",
  },

  // ---- writing and stories
  tldr: {
    about: "the point first",
    options: [opt("title", "In short", "the heading (in short if left out)", 0)],
    inside: "Markdown, usually a short list.",
    example: "- A unique index stops double bookings\n- The lock was never needed",
  },
  timeline: {
    about: "when things happened",
    options: [],
    inside: "@ when | what, with optional Markdown under each.",
    example: "@ Mar 2026 | First prototype\n@ Dec 2026 | The defence",
  },
  steps: {
    about: "numbered steps",
    options: [],
    inside: "@ Title for each step, or @ [x] Title for one that's done. Markdown under a step belongs to it.",
    example: "@ [x] Draw the schema\n@ Write the migration\n@ Ship it",
  },
  proscons: {
    about: "pros and cons, side by side",
    options: [],
    inside: "@ pros and @ cons sections. Any two (or three) heads work.",
    example: "@ pros\n- Fast to write\n@ cons\n- Hard to test",
  },
  stats: {
    about: "big numbers",
    options: [],
    inside: "One number per line: value | label | note",
    example: "56 | tests passing | all green\n12 ms | booking a slot | with the index",
  },
  elevation: {
    about: "a hill profile, measured in building floors",
    options: [
      opt("title", "দেবতা পাহাড়", "the heading above the profile", 0),
      opt("unit", "ft", "ft or m — the heights' unit (ft if left out)"),
      opt("note", "প্রায় খাড়া নামা ↓", "your own short words, small in red beside the steep segment — nothing is written for you"),
    ],
    inside: "One place per line: place | height, or place | height | km-from-start on every line to space places by distance (steep drops then look steep). The highest point is labelled in floors, a 45-floor building stands beside it at the same scale, the steepest segment is red, and a short note= sits small beside it inside the graph.",
    example: "থুইসা পাড়া | 1200 | 0\nচূড়া | 1900 | 1.2\nভেলাখুম | 700 | 1.5\nআমিয়াখুম | 650 | 2.2",
  },
  receipt: {
    about: "a till receipt",
    options: [
      opt("title", "Star Kabab", "the shop's name", 0),
      opt("date", "14 Dec 2026", "the date on the receipt"),
      opt("footer", "Thank you, come again", "the line at the bottom"),
    ],
    inside: "Item: amount per line; a Total: line is set apart.",
    example: "Tea: 20\nParatha: 30\nTotal: 50",
  },
  phone: {
    about: "a phone around a mobile screenshot",
    options: [
      opt("image", "/assets/app.png", "the screenshot (required)", 0),
      opt("alt", "The booking screen", "what the screenshot shows, for screen readers (required)"),
      opt("caption", "Booking a slot, on the phone", "a caption under the phone"),
    ],
    example: null,
  },
  glossary: {
    about: "words explained, English in Bangla",
    options: [opt("title", "Words in this post", "the heading", 0)],
    inside: "Term: meaning, one per line.",
    example: "Idempotent: একই কাজ বারবার করলেও ফল একই থাকে",
  },
  flashcard: {
    about: "a question that opens to its answer",
    options: [opt("q", "What stops two bookings for one slot?", "the question", 0)],
    inside: "The answer, shown when the card is tapped.",
    example: "A unique index on SlotId.",
  },
  ticket: {
    about: "a bug or a postmortem",
    options: [
      opt("id", "BUG-12", "the ticket number (BUG if left out)"),
      opt("title", "Grey text fails contrast", "what went wrong, in a line", 0),
      opt("severity", "low", "low, medium, high or critical"),
      opt("status", "fixed", "fixed, open, wontfix… shown as a pill"),
    ],
    inside: "@ symptom, @ cause, @ fix and @ lesson sections.",
    example: "@ symptom\nThe grey text was hard to read.\n@ cause\nContrast was 2.9:1.\n@ fix\nDarkened it to pass 4.5:1.\n@ lesson\nCheck contrast before shipping.",
  },
  messages: {
    about: "a chat app thread",
    options: [opt("title", "Rahim", "the person or group; its first letter is the avatar", 0)],
    inside: "@ me 10:42 sits on the right, @ Anyone 10:40 on the left. Leave out real names and numbers without permission.",
    example: "@ me 10:42\nSlot-ta book hoyeche?\n@ Rahim 10:43\nHya, hoyeche.",
  },
  keys: {
    about: "keyboard keys, inline",
    options: [pos("combo", "Ctrl+Shift+P", "the keys, joined with +")],
    example: null,
  },
  quote: {
    about: "a big pull quote",
    options: [
      opt("by", "Edsger Dijkstra", "who said it", 0),
      opt("source", "EWD 340", "where they said it"),
      opt("link", "https://example.com/quote", "a link to the source"),
    ],
    inside: "The quote itself, in Markdown.",
    example: "Simplicity is prerequisite for reliability.",
  },
  divider: {
    about: "a line between parts of a post",
    options: [
      pos("look", "wave", "stars (the default), wave, pen, stitch, scissors, holes, torn, ledger, fleuron, trail, label or fade"),
      pos("text", "পরের দিন", "the handwritten words, for the label look"),
    ],
    example: null,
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
      link("https://www.imdb.com/title/tt0111161/"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "Hope, done quietly.",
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
      opt("progress", "45", "how far through, 0–100"),
      rating(),
      link("https://example.com/book"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "Tracer bullets changed how I start projects.",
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
      link("https://example.com/album"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "For late-night debugging.",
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
      link("https://example.com/episode"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "The locking part finally made sense.",
  },
  place: {
    about: "a postcard from a place",
    options: [
      opt("name", "Thanchi", "the place", 0),
      opt("where", "Bandarban", "where it is"),
      opt("date", "Nov 2026", "when you were there"),
      cover("photo", "/assets/thanchi.jpg"),
      opt("alt", "The river at Thanchi", "what the photo shows, for screen readers"),
      opt("map", "https://maps.example.com/thanchi", "a link to it on a map"),
    ],
    inside: "The message on the back of the postcard, in Markdown.",
    example: "The river does all the talking here.",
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
      opt("to", "S M Hasib Hasnain", "who it was given to (you, if left out)"),
    ],
    inside: "A note on it, in Markdown.",
    example: "The final project was the booking system.",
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
      link("https://example.com/event"),
    ],
    inside: "A note on it, in Markdown.",
    example: "Built the booking API in six hours.",
  },
  app: {
    about: "an app you use",
    options: [
      opt("name", "Obsidian", "the app", 0),
      opt("platform", "Android", "where it runs"),
      opt("category", "Productivity", "what kind of app it is"),
      cover("icon", "/assets/app-icon.png"),
      link("https://obsidian.md"),
      opt("price", "Free", "the button's text (Get if left out)"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "Where these posts are written.",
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
      link("https://example.com/game"),
    ],
    inside: "Your note on it, in Markdown.",
    example: "One more run, every time.",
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
      opt("link", "https://example.com/post", "a link to the original post"),
    ],
    inside: "The post, in Markdown. Quote public posts, or ones you have permission for.",
    example: "Shipped the booking system today.",
  },
  comments: {
    about: "a comment thread, drawn statically",
    options: [
      opt("platform", "youtube", "youtube, reddit, github, hackernews, facebook, stackoverflow, devto, discord or blog", 0),
      opt("title", "3 comments", "the heading"),
    ],
    inside: "Each comment: @ name | when | score | flags (author, pinned, accepted). A > before the name is a reply, >> a reply to a reply.",
    example: "@ A Reader | 2 days ago | 34 | pinned\nThe comment, in Markdown.\n@ > S M Hasib Hasnain | 1 day ago | 5 | author\nA reply.",
  },

  // ---- embeds (nothing loads until the reader presses play)
  yt: {
    about: "a YouTube video, loaded on play",
    options: [
      pos("id or link", "aircAruvnKk", "the video id, or any YouTube link"),
      opt("title", "How indexes work", "the title on the poster"),
      opt("start", "42", "start at this many seconds"),
      opt("caption", "The part about B-trees is the good bit", "a caption under it"),
      opt("ratio", "16 / 9", "the shape: 16 / 9, 4 / 3, 1 / 1…"),
    ],
    example: null,
  },
  spotify: {
    about: "a Spotify track, album, playlist, episode or show, loaded on play",
    options: [
      pos("link", "https://open.spotify.com/track/...", "the Spotify link"),
      opt("title", "So What", "the title on the poster"),
      opt("artist", "Miles Davis", "the artist"),
    ],
    example: null,
  },
  map: {
    about: "a place on a map, loaded on tap",
    options: [
      opt("q", "Nilgiri, Bandarban", "a search, opened in Google Maps"),
      opt("lat", "21.92", "latitude: with lon, opened in OpenStreetMap instead"),
      opt("lon", "92.33", "longitude, with lat"),
      opt("zoom", "13", "how close in, with lat/lon"),
      opt("title", "Nilgiri", "the title on the poster"),
      opt("caption", "Where the clouds sit below you", "a caption under it"),
    ],
    example: null,
  },
  pen: {
    about: "a CodePen, loaded on play",
    options: [
      opt("user", "hasibhasnain", "the CodePen user"),
      opt("id", "abcdef", "the pen's id"),
      opt("tab", "result", "result, html, css or js"),
      opt("title", "A booking button", "the title on the poster"),
    ],
    example: null,
  },
  figma: {
    about: "a Figma file, loaded on play",
    options: [
      pos("link", "https://www.figma.com/file/...", "the Figma link"),
      opt("title", "Booking flow", "the title on the poster"),
    ],
    example: null,
  },
  frame: {
    about: "any other page in a frame, loaded on play (a live demo, say)",
    options: [
      opt("src", "https://example.com/demo", "the page's address", 0),
      opt("title", "Live demo", "the title on the poster"),
      opt("ratio", "4 / 3", "the shape: 16 / 9, 4 / 3, 1 / 1…"),
    ],
    example: null,
  },
  video: {
    about: "a video from this site, loaded straight away",
    options: [
      pos("src", "/assets/demo.mp4", "the video file"),
      opt("poster", "/assets/demo.jpg", "the picture shown before it plays"),
      opt("caption", "Booking a slot, end to end", "a caption under it"),
      opt("loop", "true", "true: silent, looping, no controls (for short screen recordings)"),
    ],
    example: null,
  },
  audio: {
    about: "an audio note, drawn as a cassette",
    options: [
      pos("src", "/assets/note.mp3", "the audio file"),
      opt("title", "A note from Thanchi", "the title on the cassette"),
      opt("by", "S M Hasib Hasnain", "who recorded it"),
    ],
    example: null,
  },
  pdf: {
    about: "a PDF viewer with a download button",
    options: [
      pos("src", "/assets/cv.pdf", "the PDF file"),
      opt("title", "My CV", "the title in the bar"),
      opt("pages", "2", "how many pages"),
    ],
    example: null,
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
      opt("visibility", "Public", "Public or Private"),
    ],
    inside: "The description, in Markdown.",
    example: "A booking system that cannot double-book a slot.",
  },
  linkcard: {
    about: "a link preview card",
    options: [
      pos("url", "https://example.com/post", "where the card links to"),
      opt("title", "How indexes work", "the card's title"),
      opt("site", "Example", "the site's name"),
      opt("image", "/assets/card.jpg", "a picture for the card"),
    ],
    inside: "The description, in Markdown.",
    example: "B-trees, explained with a phone book.",
  },
};

/** The picker groups, in BLOCKS.md's order. Every block in BLOCK_HELP is in exactly one. */
export const BLOCK_GROUPS: { title: string; ids: string[] }[] = [
  { title: "Writing", ids: ["tldr", "timeline", "steps", "proscons", "stats", "elevation", "receipt", "phone", "glossary", "flashcard", "ticket", "messages", "keys", "quote", "divider"] },
  { title: "Code & backend", ids: ["endpoint", "http", "tests", "tree", "dbtable", "diff", "bench", "error", "commit", "adr"] },
  { title: "Research & AI", ids: ["model", "results", "confusion", "sparkline", "chat", "prompt", "hypothesis"] },
  { title: "Objects", ids: ["browser", "terminal", "spec", "folder", "poster", "lab", "paperpage"] },
  { title: "Media cards", ids: ["movie", "book", "album", "podcast", "place", "certificate", "event", "app", "game"] },
  { title: "Social", ids: ["social", "comments"] },
  { title: "Embeds", ids: ["yt", "spotify", "map", "pen", "figma", "frame", "video", "audio", "pdf", "repo", "linkcard"] },
];

/** A value as the tag writes it: bare when it's one plain word, quoted otherwise. */
function bareValue(v: string): string {
  const clean = v.replace(/"/g, "”").replace(/\s*\n\s*/g, " ");
  return /^[\w.+\-/:#@%]+$/.test(clean) ? clean : `"${clean}"`;
}

/** Writes a shortcode from its options and what's inside it. */
export function writeShortcode(name: string, args: { key: string; value: string }[], content: string | null): string {
  const parts = args.filter(a => a.key || a.value.trim())
    .map(a => (a.key ? `${a.key}="${a.value.replace(/"/g, "”").replace(/\s*\n\s*/g, " ")}"` : bareValue(a.value)));
  const open = `<?! ${name}${parts.length ? " " + parts.join(" ") : ""}`;
  return content === null ? `${open} /?>` : `${open} ?>\n${content.replace(/\s+$/, "")}\n<?!/ ${name} ?>`;
}

/** The example shortcode the help builds: every option, filled with its example. */
export function exampleShortcode(name: string, help: BlockHelp): string {
  const args = help.options.map(o => ({ key: o.positional ? "" : o.name, value: o.example }));
  return writeShortcode(name, args, help.example === undefined ? "…" : help.example);
}

/**
 * What tapping a block in the picker puts in the post, CURSOR marking where the
 * cursor lands. The hand-written templates keep their shape; the rest start from
 * their example, cursor inside the content, or at the first option's value.
 */
export function blockText(id: string): string {
  const template = BLOCKS.find(b => b.id === id);
  if (template) return template.text;
  const help = BLOCK_HELP[id];
  if (!help) return `<?! ${id} ${CURSOR}?>\n\n<?!/ ${id} ?>`;
  const text = exampleShortcode(id, help);
  if (help.example) {
    const at = text.indexOf("?>\n");
    if (at >= 0) return text.slice(0, at + 3) + CURSOR + text.slice(at + 3);
  }
  const first = help.options[0]?.example;
  const at = first ? text.indexOf(first) : -1;
  return at >= 0 ? text.slice(0, at) + CURSOR + text.slice(at) : text;
}
