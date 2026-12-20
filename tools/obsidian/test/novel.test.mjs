// Checks for the travel-novel rules: chapters.ts, check.ts novel validation,
// structure chapter segments, and stripDraft. Run with: npm test
import assert from "node:assert";
import { chaptersOf, isNovel, resolveChapterIds, unrecognisedFrontMatter } from "../src/chapters.ts";
// check.ts pulls in the catalog/render chain with extensionless imports
// (bundler style), so bundle it the way the plugin build does, then import.
import { buildSync } from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const bundled = join(mkdtempSync(join(tmpdir(), "hs-novel-")), "check.mjs");
buildSync({
  entryPoints: [new URL("../src/check.ts", import.meta.url).pathname],
  bundle: true, format: "esm", platform: "node", outfile: bundled, logLevel: "silent",
});
const { check } = await import(bundled);
import { assemble, parseStructure } from "../src/structure.ts";
import { inResetScope, stripDraft } from "../src/githubsync.ts";

// Chapters: ## headings outside fences, ids read, prose mentions ignored.
const body = [
  "Intro with a {#chapter-99} mention.",
  "",
  "## Prologue {#prologue}",
  "",
  "Words.",
  "",
  "```",
  "## Not a chapter {#chapter-50}",
  "```",
  "",
  "~~~",
  "## Also code",
  "~~~",
  "",
  "## Chapter 1 — Start {#chapter-1}",
  "",
  "More.",
  "",
  "## Chapter 2 — No id yet",
].join("\n");
const chapters = chaptersOf(body);
assert.deepEqual(chapters.map(c => [c.title, c.id]), [
  ["Prologue", "prologue"],
  ["Chapter 1 — Start", "chapter-1"],
  ["Chapter 2 — No id yet", "chapter-2"],
]);
assert.ok(chapters[1].at > body.indexOf("```"), "chapter offsets point into the body");

assert.equal(isNovel({ Story: " Novel " }), true);
assert.equal(isNovel({ Story: "trip" }), false);
assert.equal(isNovel({}), false);

// Unrecognised front matter: YAML lines, no opening ---, nothing parsed.
assert.equal(unrecognisedFrontMatter({}, "Title: X\nStory: novel\nDraft: true\n---\n\nBody"), true);
assert.equal(unrecognisedFrontMatter({}, "---\nTitle: X\n---\n\nBody"), false);
assert.equal(unrecognisedFrontMatter({ Title: "X" }, "Title: X\nDraft: true"), false);
assert.equal(unrecognisedFrontMatter({}, "Just prose.\n\nMore prose."), false);

// Check: a sound novel passes; each novel fault is named, with a Fix target.
const fm = {
  Title: "A novel", Description: "x".repeat(80), Story: "novel",
  Place: "Thanchi", When: "November 2026", CoverPhoto: "cover.jpg", CoverAlt: "Hasib on a hill",
};
const good = "## Prologue\n\nWords.\n\n## Chapter 1\n\nMore words.\n";
assert.deepEqual(check(fm, good, ["cover.jpg"], null), []);

const noPlace = check({ ...fm, Place: "", When: "" }, good, ["cover.jpg"], null);
assert.deepEqual(noPlace.map(i => i.fix).sort(), ["place", "when"]);

