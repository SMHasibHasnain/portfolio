// Checks for src/liveblocks.ts (which blocks draw live in the editor, and how
// the site's CSS is scoped into a shadow root), run with: npm test
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { allFontCss, inRanges, isLiveBlock, LIVE_BLOCKS, quietRanges, scopeSiteCss, standsAlone } from "../src/liveblocks.ts";

// Phase 1 set: photo layouts, moment, divider, simple writing blocks.
for (const name of ["photo", "wide", "pair", "grid", "scatter", "mosaic", "stack", "booth", "collage", "story",
  "moment", "divider", "tldr", "quote", "ticket", "steps", "timeline", "proscons", "stats", "glossary", "receipt"])
  assert.ok(isLiveBlock(name), name);
// Embeds, media cards, code/research blocks and inline keys keep their chips.
for (const name of ["yt", "spotify", "map", "movie", "book", "terminal", "endpoint", "keys", "social", "linkcard"])
  assert.ok(!isLiveBlock(name), name);
assert.equal(LIVE_BLOCKS.size, 21);

// Standing alone: whitespace around it on its lines, nothing else.
const post = "intro\n\n<?! tldr ?>\nhello\n<?!/ tldr ?>\n\ntext <?! quote ?>x<?!/ quote ?> more\n  <?! divider /?>  \n";
assert.ok(standsAlone(post, post.indexOf("<?! tldr"), post.indexOf("<?!/ tldr") + 12));
assert.ok(!standsAlone(post, post.indexOf("<?! quote"), post.indexOf("<?!/ quote") + 13));
assert.ok(standsAlone(post, post.indexOf("<?! divider"), post.indexOf("<?! divider") + 16));

// Front matter and code fences are quiet: a shortcode there is talked about.
const fenced = "---\nTitle: x\n---\n\n```\n<?! tldr ?>\n```\n\n<?! tldr ?>\n";
const quiet = quietRanges(fenced);
assert.ok(inRanges(quiet, fenced.indexOf("Title")));
assert.ok(inRanges(quiet, fenced.indexOf("<?! tldr")));
assert.ok(!inRanges(quiet, fenced.lastIndexOf("<?! tldr")));

// CSS scoping against the real site stylesheet copy.
const site = readFileSync(new URL("../../../.obsidian/plugins/hasib-site/site.css", import.meta.url), "utf8");
const blocks = readFileSync(new URL("../../../input/css/blocks.css", import.meta.url), "utf8");
const scoped = scopeSiteCss(site + "\n" + blocks);
assert.ok(scoped.includes(":host{--paper:"), "root vars move to the host");
assert.ok(scoped.includes(':host([data-theme="dark"])'), "dark vars keyed off the host");
assert.ok(scoped.includes(':host([lang="bn"])'), "Bangla rules keyed off the host");
assert.ok(!/(?<![-\w.])body(?![-\w])/.test(scoped.replace(".hs-live-root::before{display:none!important}", "")), "no bare body selector left");
assert.ok(scoped.includes(".blk-body") || scoped.includes(".leg-body"), "class names containing body survive");
assert.ok(!scoped.includes(":host(:host("), "no double-wrapped host");
assert.ok(scoped.includes(".hs-live-root::before{display:none!important}"), "paper backdrop neutralised");
assert.ok(scoped.includes("min-height:0!important"), "body's min-height:100vh neutralised, no screen-tall sheet under a block");
assert.ok(scoped.includes(".hs-live-root .prose>*{margin-top:0!important;margin-bottom:0!important}"), "every drawn block's site outer margins zeroed, no empty band above or below");
assert.ok(scoped.includes("background:transparent!important"), "root paper transparent, remaining spacing shows the editor background");
assert.ok(!scoped.includes(">:first-child{margin-top:0!important;padding-top:0}"), "card inner top padding kept, label stays inside the border");
assert.ok(!scoped.includes(">:last-child{margin-bottom:0!important;padding-bottom:0}"), "card inner bottom padding kept");

// All font families for live blocks (handwriting included), vault addresses.
const fontsCss = readFileSync(new URL("../../../input/css/fonts.css", import.meta.url), "utf8");
const fonts = allFontCss(fontsCss, p => `app://vault/input/${p}`);
assert.ok(fonts.includes("font-family: 'Caveat'"));
assert.ok(!fonts.includes("url(/fonts/"));
assert.equal(allFontCss("", p => p), "");
console.log("liveblocks: ok");
