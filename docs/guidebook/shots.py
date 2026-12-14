#!/usr/bin/env python3
"""
Pictures for the guidebook: what each photo layout, frame, divider and trip "moment" looks like.

    python3 docs/guidebook/shots.py pages   writes two draft gallery pages into input/life/
    (build with drafts, or let a running `dotnet run -- preview --setting ShowDrafts=true` do it)
    python3 docs/guidebook/shots.py shoot   screenshots every item into docs/guidebook/shots/
    python3 docs/guidebook/shots.py clean   removes the gallery pages again

The code shown next to each picture in the guidebook comes from SPECS below, so the picture
and its code never drift apart. Needs google-chrome and Pillow.
"""
import json, os, shutil, subprocess, sys, tempfile, threading, http.server, functools

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
out = os.path.join(root, "output")
shots_dir = os.path.join(here, "shots")
GALLERY = "guidebook-gallery"
MOMENTS = "guidebook-moments"
FOLDER = "thanchi-november-2026"   # photos/<folder>: the pictures the gallery uses

# ---------------------------------------------------------------- the items
# Photo layouts: (id, title, code). Several photos: one per line, "file | alt".
LAYOUTS = [
    ("photo", "photo: একটা ছবি", '<?! photo boulder-in-the-gorge.jpg alt="A boulder in a green gorge" caption="দুপুর ১২টা, পাথরের দেয়ালের মাঝে" /?>'),
    ("size-s", "size=\"s\": ছোট", '<?! photo bamboo-raft-in-the-gorge.jpg size="s" alt="A bamboo raft on green water" caption="ছোট" /?>'),
    ("size-l", "size=\"l\": বড়", '<?! photo hilltop-sunset.png size="l" alt="Sunset over misty hills" caption="বড়, যে ছবিটা বড় হতেই হবে" /?>'),
    ("side", "side=\"right\": লেখার পাশে", '<?! photo valley-and-waterfall.jpg side="right" alt="A valley with a small waterfall" caption="পাশে, ডানে" /?>\n\nপাশে বসানো ছবির চারপাশে লেখা ঘুরে আসে। ছোট একটা ছবি, তার পাশে দুই-তিন অনুচ্ছেদ লেখা: এভাবেই সবচেয়ে ভালো দেখায়। ফোনে ছবিটা নিজের লাইনে চলে যায়, পাশে বসে না। লেখা যত লম্বা হবে, ছবির পাশের জায়গা তত ভরবে, তাই এক লাইনের লেখার পাশে এটা দেবেন না।'),
    ("wide", "wide: পুরো চওড়া", '<?! wide hilltop-sunset.png alt="Sunset over misty hills" caption="ফেরার আগে, পাহাড়ের মাথায়" /?>'),
    ("pair", "pair: দুটো পাশাপাশি", '<?! pair caption="একই দিনে, দুই জায়গায়" ?>\nboulder-in-the-gorge.jpg | A boulder in a green gorge\ngreen-pool-under-the-cliff.jpg | A green pool under a layered cliff\n<?!/ pair ?>'),
    ("grid", "grid: সমান গ্রিড", '<?! grid caption="থানচির দুই দিন" ?>\nboulder-in-the-gorge.jpg | A boulder in a green gorge\nbamboo-raft-in-the-gorge.jpg | A bamboo raft on green water\nvalley-and-waterfall.jpg | A valley with a small waterfall\ngreen-pool-under-the-cliff.jpg | A green pool under a layered cliff\nmorning-at-the-falls.jpg | A waterfall under a blue sky\nsmiling-at-the-hills.png | Smiling in front of green hills\n<?!/ grid ?>'),
    ("scatter", "scatter: টেবিলে ছড়ানো প্রিন্ট", '<?! scatter caption="ব্যাগে করে যা ফিরল" ?>\nboulder-in-the-gorge.jpg | A boulder in a green gorge | প্রথম দিন\nbamboo-raft-in-the-gorge.jpg | A bamboo raft on green water | ভেলায়\nmorning-at-the-falls.jpg | A waterfall under a blue sky | শেষ সকাল\n<?!/ scatter ?>'),
    ("mosaic", "mosaic: ম্যাগাজিনের পাতা", '<?! mosaic caption="দুই দিন, এক পাতায়" ?>\nhilltop-sunset.png | Sunset over misty hills\nboulder-in-the-gorge.jpg | A boulder in a green gorge\nbamboo-raft-in-the-gorge.jpg | A bamboo raft on green water\ngreen-pool-under-the-cliff.jpg | A green pool under a layered cliff\nmorning-at-the-falls.jpg | A waterfall under a blue sky\n<?!/ mosaic ?>'),
    ("stack", "stack: প্রিন্টের স্তূপ", '<?! stack caption="দ্বিতীয় দিনের সব" ?>\nvalley-and-waterfall.jpg | A valley with a small waterfall\ngreen-pool-under-the-cliff.jpg | A green pool under a layered cliff\nmorning-at-the-falls.jpg | A waterfall under a blue sky\n<?!/ stack ?>'),
    ("booth", "booth: ফটো বুথের স্ট্রিপ", '<?! booth place="Thanchi" date="Nov 2026" caption="প্রতিদিন সকালে" ?>\nboulder-in-the-gorge.jpg | A boulder in a green gorge\nbamboo-raft-in-the-gorge.jpg | A bamboo raft on green water\nvalley-and-waterfall.jpg | A valley with a small waterfall\nsmiling-at-the-hills.png | Smiling in front of green hills\n<?!/ booth ?>'),
    ("collage", "collage: স্ক্র্যাপবুকের পাতা", '<?! collage caption="স্ক্র্যাপবুকের পাতা" ?>\nhilltop-sunset.png | Sunset over misty hills\nbamboo-raft-in-the-gorge.jpg | A bamboo raft on green water\nmorning-at-the-falls.jpg | A waterfall under a blue sky\nsmiling-at-the-hills.png | Smiling in front of green hills\n<?!/ collage ?>'),
    ("story", "story: ধাপে ধাপে গল্প", '<?! story ?>\n@ boulder-in-the-gorge.jpg | A boulder in a green gorge\nদুই পাশে পাহাড় এত উঁচু যে আকাশটা মাথার ওপর একটা ফালির মতো।\n@ bamboo-raft-in-the-gorge.jpg | A bamboo raft on green water\nভেলাটা থামতেই চোখ বন্ধ করলাম।\n<?!/ story ?>'),
]

