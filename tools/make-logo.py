#!/usr/bin/env python3
"""
Draws the wordmark in the header (profile.yml's "wordmark", or its shortName in lower case) as an SVG path, from the same Fraunces italic the
CSS asked for (600, SOFT 100, WONK 1, optical size 23). The header then needs no italic font
file, which saves ~150 KB on every page that has no other italic heading.

    python3 tools/make-logo.py        (after tools/fetch-fonts.py)

Writes input/assets/wordmark.svg; the header shows it as a CSS mask, so it takes the text colour.
Also updates the wordmark's width-to-height ratio in input/css/_site.css, so the header fits the new word.
"""
import os, re, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

SIZE, TRACKING = 23, -0.01
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def profile_value(key):
    """A top-level "key: value" from data/profile.yml (no YAML library needed for two keys)."""
    with open(os.path.join(root, "data", "profile.yml"), encoding="utf-8") as f:
        m = re.search(rf"^{key}:[ \t]*(.*?)[ \t]*$", f.read(), re.M)
    return m.group(1).strip("\"'") if m else ""


TEXT = profile_value("wordmark") or profile_value("shortName").lower()
if not TEXT:
    sys.exit("data/profile.yml has neither wordmark nor shortName")
font = TTFont(os.path.join(root, "input", "fonts", "v1", "fraunces-italic-300-900-latin.woff2"))
font = instancer.instantiateVariableFont(font, {"wght": 600, "SOFT": 100, "WONK": 1, "opsz": SIZE})
upm = font["head"].unitsPerEm
glyphs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]

from fontTools.pens.boundsPen import BoundsPen

pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
bounds = BoundsPen(glyphs)
x = 0
for ch in TEXT:
    name = cmap[ord(ch)]
    flip = (1, 0, 0, -1, x, 0)  # flip y: SVG grows downwards
    glyphs[name].draw(TransformPen(pen, flip))
    glyphs[name].draw(TransformPen(bounds, flip))
    x += hmtx[name][0] + TRACKING * upm

x0, y0, x1, y1 = (round(v) for v in bounds.bounds)
pad = round(upm * 0.02)
vb = (x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}">'
       f'<path d="{pen.getCommands()}"/></svg>\n')
out = os.path.join(root, "input", "assets", "wordmark.svg")
with open(out, "w") as f:
    f.write(svg)
ratio = vb[2] / vb[3]
print(f"wrote {os.path.relpath(out, root)}: {len(svg)} bytes, aspect ratio {ratio:.4f}, "
      f"ink height {vb[3] / upm * SIZE:.2f}px at {SIZE}px", file=sys.stderr)

# The header sizes the mask from this ratio; keep it in step with the new word.
css_path = os.path.join(root, "input", "css", "_site.css")
with open(css_path, encoding="utf-8") as f:
    css = f.read()
css, n = re.subn(r"(\.brand-name \{[^}]*?width: calc\(var\(--wm\) \* )[\d.]+(\))", rf"\g<1>{ratio:.4f}\2", css)
if n != 1:
    sys.exit("could not find the .brand-name width in input/css/_site.css")
with open(css_path, "w", encoding="utf-8") as f:
    f.write(css)
