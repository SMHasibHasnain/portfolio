// Checks for src/editorfonts.ts (the site's @font-face rules, rewritten for the
// vault), run with: npm test
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { editorFontCss, EDITOR_FONT_FAMILIES } from "../src/editorfonts.ts";

const fontsCss = readFileSync(new URL("../../../input/css/fonts.css", import.meta.url), "utf8");
const css = editorFontCss(fontsCss, p => `app://vault/input/${p}`);

// Every editor family is there, and only those: no handwriting/name fonts, no
// IBM Plex Sans (the site's chrome font, not the editor's).
for (const family of EDITOR_FONT_FAMILIES) assert.ok(css.includes(`font-family: '${family}'`), family);
for (const other of ["Caveat", "Display Name", "Hand Name", "IBM Plex Sans", "Hind Siliguri BN", "Tiro Bangla BN", "Hind Siliguri UI"])
  assert.ok(!css.includes(`font-family: '${other}'`), other);

// Addresses point into the vault; none of the site's /fonts/… addresses survive,
// and the unicode-range subsets are kept, so only needed subsets load.
assert.ok(!css.includes("url(/fonts/"));
assert.ok(css.includes('url("app://vault/input/fonts/v1/newsreader-normal-400-600-latin.woff2")'));
assert.ok(css.includes('url("app://vault/input/fonts/v1/hind-siliguri-normal-400-bengali.woff2")'));
assert.ok(css.includes("unicode-range:"));
assert.equal((css.match(/@font-face/g) ?? []).length, 25); // Newsreader 4, Fraunces 4, Hind Siliguri 9, Tiro Bangla 6, JetBrains Mono 2

// A font file missing from the vault drops its rule, quietly; the rest stay.
const partial = editorFontCss(fontsCss, p => (p.includes("fraunces") ? null : `app://vault/input/${p}`));
assert.ok(!partial.includes("Fraunces"));
assert.ok(partial.includes("Newsreader"));

// No fonts.css at all: no rules, no error.
assert.equal(editorFontCss("", p => p), "");
console.log("editorfonts: ok");
