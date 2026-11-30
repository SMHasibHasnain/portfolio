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
# So "Display Name": cuts of the italic display fonts with just the letters of shortName in
# profile.yml (and of bn.shortName, from the Bangla font in the display list), every axis kept.
# Each cut's unicode-range is its own letters, so a page only fetches the one its name needs, and
# any other letter falls back to the full font. Run this script again after changing either name
# or the display fonts.
def slug(family):
    return family.lower().replace(" ", "-")

def families(stack):
    return re.findall(r'"([^"]+)"', stack)

def ranges(text):
    return ", ".join("U+%04X" % c for c in sorted({ord(ch) for ch in text if not ch.isspace()}))

def cut(src, text, dest):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    subset.save_font(font, os.path.join(out_dir, dest), opts)

profile = yaml.safe_load(read("data", "profile.yml"))
names = {"latin": profile["shortName"], "bengali": (profile.get("bn") or {}).get("shortName", "")}
files = sorted(os.listdir(out_dir))
for subset_name, name in names.items():
    if not name:
        continue
    for family in families(theme_fonts["display"]):
        src = next((n for n in files if n.startswith(f"{slug(family)}-italic-") and n.endswith(f"-{subset_name}.woff2")), None)
        if src:
            break
    if not src:
        continue
    dest = f"display-name-italic-{subset_name}.woff2"
    cut(os.path.join(out_dir, src), name, dest)
    weight = re.search(r"-italic-([\d-]+)-", src).group(1).replace("-", " ")
    faces.append("@font-face {\n  font-family: 'Display Name';\n  font-style: italic;\n  font-weight: %s;\n  font-display: swap;\n"
                 "  src: url(/fonts/%s/%s) format(\"woff2\");\n  unicode-range: %s;\n}" % (weight, VERSION, dest, ranges(name)))

# Bangla pages show the full English name under the photo, in the hand font: "Hand Name", a cut
# of it with just the letters of name in profile.yml, so a Bangla page doesn't fetch the whole
# hand font for one caption.
hand_family = families(theme_fonts["hand"])[0]
hand_src = next((n for n in files if n.startswith(f"{slug(hand_family)}-normal-") and n.endswith("-latin.woff2")), None)
if hand_src:
    cut(os.path.join(out_dir, hand_src), profile["name"], "hand-name-latin.woff2")
    weight = re.search(r"-normal-([\d-]+)-", hand_src).group(1).replace("-", " ")
    faces.append("@font-face {\n  font-family: 'Hand Name';\n  font-style: normal;\n  font-weight: %s;\n  font-display: swap;\n"
                 "  src: url(/fonts/%s/hand-name-latin.woff2) format(\"woff2\");\n  unicode-range: %s;\n}" % (weight, VERSION, ranges(profile["name"])))

# Bangla pages. Text there is Bangla, but its spaces are U+0020, which sits in the latin subset of
# whichever font comes first in a role's list (Fraunces, IBM Plex Sans, Caveat). So a Bangla
# heading would download a whole latin font for its spaces alone. Each font with a bengali subset
# gets a twin, "<family> BN", whose range also takes the space; on Bangla pages each role puts the
# twin first. Latin words on a Bangla page still use the latin fonts.
bengali_faces = [f for f in faces if "-bengali.woff2" in f and not re.search(r"Hind Siliguri UI|Display Name", f)]
twins = set()
for face in bengali_faces:
    family = re.search(r"font-family: '([^']+)'", face).group(1)
    twins.add(family)
    faces.append(face.replace(f"font-family: '{family}'", f"font-family: '{family} BN'")
                     .replace("unicode-range: ", "unicode-range: U+0020, "))
# Bangla text also uses ASCII punctuation (? , . : ! quotes), which isn't in the bengali subset
# either; the twin takes those from the same font's latin file, so a "?" in a Bangla line doesn't
# fetch the whole latin hand or display font. Letters and digits stay with the latin fonts.
PUNCT = [c for c in range(0x21, 0x7F) if not chr(c).isalnum()] + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]
from fontTools.ttLib import TTFont
for face in [f for f in faces if "-latin.woff2" in f and re.search(r"font-family: '([^']+)'", f).group(1) in twins]:
    family = re.search(r"font-family: '([^']+)'", face).group(1)
    path = os.path.join(out_dir, re.search(r"/fonts/[^/]+/([^)]+)\)", face).group(1))
    cmap = TTFont(path).getBestCmap()
    have = ", ".join("U+%04X" % c for c in PUNCT if c in cmap)
    if have:
        faces.append(re.sub(r"unicode-range: [^;]+;", f"unicode-range: {have};",
                            face.replace(f"font-family: '{family}'", f"font-family: '{family} BN'")))
bn_roles = []
for role, key in (("display", "display"), ("serif", "serif"), ("sans", "sans"), ("hand", "hand")):
    stack = theme_fonts[key]
    twin = next((f for f in families(stack) if f in twins), None)
    if twin:
        bn_roles.append(f'  --{role}: "{twin} BN", {stack};')
if bn_roles:
    faces.append('/* Bangla pages: each role starts with the Bangla twin (see tools/fetch-fonts.py). */\n'
                 'html[lang="bn"] {\n' + "\n".join(bn_roles) + "\n}")

header = ("/* Generated by tools/fetch-fonts.py from Google Fonts. Do not edit by hand.\n"
          "   Fonts are served from this site; see the script for which families and subsets. */\n")
with open(css_path, "w") as f:
    f.write(header + "\n".join(faces) + "\n")
print(f"{len(faces)} faces, {total // 1024} KB in input/fonts/{VERSION}, written input/css/fonts.css", file=sys.stderr)