# Frames: (frame, mood, what it looks like, what to give it, code)
FRAMES = [
    ("boarding-pass", "travel", "বোর্ডিং পাস: রুট, সিট, বারকোড", "place = রুট, date", '<?! photo hilltop-sunset.png frame="boarding-pass" alt="Sunset over misty hills" caption="রাতের বাসে, জানালার পাশে" place="Dhaka → Thanchi" date="14 Nov 2026" /?>'),
    ("postcard", "arrival", "পোস্টকার্ড: স্ট্যাম্প, পোস্টমার্ক", "place, date, caption = চিঠির লেখা", '<?! photo hilltop-sunset.png frame="postcard" alt="Sunset over misty hills" caption="পৌঁছে গেছি। এখান থেকে নেটওয়ার্ক নেই, তিন দিন পরে কথা হবে।" place="Thanchi" date="14 Nov 2026" /?>'),
    ("window", "relax", "প্লেনের জানালা দিয়ে দেখা", "caption", '<?! photo hilltop-sunset.png frame="window" alt="Sunset over misty hills" caption="তিন দিন কিছুই করার নেই" /?>'),
    ("dossier", "mission", "কেস ফাইল, পেপারক্লিপ, লাল সিল", "label = সিলের লেখা, place, date", '<?! photo boulder-in-the-gorge.jpg frame="dossier" alt="A boulder in a green gorge" caption="লক্ষ্য: অমিয়াখুম। অবস্থা: পৌঁছানো গেছে।" place="Thanchi" date="14.11.26" label="Done" /?>'),
    ("evidence", "", "কর্ক বোর্ডে পিন করা, লাল সুতা", "label = কার্ডের শিরোনাম, place", '<?! photo bamboo-raft-in-the-gorge.jpg frame="evidence" alt="A bamboo raft on green water" caption="শেষবার দেখা গেছে ভেলার ওপর, চোখ বন্ধ" place="Satvaikhum" label="Exhibit A" /?>'),
    ("classified", "", "টপ সিক্রেট ফাইল, কালো দাগ", "place, date", '<?! photo green-pool-under-the-cliff.jpg frame="classified" alt="A green pool under a layered cliff" caption="জেলার সবচেয়ে ঠান্ডা ছায়া। ট্যুর গ্রুপকে বলবেন না।" place="Thanchi" date="14.11.26" /?>'),
    ("surveillance", "", "সিসি ক্যামেরার ছবি: REC, সময়", "date = সময়, place", '<?! photo valley-and-waterfall.jpg frame="surveillance" alt="A valley with a small waterfall" caption="সন্দেহভাজন তৃতীয়বার একই ঝরনা দেখছে।" place="Amiakhum" date="2026-11-14 14:02" /?>'),
    ("caution", "trouble", "হলুদ-কালো সতর্কতার টেপ", "label = টেপের শব্দ", '<?! photo morning-at-the-falls.jpg frame="caution" alt="A waterfall under a blue sky" caption="পাথর পিচ্ছিল, সাবধানে" /?>'),
    ("cracked", "", "ভাঙা কাচ", "caption", '<?! photo bamboo-raft-in-the-gorge.jpg frame="cracked" alt="A bamboo raft on green water" caption="ফোনটা ভেলায় পড়ে গিয়েছিল। বেঁচে গেছে, মোটামুটি।" /?>'),
    ("glitch", "", "ভাঙা সিগন্যাল, রং সরে যাওয়া", "label = এররের লেখা", '<?! photo valley-and-waterfall.jpg frame="glitch" alt="A valley with a small waterfall" caption="তিন দিন নেটওয়ার্ক নেই" /?>'),
    ("stained", "struggle", "কোঁচকানো কাগজ, কফির দাগ", "caption", '<?! photo green-pool-under-the-cliff.jpg frame="stained" alt="A green pool under a layered cliff" caption="হাঁটু ব্যথা, আরও দুই ঘণ্টা বাকি" /?>'),
    ("gilded", "success", "সোনালি জাদুঘরের ফ্রেম", "caption = প্লাকের লেখা, place, date", '<?! photo morning-at-the-falls.jpg frame="gilded" alt="A waterfall under a blue sky" caption="অমিয়াখুম, হেঁটে পৌঁছানো" place="Thanchi" date="2026" /?>'),
    ("newspaper", "milestone", "পত্রিকার কাটিং, সাদা-কালো ছবি", "label = পত্রিকার নাম, place, date", '<?! photo smiling-at-the-hills.png frame="newspaper" alt="Smiling in front of green hills" caption="স্থানীয় ডেভেলপার অবশেষে ছুটিতে" place="Bandarban" date="15 Nov 2026" /?>'),
    ("magazine", "", "ম্যাগাজিনের কভার", "label = নাম, place = সংখ্যা, date", '<?! photo smiling-at-the-hills.png frame="magazine" alt="Smiling in front of green hills" caption="যে ট্যুরটা অবশেষে হলো" place="The Thanchi issue" date="Nov 2026" /?>'),
    ("gazette", "", "পুরোনো হলদে পত্রিকা", "label = পত্রিকার নাম, place, date", '<?! photo hilltop-sunset.png frame="gazette" alt="Sunset over misty hills, in sepia" caption="পাহাড়ে সূর্য ডুবল, লেখক জেগে ছিলেন" place="Bandarban" date="15 Nov 2026" /?>'),
    ("receipt", "everyday", "দোকানের রসিদ", "place = দোকান, label = মোট, date", '<?! photo boulder-in-the-gorge.jpg frame="receipt" alt="A boulder in a green gorge" caption="২ × চা, ১ × কলা, ১ × লম্বা আড্ডা" place="Thanchi Bazar" date="14/11/26 07:42" label="৳80" /?>'),
    ("ambient", "peaceful", "ছবির নিজের রং চারপাশে আভা ছড়ায়", "caption", '<?! photo hilltop-sunset.png frame="ambient" alt="Sunset over misty hills" caption="এখানে বসে থাকাই একমাত্র পরিকল্পনা" /?>'),
    ("matted", "calm", "চওড়া গ্যালারি ম্যাট", "caption, place", '<?! photo green-pool-under-the-cliff.jpg frame="matted" alt="A green pool under a layered cliff" caption="স্থির পানি" place="Thanchi" /?>'),
    ("washi", "cozy", "দুটো নকশাদার ওয়াশি টেপ", "caption", '<?! photo smiling-at-the-hills.png frame="washi" alt="Smiling in front of green hills" caption="ফেরার আগের হাসি" /?>'),
    ("deckle", "nostalgia", "খাঁজকাটা কিনারার পুরোনো প্রিন্ট", "caption", '<?! photo hilltop-sunset.png frame="deckle" alt="Sunset over misty hills" caption="বাবার অ্যালবামের ছবিগুলোর মতো" /?>'),
    ("corners", "family", "অ্যালবামের কোনা", "caption", '<?! photo morning-at-the-falls.jpg frame="corners" alt="A waterfall under a blue sky" caption="যাওয়া-আসা দুবারই এখানে থেমেছিলাম" /?>'),
    ("torn", "rough", "ছেঁড়া কাগজের টুকরা", "caption", '<?! photo valley-and-waterfall.jpg frame="torn" alt="A valley with a small waterfall" caption="সবচেয়ে কঠিন রাস্তা" /?>'),
]

