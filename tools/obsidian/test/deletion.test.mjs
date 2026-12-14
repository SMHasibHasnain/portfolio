// Checks for src/deletion.ts, run with: npm test
import assert from "node:assert";
import { referencedOutside, tidySpan } from "../src/deletion.ts";
import { momentSpans } from "../src/structure.ts";
import { findAll } from "../src/shortcodes.ts";

// As the moment form does it: raw spans from structure.ts, tidied here.
const tidyMoment = (text, from, to) => {
  const raw = momentSpans(text, from, to);
  return { heading: tidySpan(text, raw.heading), whole: tidySpan(text, raw.whole), bodyWords: raw.bodyWords };
};

const cut = (text, span) => text.slice(0, span.from) + text.slice(span.to);
const spanOf = (text, name) => {
  const s = findAll(text).find(x => x.name === name);
  assert.ok(s, `no ${name} in ${JSON.stringify(text)}`);
  return s;
};

// A block between paragraphs: its lines and the blank lines after go,
// the neighbours stay one blank line apart.
let doc = "Before.\n\n<?! tldr ?>\nShort.\n<?!/ tldr ?>\n\nAfter.\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "tldr"))), "Before.\n\nAfter.\n");

// Self-closing photo at the start and at the end.
doc = "<?! photo hill.jpg alt=\"Hill\" /?>\n\nWords.\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "photo"))), "Words.\n");
doc = "Words.\n\n<?! photo hill.jpg alt=\"Hill\" /?>\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "photo"))), "Words.\n");
doc = "Words.\n\n<?! photo hill.jpg alt=\"Hill\" /?>";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "photo"))), "Words.\n");

// Front matter is never eaten, even when the piece is the whole body.
doc = "---\nTitle: X\n---\n\n<?! divider /?>\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "divider"))), "---\nTitle: X\n---\n");

// Paired photo layout: the photo lines inside go with it.
doc = "Intro.\n\n<?! pair ?>\na.jpg | A\nb.jpg | B\n<?!/ pair ?>\n\nEnd.\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "pair"))), "Intro.\n\nEnd.\n");

// Inline shortcode: cut out exactly, the sentence stays.
doc = "Press <?! keys \"Ctrl+S\" /?> to save.\n";
assert.equal(cut(doc, tidySpan(doc, spanOf(doc, "keys"))), "Press  to save.\n");

// Consecutive pieces: deleting either leaves the other separated.
doc = "<?! divider /?>\n\n<?! divider stars /?>\n\nWords.\n";
const dividers = findAll(doc).filter(s => s.name === "divider");
assert.equal(cut(doc, tidySpan(doc, dividers[0])), "<?! divider stars /?>\n\nWords.\n");
assert.equal(cut(doc, tidySpan(doc, dividers[1])), "<?! divider /?>\n\nWords.\n");

// Moment: heading only keeps the words; whole takes them to the next moment.
doc = `Intro.

<?! moment "One" date="1 Aug 2026" photo="one.jpg" alt="One" /?>

Words under one, with a photo.

<?! photo two.jpg alt="Two" /?>

<?! moment "Two" date="2 Aug 2026" /?>

Words under two.
`;
let one = spanOf(doc, "moment");
let spans = tidyMoment(doc, one.from, one.to);
assert.ok(spans.bodyWords > 5, `body words counted, got ${spans.bodyWords}`);
assert.equal(cut(doc, spans.heading), `Intro.

Words under one, with a photo.

<?! photo two.jpg alt="Two" /?>

<?! moment "Two" date="2 Aug 2026" /?>

Words under two.
`);
assert.equal(cut(doc, spans.whole), `Intro.

<?! moment "Two" date="2 Aug 2026" /?>

Words under two.
`);

// Last moment, whole: no gap left at the end of the post.
const two = findAll(doc).filter(s => s.name === "moment")[1];
spans = tidyMoment(doc, two.from, two.to);
assert.equal(cut(doc, spans.whole), `Intro.

<?! moment "One" date="1 Aug 2026" photo="one.jpg" alt="One" /?>

Words under one, with a photo.

<?! photo two.jpg alt="Two" /?>
`);

// A moment with nothing under it, and a fake moment in a code fence
// after it: the fence is not the next moment, it belongs to this one.
doc = "```\n<?! moment \"Fake\" /?>\n```\n\n<?! moment \"Real\" /?>\n";
const real = findAll(doc).find(s => s.name === "moment" && s.from > 10);
spans = tidyMoment(doc, real.from, real.to);
assert.equal(spans.bodyWords, 0);
assert.equal(cut(doc, spans.heading), "```\n<?! moment \"Fake\" /?>\n```\n");

// References: front matter and other pieces count; the deleted span doesn't.
doc = "---\nCoverPhoto: hill.jpg\n---\n\n<?! photo hill.jpg alt=\"Hill\" /?>\n\n<?! photo lake.jpg alt=\"Lake\" /?>\n";
const hill = tidySpan(doc, spanOf(doc, "photo"));
assert.equal(referencedOutside(doc, "hill.jpg", hill), true); // the cover
assert.equal(referencedOutside(doc, "lake.jpg", hill), true); // another photo
doc = "Words.\n\n<?! pair ?>\na.jpg | A\nb.jpg | B\n<?!/ pair ?>\n";
const pair = tidySpan(doc, spanOf(doc, "pair"));
assert.equal(referencedOutside(doc, "a.jpg", pair), false);
assert.equal(referencedOutside(doc, "", pair), false);

console.log("deletion: ok");