// Opening prose with no heading is the prologue; one chapter so far is
// a novel being written, not a fault. No chapters at all still warns.
assert.deepEqual(check(fm, "Opening words.\n\n## Chapter 1\n\nWords.\n", ["cover.jpg"], null), []);
const noChapter = check(fm, "Only opening words.\n", ["cover.jpg"], null);
assert.ok(noChapter.some(i => /no ## chapter/.test(i.text) && i.fix === "story"));

// No {#id} anywhere is fine now — ids are generated. Only a real
// duplicate (two explicit ids alike) warns.
const badIds = check(fm, "## One\n\n## Two {#chapter-1}\n\n## Three {#chapter-1}\n", ["cover.jpg"], null);
assert.ok(!badIds.some(i => /no \{#/.test(i.text)), "missing id is not a warning any more");
assert.ok(badIds.some(i => /used twice/.test(i.text)));

assert.ok(check({ ...fm, Story: "saga" }, good, ["cover.jpg"], null)
  .some(i => i.level === "error" && /only story kind is "novel"/.test(i.text)));

// Credit/depicts: rows and story accept them now; bad depicts still errors.
const row = `<?! pair credit="Munjurul" depicts="hasib" ?>\na.jpg | Hasib at the falls\nb.jpg | Hasib on the raft\n<?!/ pair ?>\n`;
assert.deepEqual(check(fm, good + row, ["cover.jpg", "a.jpg", "b.jpg"], null), []);
assert.ok(check(fm, good + row.replace('depicts="hasib"', 'depicts="friend"'), ["cover.jpg", "a.jpg", "b.jpg"], null)
  .some(i => i.level === "error" && /only depicts="hasib"/.test(i.text)));
const story = `<?! story credit="Munjurul" depicts="hasib" ?>\n@ a.jpg | Hasib\nStep text.\n<?!/ story ?>\n`;
assert.deepEqual(check(fm, good + story, ["cover.jpg", "a.jpg"], null), []);

// Cover credit/depicts validation.
assert.ok(check({ ...fm, CoverDepicts: "friend" }, good, ["cover.jpg"], null)
  .some(i => i.level === "error" && /CoverDepicts/.test(i.text)));
assert.deepEqual(check({ ...fm, CoverCredit: "Munjurul", CoverDepicts: "hasib" }, good, ["cover.jpg"], null), []);

// Structure: a novel chapter is one segment, heading and prose together;
// dragging chapters reorders whole chapters and loses nothing.
const novel = `---
Title: Novel
Story: novel
Draft: true
---

Opening line.

## Prologue {#prologue}

Prologue words.

<?! moment "Scene" photo="a.jpg" alt="A" /?>

Under the scene.

## Chapter 1 {#chapter-1}

Chapter words.
`;
const s = parseStructure(novel);
assert.deepEqual(s.segments.map(x => x.kind), ["paragraph", "chapter", "chapter"]);
assert.match(s.segments[1].text, /Prologue words[\s\S]*Under the scene/);
assert.equal(assemble(s, [0, 1, 2]), novel, "round-trip byte for byte");
const swapped = assemble(s, [0, 2, 1]);
assert.ok(swapped.indexOf("Chapter 1") < swapped.indexOf("Prologue"));
assert.ok(swapped.indexOf("Chapter words") < swapped.indexOf("Prologue words"));
assert.match(swapped, /Prologue[\s\S]*Under the scene/, "scene stays in its chapter");

// The same post without Story: novel keeps fine-grained pieces.
const plain = parseStructure(novel.replace("Story: novel\n", ""));
assert.ok(plain.segments.some(x => x.kind === "heading"));
assert.ok(plain.segments.some(x => x.kind === "moment"));

// Generated chapter ids: prologue rule, numbering, explicit honoured,
// generated ids step around explicit ones (the site's rule, chapters.ts).
assert.deepEqual(
  chaptersOf("## ভূমিকা\n\n## অধ্যায় ১ — বারো জন\n\n## অধ্যায় ২ — পথে\n").map(c => c.id),
  ["prologue", "chapter-1", "chapter-2"], "the Bandarban draft keeps its anchors");
assert.deepEqual(
  resolveChapterIds([{ title: "PROLOGUE" }, { title: "One" }, { title: "Two", explicit: "custom" }, { title: "Three" }]),
  ["prologue", "chapter-1", "custom", "chapter-2"]);
assert.deepEqual(
  resolveChapterIds([{ title: "One" }, { title: "Two", explicit: "chapter-1" }, { title: "Three" }]),
  ["chapter-2", "chapter-1", "chapter-3"], "auto numbering avoids explicit ids");
assert.deepEqual(
  resolveChapterIds([{ title: "ভূমিকা", explicit: "start" }, { title: "অধ্যায় ১" }]),
  ["start", "chapter-1"], "explicit prologue id honoured, numbering unaffected");

// Toolbar: a new chapter heading carries no {#...} to look at.
import { writeFileSync } from "node:fs";
const stub = join(mkdtempSync(join(tmpdir(), "hs-obsidian-")), "obsidian.mjs");
writeFileSync(stub, "export const setIcon = () => {};\nexport class MarkdownView {}\n");
const toolbarBundled = join(mkdtempSync(join(tmpdir(), "hs-toolbar-")), "toolbar.mjs");
buildSync({
  entryPoints: [new URL("../src/toolbar.ts", import.meta.url).pathname],
  bundle: true, format: "esm", platform: "node", outfile: toolbarBundled, logLevel: "silent",
  alias: { obsidian: stub },
});
const { chapterText, nextChapter } = await import(toolbarBundled);
const fakeEditor = text => ({ getValue: () => text });
assert.equal(nextChapter(fakeEditor("## ভূমিকা\n\nWords.\n")), 1, "prologue alone: next is chapter 1");
assert.equal(nextChapter(fakeEditor("## ভূমিকা\n\n## অধ্যায় ১ — শুরু\n")), 2);
const inserted = chapterText(fakeEditor("## ভূমিকা\n\n## অধ্যায় ১ — শুরু\n"), "bn");
assert.equal(inserted.text, "## অধ্যায় ২ — \n\n");
assert.ok(!inserted.text.includes("{#"), "no {#id} in a new chapter heading");

// stripDraft: wherever the Draft line sits; null when there is none.
assert.equal(stripDraft("---\nTitle: X\nDraft: true\n---\n\nBody\n"), "---\nTitle: X\n---\n\nBody\n");
assert.equal(stripDraft("---\nDraft: true\nTitle: X\n---\nBody"), "---\nTitle: X\n---\nBody");
assert.equal(stripDraft('---\nTitle: X\n"Draft": true\n---\nBody'), "---\nTitle: X\n---\nBody");
assert.equal(stripDraft("---\nDraft: true\n---\nBody"), "---\n---\nBody");
assert.equal(stripDraft("---\nTitle: X\n---\nDraft: true in prose"), null);
assert.equal(stripDraft("No front matter\nDraft: true"), null);

// Reset never touches backups, trash, or build output at any depth.
for (const path of [".hasib-site-backup/2026-12-20/input/a.md", ".trash/old.md",
  "tools/obsidian/node_modules/pkg/index.js", "src/bin/Debug/app.dll", "a/b/obj/x.json"])
  assert.equal(inResetScope(path), false, path);
assert.equal(inResetScope("input/bn/life/novel.md"), true);

console.log("novel: chapters, check, structure segments, stripDraft and reset scope check out.");