# Dividers: (look, what it looks like, code)
DIVIDERS = [
    ("stars", "✻ ✻ ✻, সাইটের পুরোনো লাইন (ডিফল্ট)", "<?! divider /?>"),
    ("wave", "হাতে আঁকা ঢেউ", "<?! divider wave /?>"),
    ("pen", "কলমের এক টান, মাঝে মোটা", "<?! divider pen /?>"),
    ("stitch", "সেলাইয়ের দাগ", "<?! divider stitch /?>"),
    ("scissors", "কাঁচি আর কাটার দাগ", "<?! divider scissors /?>"),
    ("holes", "টিকিটের ফুটো", "<?! divider holes /?>"),
    ("torn", "ছেঁড়া কাগজের খাঁজ", "<?! divider torn /?>"),
    ("ledger", "হিসাবের খাতার ডাবল লাইন", "<?! divider ledger /?>"),
    ("fleuron", "❦ ফুলের নকশা, দুই পাশে লাইন", "<?! divider fleuron /?>"),
    ("trail", "বিন্দু বিন্দু পথ, শেষে পিন", "<?! divider trail /?>"),
    ("label", "মাঝে হাতে লেখা কথা", '<?! divider label "পরের দিন" /?>'),
    ("fade", "দুই মাথায় মিলিয়ে যাওয়া চিকন লাইন", "<?! divider fade /?>"),
]

