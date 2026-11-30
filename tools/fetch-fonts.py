#!/usr/bin/env python3
"""
Downloads the site's fonts from Google Fonts once, so pages load them from this site:
no request to another domain, and the main faces can be preloaded.

    python3 tools/fetch-fonts.py          (needs PyYAML and fontTools: pip install pyyaml fonttools brotli)

Writes input/fonts/<version>/*.woff2 and input/css/fonts.css. Only the latin, latin-ext and
bengali subsets are kept; each @font-face keeps its unicode-range, so a browser still fetches
only the files a page's text needs. To change fonts, edit fonts.download in data/theme.yml
(and bump fonts.version), then run this again.
"""
import os, re, shutil, sys, urllib.request

import yaml  # PyYAML

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The families and the version folder are fonts.download and fonts.version in data/theme.yml.
with open(os.path.join(root, "data", "theme.yml"), encoding="utf-8") as f:
    theme_fonts = yaml.safe_load(f)["fonts"]
VERSION = theme_fonts["version"]
FAMILIES = theme_fonts["download"]
KEEP = {"latin", "latin-ext", "bengali"}
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"

out_dir = os.path.join(root, "input", "fonts", VERSION)
css_path = os.path.join(root, "input", "css", "fonts.css")

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
        return r.read()

url = "https://fonts.googleapis.com/css2?" + "&".join("family=" + f for f in FAMILIES) + "&display=swap"
css = get(url).decode()
if os.path.isdir(out_dir):
    shutil.rmtree(out_dir)
os.makedirs(out_dir)

faces, total = [], 0
for subset, body in re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, re.S):
    if subset not in KEEP:
        continue
    family = re.search(r"font-family: '([^']+)'", body).group(1)
    style = re.search(r"font-style: (\w+)", body).group(1)
    weight = re.search(r"font-weight: ([\d ]+)", body).group(1).replace(" ", "-")
    src = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
    name = f"{family.lower().replace(' ', '-')}-{style}-{weight}-{subset}.woff2"
    data = get(src)
    total += len(data)
    with open(os.path.join(out_dir, name), "wb") as f:
        f.write(data)
    faces.append(body.replace(src, f"/fonts/{VERSION}/{name}").replace("format('woff2')", 'format("woff2")'))

# English pages show a few Bangla words outside the text (the language switch, the name under the
# photo, "বাংলায় পড়ুন"). For those, a tiny cut of Hind Siliguri with just their letters, so an
# English page doesn't download the whole Bangla font for three words. Shaping tables are kept,
# so conjuncts still join. The letters come from the English interface text (data/strings/en.yml),
# the Bangla language name and digits, and the Bangla name in profile.yml; run this script again
# after adding Bangla words there.
def read(*parts):
    return open(os.path.join(root, *parts), encoding="utf-8").read()
def value(text, key):
    return re.search(rf"^{re.escape(key)}:\s*(.+)$", text, re.M).group(1)
bn_strings = read("data", "strings", "bn.yml")
sources = [read("data", "strings", "en.yml"), value(bn_strings, "lang.name"), value(bn_strings, "digits"),
           value(read("data", "profile.yml"), "nameBn")]
UI_TEXT = " ".join(re.findall(r"[\u0980-\u09FF\u200C\u200D]+", " ".join(sources)))
from fontTools import subset
for weight in ("400", "600"):
    full = os.path.join(out_dir, f"hind-siliguri-normal-{weight}-bengali.woff2")
    mini = os.path.join(out_dir, f"hind-siliguri-ui-{weight}.woff2")
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    font = subset.load_font(full, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=UI_TEXT)
    sub.subset(font)
    subset.save_font(font, mini, opts)
    faces.append("@font-face {\n  font-family: 'Hind Siliguri UI';\n  font-style: normal;\n  font-weight: %s;\n  font-display: swap;\n"
                 "  src: url(/fonts/%s/hind-siliguri-ui-%s.woff2) format(\"woff2\");\n  unicode-range: U+0020, U+0980-09FF, U+200C-200D;\n}" % (weight, VERSION, weight))

# The name in the home page greeting ("Hey, I'm Hasib") is the only italic display text on the
# first screen, yet it would pull in the whole italic display font (150 KB) for five letters.
# So a cut of that font with just the letters of shortName in profile.yml, every axis kept, as
# "Display Name". Any letter missing from it falls back to the full font. Run this script again
# after changing shortName or the display font.
display_family = re.match(r'\s*"([^"]+)"', theme_fonts["display"]).group(1)
display_italic = os.path.join(out_dir, f"{display_family.lower().replace(' ', '-')}-italic-")
name_src = next((os.path.join(out_dir, n) for n in sorted(os.listdir(out_dir))
                 if os.path.join(out_dir, n).startswith(display_italic) and n.endswith("-latin.woff2")), None)
short_name = value(read("data", "profile.yml"), "shortName").strip().strip('"')
if name_src:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    font = subset.load_font(name_src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=short_name)
    sub.subset(font)
    subset.save_font(font, os.path.join(out_dir, "display-name-italic.woff2"), opts)
    weight = re.search(r"-italic-([\d-]+)-latin", name_src).group(1).replace("-", " ")
    faces.append("@font-face {\n  font-family: 'Display Name';\n  font-style: italic;\n  font-weight: %s;\n  font-display: swap;\n"
                 "  src: url(/fonts/%s/display-name-italic.woff2) format(\"woff2\");\n}" % (weight, VERSION))

header = ("/* Generated by tools/fetch-fonts.py from Google Fonts. Do not edit by hand.\n"
          "   Fonts are served from this site; see the script for which families and subsets. */\n")
with open(css_path, "w") as f:
    f.write(header + "\n".join(faces) + "\n")
print(f"{len(faces)} faces, {total // 1024} KB in input/fonts/{VERSION}, written input/css/fonts.css", file=sys.stderr)
