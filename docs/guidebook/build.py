#!/usr/bin/env python3
"""
Builds the Bangla guidebook (docs/guidebook/guidebook-bn.pdf) from content.py.

    python3 docs/guidebook/build.py      (needs: pip install weasyprint)

The pictures in shots/ come from shots.py (pages, a drafts build, shoot, clean); rerun it after
changing a frame, layout or divider.

The page uses the site's own fonts (og/fonts/), so Bangla conjuncts join properly.
"""
import os, re, sys
from weasyprint import HTML

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
sys.path.insert(0, here)
from content import BODY  # noqa: E402

# Whole font files (og/fonts, the ones the social cards use): the web fonts are split by
# unicode-range, which WeasyPrint doesn't follow, so Latin words came out in the Bangla cut.
og = os.path.join(root, "og", "fonts")
fonts = "".join(
    f'@font-face {{ font-family: "{family}"; font-weight: {weight}; src: url(file://{os.path.join(og, file)}); }}\n'
    for family, weight, file in [
        ("Hind Siliguri", 400, "HindSiliguri-Regular.ttf"),
        ("Hind Siliguri", 600, "HindSiliguri-SemiBold.ttf"),
        ("JetBrains Mono", 400, "JetBrainsMono.ttf"),
    ])
style = open(os.path.join(here, "style.css"), encoding="utf-8").read()

# Table of contents from the numbered chapter headings.
toc = []
for m in re.finditer(r'<h2 id="([^"]+)">(.*?)</h2>', BODY):
    toc.append(f'<li><a href="#{m.group(1)}">{m.group(2)}</a></li>')

page = f"""<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><title>সাইট চালানোর গাইডবুক</title>
<style>{fonts}\n{style}</style></head>
<body>
<section class="cover">
  <p class="cover-kicker">hasibhasnain.com</p>
  <h1>সাইট চালানোর গাইডবুক</h1>
  <p class="cover-sub">পোস্ট লেখা, ছবি বসানো, ফ্রেম, ভ্রমণের মুহূর্ত, ব্লক, প্রজেক্ট, আর পুরো সাইট নিজের মতো সাজানো: ধাপে ধাপে, উদাহরণসহ।</p>
  <p class="cover-meta">ডিসেম্বর ২০২৬ · Statiq + C# · শুধু নিজের জন্য</p>
</section>
<nav class="toc"><h2 class="toc-h">সূচিপত্র</h2><ol>{''.join(toc)}</ol></nav>
{BODY}
</body></html>"""

out_html = os.path.join(here, "guidebook.html")
open(out_html, "w", encoding="utf-8").write(page)
HTML(filename=out_html, base_url=here).write_pdf(os.path.join(here, "guidebook-bn.pdf"))
print("wrote", os.path.relpath(os.path.join(here, "guidebook-bn.pdf"), root))
