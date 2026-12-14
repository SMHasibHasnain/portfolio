// Drift guard: the plugin's block catalog (src/catalog.ts) hand-mirrors BLOCKS.md
// and the C# shortcodes in src/Blocks/. This test fails when they disagree, so
// adding a block to the site without teaching the plugin (or the other way round)
// is caught by `npm test` instead of on the phone.
//
// Run with: npm test   (or: node test/blocks.test.mjs)
import assert from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BLOCKS, BLOCK_GROUPS, BLOCK_HELP } from "../src/catalog.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const blocksMd = readFileSync(join(root, "BLOCKS.md"), "utf8");

// --- block names from BLOCKS.md: "**name** — …" lines and "| **name** | …" rows.
const fromMd = new Map(); // name -> the text that documents it (for option checks)
{
  const lines = blocksMd.split("\n");
  let current = null;
  for (const line of lines) {
    const head = /^\*\*([a-z][a-z0-9-]*)\*\*/.exec(line) ?? /^\|\s*\*\*([a-z][a-z0-9-]*)\*\*\s*\|/.exec(line);
    if (head) {
      current = head[1];
      assert(!fromMd.has(current), `BLOCKS.md documents "${current}" twice`);
      fromMd.set(current, line + "\n");
    } else if (current) {
      // A section heading ends the block's documentation.
      if (/^#{2,3} /.test(line)) current = null;
      else fromMd.set(current, fromMd.get(current) + line + "\n");
    }
  }
}

// --- block names from the C#: one `class XShortcode : Block` per block in
// src/Blocks/, and the shortcode name is the class name lowercased
// (DbTableShortcode -> dbtable, LinkCardShortcode -> linkcard).
const fromCs = new Set();
for (const f of readdirSync(join(root, "src", "Blocks")).filter(f => f.endsWith(".cs"))) {
  const cs = readFileSync(join(root, "src", "Blocks", f), "utf8");
  for (const m of cs.matchAll(/class\s+(\w+)Shortcode\s*:\s*Block\b/g)) fromCs.add(m[1].toLowerCase());
}

const help = new Set(Object.keys(BLOCK_HELP));
const grouped = BLOCK_GROUPS.flatMap(g => g.ids);
const templates = BLOCKS.map(b => b.id);

const diff = (a, b) => [...a].filter(x => !b.has(x)).sort();
const check = (label, a, b) => {
  assert.deepEqual(diff(a, b), [], `${label}: only in the first: ${diff(a, b).join(", ")}`);
  assert.deepEqual(diff(b, a), [], `${label}: only in the second: ${diff(b, a).join(", ")}`);
};

assert(fromMd.size > 0 && fromCs.size > 0, "parsed no blocks at all — the parsers above are broken");
check("BLOCKS.md vs src/Blocks/*.cs", new Set(fromMd.keys()), fromCs);
check("BLOCKS.md vs catalog BLOCK_HELP", new Set(fromMd.keys()), help);
check("BLOCK_HELP vs BLOCK_GROUPS", help, new Set(grouped));
assert.equal(grouped.length, new Set(grouped).size, "a block is in two picker groups (or twice in one)");
assert.deepEqual(diff(new Set(templates), help), [], `BLOCKS templates with no BLOCK_HELP: ${diff(new Set(templates), help).join(", ")}`);
assert.equal(templates.length, new Set(templates).size, "a BLOCKS template id is duplicated");

// --- options: every option name BLOCKS.md documents for a block must be in
// BLOCK_HELP, so the ✎ form offers it. Parsed from "Options:"/"Option:" lines
// (plus their wrapped continuation), "All of them:" (social), and the Options
// column of the media/embed tables. Backticked values (`cursor="false"`) count
// as their name; backticked prose that isn't a plain option name is ignored.
// Blocks whose options are only shown inside an example shortcode (phone,
// flashcard, keys, spotify, frame …) aren't option-checked — only named.
const optionNames = (text) =>
  [...text.matchAll(/`([a-z][a-z0-9-]*)(?:=[^`]*)?`/g)].map(m => m[1]);

let optionChecked = 0;
for (const [name, doc] of fromMd) {
  const documented = new Set();
  const lines = doc.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\|/.test(line)) {
      // A table row for this block: only the last column lists options.
      const cells = line.split("|").map(c => c.trim()).filter(Boolean);
      if (cells.length >= 3 && cells[0] === `**${name}**`) optionNames(cells[cells.length - 1]).forEach(o => documented.add(o));
      continue;
    }
    const m = /(?:^|\.\s)(?:Options?|All of them):\s*(.*)$/.exec(line);
    if (m) {
      let text = m[1];
      // The list may wrap onto the next line (indented, or starting with a backtick).
      while (i + 1 < lines.length && /^\s+`/.test(lines[i + 1])) text += " " + lines[++i].trim();
      // Stop at the end of the sentence: "`title`. Facts are the credits."
      optionNames(text.split(/\.\s/)[0]).forEach(o => documented.add(o));
    }
  }
  if (!documented.size) continue;
  optionChecked++;
  const known = new Set(BLOCK_HELP[name].options.map(o => o.name));
  const missing = [...documented].filter(o => !known.has(o));
  assert.deepEqual(missing, [],
    `BLOCKS.md documents option(s) ${missing.join(", ")} for "${name}" but catalog BLOCK_HELP doesn't offer them — add them in src/catalog.ts`);
}

console.log(`blocks: ${fromMd.size} blocks agree across BLOCKS.md, src/Blocks/*.cs, BLOCK_HELP and BLOCK_GROUPS; ` +
  `${templates.length} templates; options checked for ${optionChecked} blocks.`);