# Trip moments: (look, code)
MOMENT_LOOKS = [
    ("polaroid", '<?! moment "পাথরের দেয়ালের মাঝে" date="১৪ নভেম্বর ২০২৬" time="দুপুর ১২:০১" place="থানচি, বান্দরবান" photo="boulder-in-the-gorge.jpg" alt="A boulder in a green gorge" look="polaroid" /?>\n\nদুই পাশে পাহাড় এত উঁচু যে আকাশটা মাথার ওপর একটা ফালির মতো।'),
    ("split", '<?! moment "বাঁশের ভেলায় কয়েক মিনিট" date="১৪ নভেম্বর ২০২৬" time="দুপুর ১২:৪৫" place="সাতভাইখুম, থানচি" photo="bamboo-raft-in-the-gorge.jpg" alt="A bamboo raft on green water" look="split" /?>\n\nভেলাটা থামতেই চোখ বন্ধ করলাম। ওপরে গাছের ফাঁক দিয়ে রোদ, নিচে সবুজ পানি।'),
    ("full", '<?! moment "ফেরার আগে" date="১৫ নভেম্বর ২০২৬" time="বিকেল ৫:২০" place="বান্দরবান" photo="hilltop-sunset.png" alt="Sunset over misty hills" look="full" /?>\n\nশরীর ক্লান্ত, কিন্তু মুখের হাসিটা থামছিল না।'),
    ("taped", '<?! moment "শেষ সকালের ঝরনা" date="১৫ নভেম্বর ২০২৬" time="সকাল ১১:১৩" place="থানচি, বান্দরবান" photo="morning-at-the-falls.jpg" alt="A waterfall under a blue sky" look="taped" /?>\n\nফেরার দিন। আরেকবার ঝরনাটার পাশে দাঁড়ালাম।'),
]

