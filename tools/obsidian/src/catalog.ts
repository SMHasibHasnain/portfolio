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
  { id: "photo", name: "photo: one photo", count: [1, 1], frames: FOR_PHOTO, hint: "One photo in the text. Can take any frame, a size and a side." },
  { id: "wide", name: "wide: full width", count: [1, 1], frames: FOR_WIDE, hint: "One photo, wider than the text." },
  { id: "pair", name: "pair: two side by side", count: [2, 2], frames: FOR_ROWS, hint: "Two photos next to each other." },
  { id: "grid", name: "grid: an even grid", count: [3, 12], frames: FOR_ROWS, hint: "Three or more, the same size." },
  { id: "scatter", name: "scatter: prints on a table", count: [2, 5], frames: FOR_SCATTER, hint: "Loose prints, each with a handwritten note." },
  { id: "mosaic", name: "mosaic: a magazine page", count: [3, 6], frames: [NONE], hint: "The first photo big, the rest around it." },
  { id: "stack", name: "stack: a pile of prints", count: [2, 6], frames: [NONE], hint: "Prints on top of each other; tap to go through." },
  { id: "booth", name: "booth: photo booth strip", count: [3, 4], frames: [NONE], hint: "A strip of 3 or 4. Takes place and date." },
  { id: "collage", name: "collage: a scrapbook page", count: [3, 5], frames: [NONE], hint: "Taped onto a page at angles." },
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
  ["", "Default (polaroid in the margin)"],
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
