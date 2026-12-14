// Checks for src/structure.ts, run with: npm test
import assert from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { assemble, parseStructure } from "../src/structure.ts";

const kinds = s => s.segments.map(x => x.kind);
const ids = s => s.segments.map(x => x.id);

// Round-trip: every real post in the repo comes back byte for byte.
const posts = [];
const walk = d => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith(".md")) posts.push(p);
  }
};
walk(new URL("../../../input", import.meta.url).pathname);
assert.ok(posts.length > 30, `expected the repo's posts, found ${posts.length}`);
for (const p of posts) {
  const text = readFileSync(p, "utf8");
  const s = parseStructure(text);
  assert.equal(assemble(s, ids(s)), text, `round-trip changed ${p}`);
  // Reversing keeps every piece's words and the front matter.
  const reversed = assemble(s, [...ids(s)].reverse());
  assert.ok(reversed.startsWith(s.head), `front matter moved in ${p}`);
  for (const seg of s.segments) assert.ok(reversed.includes(seg.text.trim()), `lost a piece of ${p}`);
}

// The sample trip: intro paragraph, then five moments with their text inside.
const trip = readFileSync(new URL("../../../input/life/sample-tour-bandarban.md", import.meta.url), "utf8");
const ts = parseStructure(trip);
assert.deepEqual(kinds(ts), ["paragraph", "moment", "moment", "moment", "moment", "moment"]);
assert.match(ts.segments[1].label, /Night bus · 12 Aug 2026/);
assert.equal(ts.segments[1].photo, "night-bus.jpg");
assert.match(ts.segments[1].text, /cold seat by the window/);
// Moving the last moment up carries its paragraph with it.
const moved = assemble(ts, [0, 5, 1, 2, 3, 4]);
assert.ok(moved.indexOf("The market wakes up") < moved.indexOf("Night bus"));
assert.match(moved, /The market wakes up[\s\S]*too many oranges[\s\S]*Night bus/);

// Every kind in one post, front matter fixed, fences/lists/tables intact.
const doc = `---
Title: Test
Draft: true
---

Opening words
over two lines.

## A heading

- one
- two

  still the list

\`\`\`csharp
var x = "<?! moment not real /?>";
\`\`\`

| A | B |
|---|---|
| 1 | 2 |

> a quote
> more quote

<?! photo frame="polaroid" ?>
hill.jpg | The hill
<?!/ photo ?>

<?! tldr ?>
Short version.
<?!/ tldr ?>

---

<div class="x">raw</div>

Last words.`;
const s = parseStructure(doc);
assert.deepEqual(kinds(s),
  ["paragraph", "heading", "list", "code", "table", "quote", "photo", "block", "divider", "html", "paragraph"]);
assert.equal(assemble(s, ids(s)), doc);
assert.equal(s.segments[6].photo, "hill.jpg");
assert.match(s.segments[3].text, /not real/); // the fence's shortcode is code, not a moment
const swapped = assemble(s, [10, ...ids(s).slice(1, 10), 0]);
assert.ok(swapped.startsWith("---\nTitle: Test\nDraft: true\n---\n\nLast words."));
assert.ok(swapped.trimEnd().endsWith("over two lines."));
assert.ok(!swapped.includes("\n\n\n"), "no triple blank lines after a reorder");

// A moment swallows blocks and photos under it until the next moment.
const withBlock = `Intro.

<?! moment "One" date="1 Aug 2026" /?>

Words under one.

<?! photo ?>
a.jpg | A
<?!/ photo ?>

<?! moment "Two" date="2 Aug 2026" /?>

Words under two.
`;
const ms = parseStructure(withBlock);
assert.deepEqual(kinds(ms), ["paragraph", "moment", "moment"]);
assert.match(ms.segments[1].text, /a\.jpg/);
const flipped = assemble(ms, [0, 2, 1]);
assert.ok(flipped.indexOf("Two") < flipped.indexOf("One"));
assert.match(flipped, /Words under two\.[\s\S]*Words under one\.[\s\S]*a\.jpg/);

// Inline shortcodes stay in their paragraph; no front matter is fine.
const inline = `Use <?! keys "Ctrl+S" /?> to save.\n\nNext.`;
const is = parseStructure(inline);
assert.deepEqual(kinds(is), ["paragraph", "paragraph"]);
assert.equal(is.head, "");
assert.equal(assemble(is, ids(is)), inline);

// No trailing newline survives a reorder; empty body has no segments.
const bare = parseStructure("One.\n\nTwo.");
assert.equal(assemble(bare, [1, 0]), "Two.\n\nOne.");
assert.deepEqual(parseStructure("---\nTitle: X\n---\n").segments, []);

console.log(`structure: ok (${posts.length} real posts round-trip)`);