# ---------------------------------------------------------------- the pages
def write_pages():
    head = lambda title, extra="": f"""---
Title: "{title}"
Description: "গাইডবুকের ছবি তোলার জন্য একটা অস্থায়ী পাতা।"
Published: 2026-12-14
Topic: travel
Photos: {FOLDER}
Draft: true
{extra}---

"""
    body = ""
    for id_, _, code in LAYOUTS:
        body += f"SHOT:layout-{id_}\n\n{code}\n\n"
    for frame, *_, code in FRAMES:
        body += f"SHOT:frame-{frame}\n\n{code}\n\n"
    for look, _, code in DIVIDERS:
        body += f"SHOT:divider-{look}\n\n{code}\n\n"
    open(os.path.join(root, "input", "bn", "life", GALLERY + ".md"), "w", encoding="utf-8").write(head("গাইডবুক গ্যালারি") + body)
    moments = "\n\n".join(code for _, code in MOMENT_LOOKS) + "\n"
    open(os.path.join(root, "input", "bn", "life", MOMENTS + ".md"), "w", encoding="utf-8").write(
        head("থানচির পথে, চারটা মুহূর্তে", 'Place: "থানচি, বান্দরবান"\nWhen: "১৪–১৫ নভেম্বর ২০২৬"\n') +
        "ছোট একটা ভূমিকা: কোথায় গিয়েছিলাম, কেন।\n\n" + moments)
    print("wrote the gallery pages; build with drafts, then run: shots.py shoot")

def clean():
    for name in (GALLERY, MOMENTS):
        p = os.path.join(root, "input", "bn", "life", name + ".md")
        if os.path.exists(p):
            os.remove(p)
    print("removed the gallery pages")

# ---------------------------------------------------------------- the shots
# Each shot: (file name, page, how to find it, window width, extra script run first)
#   find: "marker:<id>" the element after the "SHOT:<id>" paragraph (with "+1", the one after too)
#         "css:<selector>|<n>|<text>" the n-th element matching, optionally containing text
def shot_list():
    g, m = f"/bn/life/{GALLERY}.html", f"/bn/life/{MOMENTS}.html"
    items = []
    for id_, *_ in LAYOUTS:
        if id_ == "story":
            continue   # a sticky, scrolling layout: one still picture says nothing, so the guidebook shows its code only
        items.append((f"layout-{id_}", g, f"marker:layout-{id_}" + ("+1" if id_ == "side" else ""), 1280, ""))
    for frame, *_ in FRAMES:
        items.append((f"frame-{frame}", g, f"marker:frame-{frame}", 1280, ""))
    for look, *_ in DIVIDERS:
        items.append((f"divider-{look}", g, f"marker:divider-{look}", 1280, ""))
    for i, (look, _) in enumerate(MOMENT_LOOKS):
        items.append((f"moment-{look}", m, f"css:.leg|{i}|", 1280, ""))
    items += [
        ("post-head", m, "css:.post-head|0|", 1280, ""),
        ("entries-side", m, "css:.entries-side|0|", 1280, ""),
        ("entries-nav", m, "css:.post-head|0|", 400, ""),
        ("list-pile", "/bn/life/", "css:.entry--photo|0|সন্ধানে", 1280, ""),
        ("pinned-closed", "/life/", "css:.film|0|", 1280, ""),
        ("pinned-open", "/life/", "css:.film|0|", 1280, "document.querySelector('.film-toggle').click();"),
    ]
    return items

ISOLATE = r"""
<script>
(function () {
  var spec = %s;
  function go() {
    document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
    %s
    var targets = [];
    if (spec.find.indexOf('marker:') === 0) {
      var id = spec.find.slice(7), two = /\+1$/.test(id); id = id.replace(/\+1$/, '');
      var p = Array.prototype.find.call(document.querySelectorAll('p'), function (x) { return x.textContent.trim() === 'SHOT:' + id; });
      targets.push(p.nextElementSibling); if (two) targets.push(p.nextElementSibling.nextElementSibling);
    } else {
      var parts = spec.find.slice(4).split('|');
      var all = Array.prototype.filter.call(document.querySelectorAll(parts[0]), function (x) { return !parts[2] || x.textContent.indexOf(parts[2]) >= 0; });
      targets.push(all[+parts[1]]);
    }
    document.querySelectorAll('p').forEach(function (x) { if (/^SHOT:/.test(x.textContent.trim())) x.style.display = 'none'; });
    var keep = new Set();
    targets.forEach(function (t) { for (var e = t; e; e = e.parentElement) keep.add(e); });
    targets.forEach(function (t) {
      for (var e = t; e && e.parentElement && e !== document.body; e = e.parentElement) {
        Array.prototype.forEach.call(e.parentElement.children, function (s) {
          if (keep.has(s) || s.tagName === 'SCRIPT' || s.tagName === 'svg') return;
          // The margin column holds the sheet's grid in shape: hide it without taking it out.
          if (s.matches('.sheet-margin') || /grid/.test(getComputedStyle(e.parentElement).display)) s.style.visibility = 'hidden'; else s.style.display = 'none';
        });
      }
    });
  }
  document.addEventListener('DOMContentLoaded', go);
})();
</script>
<style>html, body { background: #faf6ee !important; background-image: none !important; } body::before, body::after { display: none !important; }</style>
"""

def serve(directory, port):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=directory)
    handler.log_message = lambda *a: None
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def trim(path, dest, scale):
    from PIL import Image, ImageChops
    im = Image.open(path).convert("RGB")
    bg = Image.new("RGB", im.size, im.getpixel((2, 2)))
    diff = ImageChops.difference(im, bg).convert("L").point(lambda v: 255 if v > 10 else 0)
    box = diff.getbbox()
    if not box:
        raise SystemExit(f"nothing drawn for {dest}")
    pad = int(14 * scale)
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
    im = im.crop(box)
    if im.width > 1500:
        im = im.resize((1500, round(im.height * 1500 / im.width)), Image.LANCZOS)
    im.save(dest, "JPEG", quality=84, optimize=True)

def shoot():
    os.makedirs(shots_dir, exist_ok=True)
    tmp = tempfile.mkdtemp()
    httpd = serve(out, 5091)
    try:
        for name, page, find, width, pre in shot_list():
            src = os.path.join(out, page.lstrip("/"), "index.html") if page.endswith("/") else os.path.join(out, page.lstrip("/"))
            html = open(src, encoding="utf-8").read()
            spec = json.dumps({"find": find, "keepHead": False})
            html = html.replace("</head>", ISOLATE % (spec, pre) + "</head>", 1)
            page_file = f"__shot_{name}.html"
            open(os.path.join(out, page_file), "w", encoding="utf-8").write(html)
            raw = os.path.join(tmp, name + ".png")
            scale = 2 if width < 800 else 1.5
            subprocess.run(["google-chrome", "--headless", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/profile",
                            f"--force-device-scale-factor={scale}", "--blink-settings=preferredColorScheme=1",
                            "--virtual-time-budget=5000", f"--window-size={width},2600", f"--screenshot={raw}",
                            f"http://127.0.0.1:5091/{page_file}"], check=True, capture_output=True)
            os.remove(os.path.join(out, page_file))
            trim(raw, os.path.join(shots_dir, name + ".jpg"), scale)
            print("shot", name)
        # The share card is already a picture.
        from PIL import Image
        og = Image.open(os.path.join(out, "og", "bn", "life", "thanchi-november-2026.png")).convert("RGB")
        og.save(os.path.join(shots_dir, "og-card.jpg"), "JPEG", quality=86)
        print("shot og-card")
    finally:
        httpd.shutdown()
        shutil.rmtree(tmp, ignore_errors=True)

if __name__ == "__main__":
    {"pages": write_pages, "shoot": shoot, "clean": clean}[sys.argv[1]]()
