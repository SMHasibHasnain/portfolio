"""The guidebook's text. build.py wraps it in the cover, the table of contents and the styles."""
import html
from shots import LAYOUTS, FRAMES, DIVIDERS, MOMENT_LOOKS

def c(text, file=None):
    """A code block, escaped. A line starting with '#!' is shown dimmed as a comment."""
    lines = []
    for line in text.strip("\n").split("\n"):
        e = html.escape(line)
        lines.append(f'<span class="c">{e}</span>' if line.lstrip().startswith(("#!", "<!--")) else e)
    head = f'<span class="file">{html.escape(file)}</span>' if file else ""
    return f'{head}<pre><code>' + "\n".join(lines).replace("#!", "#") + '</code></pre>'

def i(text):
    """Inline code, escaped."""
    return f"<code>{html.escape(text)}</code>"

def step(n, body):
    return f'<div class="step"><span class="step-n">{n}</span><div class="step-b">{body}</div></div>'

def box(kind, title, body):
    return f'<div class="box {kind}"><span class="box-t">{title}</span>{body}</div>'

def shot(name, note=None):
    """A screenshot from shots/ (made by shots.py), with an optional line under it."""
    cap = f'<figcaption>{note}</figcaption>' if note else ""
    return f'<figure class="shot"><img src="shots/{name}.jpg" alt="">{cap}</figure>'

def demo(code, name, note=None):
    """Code, then what it draws."""
    return f'<div class="demo">{c(code)}{shot(name, note)}</div>'

def table(head, rows):
    th = "".join(f"<th>{h}</th>" for h in head)
    tr = "".join("<tr>" + "".join(f"<td>{cell}</td>" for cell in r) + "</tr>" for r in rows)
    return f"<table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>"


BODY = ""

# ---------------------------------------------------------------- 1
BODY += f"""
<h2 id="start">১. শুরুর আগে</h2>
<p class="lede">এই সাইটে কোনো অ্যাডমিন প্যানেল নেই। সব কিছু ফাইল: পোস্ট হলো Markdown ফাইল, সাইটের সেটিং হলো YAML ফাইল। ফাইল বদলান, বিল্ড চালান, সাইট বদলে যায়।</p>

<h3>যা লাগবে</h3>
<ul>
  <li><strong>.NET 10 SDK</strong>: সাইট বানানোর জন্য। এটুকুই আবশ্যিক।</li>
  <li><strong>Python 3</strong> (ঐচ্ছিক): শুধু লোগো আঁকা আর ফন্ট নামানোর দুটো টুলের জন্য।</li>
  <li><strong>ImageMagick</strong> (ঐচ্ছিক): ছবি ছোট করার জন্য।</li>
</ul>

<h3>তিনটা কমান্ড, সবসময় প্রজেক্টের মূল ফোল্ডার থেকে</h3>
{table(["কমান্ড", "কী করে", "কখন চালাবেন"], [
    [i("dotnet run"), "পুরো সাইট বানিয়ে <code>output/</code> ফোল্ডারে রাখে", "প্রকাশের আগে শেষবার দেখতে"],
    [i("dotnet run -- preview"), "সাইট বানিয়ে http://localhost:5080 এ চালায়; ফাইল সেভ করলেই নিজে আবার বানায়", "লেখার সময়, সবসময়"],
    [i("dotnet run -- preview --setting ShowDrafts=true"), "একই, তবে খসড়া পোস্টগুলোও দেখায়", "খসড়া পোস্ট লিখতে আর দেখতে"],
])}
{box("tip", "অভ্যাস করে নিন", "<p>লেখার সময় একটা টার্মিনালে <code>preview</code> চালিয়ে রাখুন, আর ব্রাউজারে পাতাটা খুলে রাখুন। ফাইল সেভ করলেই পাতা নিজে রিফ্রেশ হবে। <code>data/</code> ফোল্ডারের কোনো ফাইল বদলালে পুরো সাইট আবার বানাতে একটু বেশি সময় লাগে, সেটা স্বাভাবিক।</p>")}

<h3>কোথায় কী থাকে</h3>
{table(["ফোল্ডার / ফাইল", "এখানে কী"], [
    [i("input/tech/"), "ইংরেজি টেক লেখা"],
    [i("input/life/"), "ইংরেজি জীবনের লেখা (প্রবন্ধ, ভ্রমণ, ছবির গল্প)"],
    [i("input/bn/tech/") + ", " + i("input/bn/life/"), "বাংলা লেখা"],
    [i("input/work/"), "প্রজেক্ট: প্রতিটা ফাইল একটা কেস স্টাডি পাতা"],
    [i("photos/<পোস্টের-ফাইলের-নাম>/"), "পোস্টের ছবির আসল ফাইল"],
    [i("input/assets/"), "সিভি, প্রোফাইল ছবি, আইকন, প্রজেক্টের স্ক্রিনশট"],
    [i("input/resources/") + ", " + i("input/bn/resources/"), "বই, নোট বা যেকোনো ফাইল, ডাউনলোডের জন্য (অধ্যায় ৩.১০)"],
    [i("docs/guidebook/"), "এই গাইডবুক: লেখা <code>content.py</code>-তে, ছবি <code>shots/</code>-এ"],
    [i("data/profile.yml"), "আপনার নাম, পরিচয়, যোগাযোগ, লিংক"],
    [i("data/strings/en.yml") + ", " + i("bn.yml"), "সাইটের সব লেখা: বোতাম, শিরোনাম, লেবেল"],
    [i("data/theme.yml"), "রং, ফন্ট, পাতার মাপ"],
    [i("data/nav.yml") + ", " + i("footer.yml") + ", " + i("home.yml"), "উপরের ট্যাব, ফুটারের লিংক, হোম পেজের অংশ"],
    [i("data/sections.yml") + ", " + i("project-types.yml"), "লেখার বিভাগ (tech, life) আর প্রজেক্টের ধরন"],
    [i("data/topics.yml") + ", " + i("series.yml") + ", " + i("icons.yml"), "বিষয়, সিরিজের বিবরণ, ট্যাগের আইকন"],
    [i("data/now.yml") + ", " + i("skills.yml") + ", " + i("practice.yml"), "/now পাতা, স্কিল, প্র্যাকটিস রিপো"],
    [i("settings.yml"), "ডোমেইন, সাইটের নাম, কিছু ছোট সুইচ"],
])}
{box("note", "একটা নিয়ম মনে রাখুন", "<p>ফোল্ডারই ঠিক করে পোস্টটা কোন বিভাগের আর কোন ভাষার। <code>input/bn/life/</code> এ রাখা ফাইল সবসময় বাংলা জীবনের লেখা। ইংরেজি আর বাংলা লেখা কখনো এক তালিকায় মেশে না।</p>")}
"""

# ---------------------------------------------------------------- 2
BODY += f"""
<h2 id="first-post">২. প্রথম পোস্ট, ধাপে ধাপে</h2>
<p class="lede">একটা টেক লেখা দিয়ে পুরো পথটা একবার দেখি। অন্য সব ধরনের পোস্টও এভাবেই হয়, শুধু ফোল্ডার আর কয়েকটা লাইন বদলায়।</p>

{step(1, f"<p><strong>ফাইলের নাম ঠিক করুন।</strong> নামটাই পাতার ঠিকানা হবে, তাই ছোট হাতের ইংরেজি আর হাইফেন ব্যবহার করুন। যেমন <code>input/tech/ef-core-indexes.md</code> হলে ঠিকানা হবে <code>/tech/ef-core-indexes</code>। বাংলা লেখার নামও ইংরেজি অক্ষরে লিখুন: <code>input/bn/tech/ef-core-e-index.md</code>।</p>")}
{step(2, "<p><strong>ফাইলের একদম উপরে front matter লিখুন।</strong> এটা দুটো <code>---</code> লাইনের মাঝে পোস্টের তথ্য:</p>" + c('''---
Title: "EF Core-এ যে ইনডেক্সগুলো আগে দেওয়া উচিত ছিল"
Description: "তিনটা PostgreSQL ইনডেক্স, যেগুলো ধীর কোয়েরিকে দ্রুত করেছে।"
Published: 2026-12-02
Topic: databases
Tags: [efcore, postgres, performance]
Draft: true
---''', "input/bn/tech/ef-core-e-index.md"))}
{step(3, "<p><strong>নিচে লেখা শুরু করুন</strong>, সাধারণ Markdown-এ। <code>## </code> দিয়ে বড় শিরোনাম, <code>### </code> দিয়ে ছোট। টেক লেখায় শিরোনামগুলো নিজে থেকেই নম্বর পায় (১, ১.১, ২ …) আর পাশে সূচিপত্র তৈরি হয়।</p>")}
{step(4, "<p><strong>খসড়া হিসেবে দেখুন।</strong> <code>dotnet run -- preview --setting ShowDrafts=true</code> চালিয়ে ব্রাউজারে পাতাটা খুলুন। উপরে লাল “খসড়া, প্রকাশিত নয়” লেখা থাকবে। শিরোনামের ঠিক নিচে প্রকাশের তারিখ হাতের লেখার মতো লাল কালিতে বসে; পরে <code>Updated</code> দিলে তার পাশে হালকা করে “~ হালনাগাদ …”।</p>")}
{step(5, "<p><strong>প্রকাশ করুন।</strong> front matter থেকে <code>Draft: true</code> লাইনটা মুছে দিন। <code>Published</code> তারিখটা আজকের বা আগের হতে হবে।</p>")}
{step(6, "<p><strong>শেষবার দেখুন</strong> <code>dotnet run</code> দিয়ে। কোনো ভুল থাকলে বিল্ড থেমে যাবে আর ঠিক কোথায় ভুল সেটা বলবে (অধ্যায় ১১ দেখুন)।</p>")}
{step(7, "<p><strong>Git-এ commit করে <code>master</code> ব্রাঞ্চে push করুন।</strong> GitHub Actions নিজেই সাইট বানিয়ে Vercel-এ তুলে দেয়। কয়েক মিনিটের মধ্যে লেখাটা লাইভ।</p>")}

{box("warn", "ভবিষ্যতের তারিখ", "<p><code>Published</code> ভবিষ্যতের তারিখ হলে পোস্টটা লুকানো থাকে। কিন্তু সাইট নিজে থেকে আবার বানানো হয় না: সেই তারিখের পরে একবার push করতে হবে (বা Actions থেকে আবার চালাতে হবে), তবেই পোস্টটা দেখা যাবে।</p>")}
{box("tip", "Description ভালো করে লিখুন", "<p>এক-দুই বাক্যের <code>Description</code> তালিকায়, Google-এ, সোশ্যাল মিডিয়ার শেয়ার কার্ডে আর RSS-এ দেখা যায়। এটা না থাকলে পাতাটা অনেক দুর্বল দেখায়।</p>")}
"""

# ---------------------------------------------------------------- 3
BODY += f"""
<h2 id="post-types">৩. পোস্টের ধরন</h2>
<p class="lede">প্রতিটা ধরনের জন্য কোন ফোল্ডার, আর front matter-এ কী কী লাগে। নিচের উদাহরণগুলো কপি করে বদলে নিলেই চলবে।</p>

<h3>৩.১ টেক লেখা (ইংরেজি)</h3>
<p>ফোল্ডার: <code>input/tech/</code>। শিরোনামে নম্বর থাকে, কোড ব্লক সুন্দর রঙে দেখায়।</p>
{c('''---
Title: "Why I stopped mocking the database"
Description: "Integration tests against a real PostgreSQL caught bugs my mocks never did."
Published: 2026-12-02
Topic: testing
Tags: [xunit, postgres, testing]
---''', "input/tech/why-i-stopped-mocking.md")}
<p>শিরোনামে নম্বর চান না? <code>Numbered: false</code> যোগ করুন।</p>

<h3>৩.২ জীবনের লেখা (প্রবন্ধ)</h3>
<p>ফোল্ডার: <code>input/life/</code>। একই front matter, শুধু <code>Topic</code> আসে জীবনের বিষয় থেকে (dhaka, study, reflections, books, travel)। এখানে শিরোনামে নম্বর থাকে না।</p>
{c('''---
Title: "Rickshaw bells and rainy afternoons"
Description: "What a wet Dhaka afternoon taught me about slowing down."
Published: 2026-12-05
Topic: dhaka
Tags: [dhaka, rain]
---''', "input/life/rickshaw-bells.md")}

<h3>৩.৩ শুধু বাংলায় লেখা</h3>
<p>ফোল্ডার: <code>input/bn/tech/</code> বা <code>input/bn/life/</code>। আর কিছু লাগে না: তারিখ, সংখ্যা আর সাইটের সব লেবেল নিজে থেকেই বাংলা হয়ে যায়।</p>

<h3>৩.৪ একই লেখা দুই ভাষায়</h3>
<div class="step"><span class="step-n">১</span><div class="step-b"><p>দুটো ফাইল লিখুন: একটা <code>input/tech/</code>-এ, একটা <code>input/bn/tech/</code>-এ।</p></div></div>
<div class="step"><span class="step-n">২</span><div class="step-b"><p>দুটোতেই একই <code>Translation</code> চাবি দিন (যেকোনো শব্দ, শুধু দুটোতে একই হতে হবে)।</p></div></div>
<div class="step"><span class="step-n">৩</span><div class="step-b"><p>যেটা অনুবাদ, শুধু সেটাতে <code>TranslatedFrom</code> লিখুন: মূল লেখা ইংরেজি হলে <code>en</code>, বাংলা হলে <code>bn</code>।</p></div></div>
{c('''#! মূল লেখা: input/tech/ef-core-n-plus-1.md
Translation: ef-n-plus-1

#! অনুবাদ: input/bn/tech/ef-core-e-n-plus-1.md
Translation: ef-n-plus-1
TranslatedFrom: en''')}
<p>ফলাফল: দুটো পাতা একে অপরকে লিংক করে (“বাংলায় পড়ুন” / “Read in English”), অনুবাদের পাতায় লেখা থাকে এটা অনুবাদ, আর Google দুটোকেই ঠিকভাবে চেনে।</p>

<h3>৩.৫ সিরিজ (কয়েক পর্বের লেখা)</h3>
<p>প্রতিটা পর্বে একই <code>Series</code> নাম আর একটা পর্ব নম্বর দিন। পোস্টের উপরে সব পর্বের তালিকা আর নিচে আগের/পরের পর্বের লিংক নিজেই আসে।</p>
{c('''Series: Auth from scratch
SeriesPart: 2''')}
<p>সিরিজের কার্ডে একটা বিবরণ চাইলে <code>data/series.yml</code>-এ লিখুন (অধ্যায় ১০)। নামটা হুবহু মিলতে হবে।</p>

<h3>৩.৬ প্রজেক্টের বিল্ড লগ</h3>
<p>কোনো প্রজেক্টে কাজ করার ডায়েরি লিখছেন? পোস্টে <code>Project: &lt;প্রজেক্টের-ফাইলের-নাম&gt;</code> দিন। পোস্টটা সেই প্রজেক্টের কেস স্টাডি পাতার “Build log” তালিকায় যোগ হবে, আর পোস্টের উপরে প্রজেক্টের একটা কার্ড বসবে।</p>
{c('''Project: servicehub-bd
Series: Building ServiceHub BD
SeriesPart: 6''')}

<h3>৩.৭ পেপার পড়ার নোট</h3>
<p>কোনো গবেষণাপত্র নিয়ে লিখলে শিরোনামের নিচে পেপারের একটা কার্ড দেখানো যায়:</p>
{c('''PaperTitle: "Attention Is All You Need"
PaperAuthors: [Vaswani, Shazeer, Parmar, Uszkoreit]
PaperVenue: NeurIPS
PaperYear: 2017
PaperLink: 1706.03762
PaperCode: https://github.com/tensorflow/tensor2tensor''')}
<p><code>PaperLink</code>-এ arXiv নম্বর, DOI (<code>10.1145/...</code>) বা যেকোনো লিংক দেওয়া যায়। তিনজনের বেশি লেখক থাকলে কার্ডে দেখায় “A, B ও আরও ২ জন”।</p>

<h3>৩.৮ ছবির গল্প (ভ্রমণ, কোনো দিনের গল্প)</h3>
<p>জীবনের লেখায় ছবি দিয়ে পুরো গল্প বলা যায়। front matter-এ কভার, জায়গা আর সময় দিন:</p>
{c('''---
Title: "অমিয়াখুমের সন্ধানে থানচির পথে"
Description: "নভেম্বরের দুই দিন বান্দরবানের গভীরে।"
Published: 2026-12-14
Topic: travel
Tags: [travel, bandarban, thanchi]
CoverPhoto: hilltop-sunset.png
PilePhotos: [hilltop-sunset.png, bamboo-raft-in-the-gorge.jpg, boulder-in-the-gorge.jpg]
Place: "থানচি, বান্দরবান"
When: "১৪–১৫ নভেম্বর ২০২৬"
---''', "input/bn/life/thanchi-november-2026.md")}
<p>ছবিগুলো রাখুন <code>photos/thanchi-november-2026/</code> ফোল্ডারে (পোস্টের ফাইলের নামে)। <code>Place</code> আর <code>When</code> শিরোনামের নিচের ছোট লাইনে বসে, আর <code>Place</code> Google-কে ছবিগুলোর জায়গা হিসেবেও জানানো হয়।</p>
{box("note", "কভার পাতার ওপরে দেখায় না", "<p><code>CoverPhoto</code> শুধু বলে দেয় কোন ছবিটা পোস্টের মুখ। পোস্টের পাতার ওপরে আলাদা করে বড় ছবি বসে না; কভারটা দেখা যায় তালিকার ছবির স্তূপে, শেয়ার কার্ডে আর Google-এ। লেখার ভেতরের যেকোনো ছবিকেই কভার বানাতে পারেন, ফোল্ডারের এমন ছবিও যেটা লেখায় নেই। কভার লেখার ভেতরেও থাকলে <code>CoverAlt</code> না দিলেও চলে: সেই ছবির alt-ই ব্যবহার হয়। বিস্তারিত ৬.৬-এ।</p>")}

<h3>৩.৯ ভ্রমণ, মুহূর্তে মুহূর্তে</h3>
<p>একটা ট্যুরে অনেক ছোট ছোট ঘটনা থাকে। পুরো ট্যুর এক পোস্টে রাখুন, আর প্রতিটা ঘটনা একটা <code>moment</code>: তারিখ, ছোট শিরোনাম, একটা ছবি, ছবির নিচে জায়গার নাম, তারপর দুই-তিন লাইন। পরে নতুন কিছু বলার থাকলে শেষে আরেকটা যোগ করুন। পুরো নিয়ম আর প্রতিটা চেহারার ছবি অধ্যায় ৬.৭-এ।</p>
{c('''<?! moment "বাঁশের ভেলায় কয়েক মিনিট" date="১৪ নভেম্বর ২০২৬" time="দুপুর ১২:৪৫" place="সাতভাইখুম, থানচি" photo="bamboo-raft-in-the-gorge.jpg" alt="..." /?>

ভেলাটা থামতেই চোখ বন্ধ করলাম।''')}

<h3>৩.১০ বই, নোট বা যেকোনো ফাইল শেয়ার করা</h3>
<p>পোস্টের মতোই কাজ করে। ইংরেজি হলে <code>input/resources/</code>, বাংলা হলে <code>input/bn/resources/</code>; তালিকা দেখায় <code>/resources/</code> আর <code>/bn/resources/</code>-এ।</p>
{step(1, "<p><strong>ফাইলটা রাখুন</strong> সেই ভাষার ফোল্ডারে, যেমন <code>input/bn/resources/ef-core.pdf</code>।</p>")}
{step(2, "<p><strong>পাশে একই নামের .md লিখুন:</strong></p>" + c('''---
Title: বাংলায় EF Core
Type: book          #! book, notes, slides, sheet, template, code, বা অন্য যেকোনো
Summary: দুই-তিন লাইন, তালিকায় আর পাতার ওপরে দেখাবে।
Published: 2026-12-03
---
ভেতরে কী আছে, কার জন্য, সূচি। সাধারণ Markdown।''', "input/bn/resources/ef-core.md"))}
{step(3, "<p><strong>বিল্ড করুন।</strong> PDF-এর প্রথম পাতা নিজে থেকে কভার হয়; পাতা, মাপ, ফরম্যাট ফাইল থেকে গোনা হয়; পাতা, শেয়ার কার্ড, Google-এর তথ্য আর sitemap সব আসে। কভার আঁকতে poppler লাগে (<code>sudo dnf install poppler-utils</code>); না থাকলে সাদামাটা কভার আঁকে। নিজের ছবি চাইলে <code>Cover:</code> দিন।</p>")}
<ul>
  <li>দুই ভাষায় হলে দুটো পাতা লিখে একই <code>Translation:</code> দিন। বাংলা পাতা ইংরেজির ফাইলটাই নিতে পারে: <code>File: /resources/ef-core.pdf</code>।</li>
  <li>ফাইল খুব বড় হলে GitHub release বা Google Drive-এ রেখে <code>File:</code>-এ লিংক দিন।</li>
  <li>হোম পেজে সবচেয়ে বেশি তিনটা দেখায় (<code>Featured: true</code> আগে)। সব চাবি <code>input/resources/_directory.yml</code>-এ লেখা।</li>
  <li>নতুন ধরনের নাম strings ফাইলে <code>rtype.&lt;ধরন&gt;</code>।</li>
</ul>
"""

# ---------------------------------------------------------------- 4
BODY += f"""
<h2 id="front-matter">৪. Front matter-এর সব অপশন</h2>
<p class="lede">পোস্টের ফাইলের উপরের অংশে যা যা লেখা যায়। শুধু <code>Title</code> আবশ্যিক; বাকিগুলো দরকার হলে দিন।</p>
{table(["চাবি", "উদাহরণ", "কী করে"], [
    [i("Title"), i('"Why I stopped mocking"'), "<strong>আবশ্যিক।</strong> পোস্টের শিরোনাম"],
    [i("Description"), i('"এক-দুই বাক্য"'), "তালিকা, Google, শেয়ার কার্ড আর RSS-এ দেখায়"],
    [i("Published"), i("2026-12-02"), "প্রকাশের তারিখ; ভবিষ্যতের হলে ততদিন লুকানো"],
    [i("Updated"), i("2026-12-20"), "পরে বদলালে; শিরোনামের নিচে “~ হালনাগাদ” তারিখ"],
    [i("Topic"), i("databases"), "বিষয়, <code>data/topics.yml</code> থেকে একটা চাবি"],
    [i("Tags"), i("[efcore, testing]"), "ট্যাগ; প্রথম যে ট্যাগের লোগো আছে সেটাই পোস্টের আইকন"],
    [i("Icon"), i("postgresql.svg") + " বা " + i('"#d-coffee"'), "আইকন নিজে বেছে নিতে"],
    [i("Series") + ", " + i("SeriesPart"), i("Auth from scratch") + ", " + i("2"), "সিরিজের নাম আর পর্ব নম্বর"],
    [i("Project"), i("servicehub-bd"), "প্রজেক্টের বিল্ড লগে যোগ করে"],
    [i("PaperTitle") + " …", "অধ্যায় ৩.৭", "পেপারের কার্ড"],
    [i("Translation"), i("ef-n-plus-1"), "দুই ভাষার সংস্করণকে জোড়া লাগায়"],
    [i("TranslatedFrom"), i("en") + " বা " + i("bn"), "শুধু অনুবাদের ফাইলে"],
    [i("CoverPhoto"), i("hilltop-sunset.png"), "পোস্টের মুখ: তালিকা, শেয়ার কার্ড আর Google-এ (পাতার ওপরে দেখায় না)"],
    [i("CoverAlt"), i('"..."'), "কভারের বর্ণনা; কভার লেখার ভেতরেও থাকলে না দিলেও চলে"],
    [i("PilePhotos"), i("[a.jpg, b.jpg, c.jpg]"), "তালিকা আর শেয়ার কার্ডের ছবির স্তূপে কোন তিনটা (প্রথমটা ওপরে)"],
    [i("Pinned"), i("true"), "বিভাগের পাতার “মনে রাখার মতো” ইনডেক্স কার্ডে তোলে"],
    [i("Place") + ", " + i("When"), i('"থানচি, বান্দরবান"') + ", " + i('"১৪–১৫ নভেম্বর ২০২৬"'), "শিরোনামের নিচের লাইনে জায়গা আর সময়; Place ছবির জায়গাও"],
    [i("Photos"), i("sample-photo-story"), "অন্য ফোল্ডারের ছবি ব্যবহার (অনুবাদে কাজে লাগে)"],
    [i("PhotoFrame"), i("travel"), "এই পোস্টের সব <code>photo</code>-এর ডিফল্ট ফ্রেম"],
    [i("PhotoSize"), i("s"), "এই পোস্টের সব ছবির ডিফল্ট মাপ"],
    [i("Image"), i("/assets/posts/cover.png"), "নিজের শেয়ার কার্ড ছবি (না দিলে সাইট নিজে বানায়)"],
    [i("Numbered"), i("false"), "টেক লেখার শিরোনাম থেকে নম্বর সরায়"],
    [i("Draft"), i("true"), "লুকিয়ে রাখে; প্রকাশ করতে লাইনটা মুছুন"],
    [i("Sample"), i("true"), "নমুনা লেখা; সব একবারে মোছা যায়"],
])}
{box("tip", "নমুনা লেখাগুলো মুছতে", "<p>সাইটে কিছু নমুনা পোস্ট আছে (<code>Sample: true</code>)। নিজের লেখা শুরু করার পর এগুলো একবারে মুছতে:</p>" + c('''grep -rl "^Sample: true" input | xargs rm
rm -r photos/sample-photo-story'''))}
"""

# ---------------------------------------------------------------- 5
BODY += f"""
<h2 id="writing">৫. লেখার ভেতরে: Markdown</h2>
<p class="lede">সাধারণ Markdown সবই চলে। তার উপরে এই সাইটের কয়েকটা নিজস্ব সুবিধা আছে।</p>

<h3>শিরোনাম, তালিকা, লিংক</h3>
{c('''## বড় শিরোনাম (সূচিপত্রে আসে)
### ছোট শিরোনাম (সূচিপত্রে আসে)

- একটা পয়েন্ট
- আরেকটা পয়েন্ট

**মোটা লেখা**, *বাঁকা লেখা*, `কোড`
[লিংকের লেখা](https://example.com)
==হাইলাইটার দিয়ে দাগানো==''')}
{box("warn", "# (একটা হ্যাশ) ব্যবহার করবেন না", "<p>পাতার মূল শিরোনাম front matter-এর <code>Title</code> থেকে আসে। লেখার ভেতরে <code>## </code> থেকে শুরু করুন।</p>")}

<h3>কোড ব্লক, ফাইলের নামসহ</h3>
<p>ভাষার নাম দিলে রং হয়; <code>{{title="..."}}</code> দিলে উপরে ফাইলের ট্যাব বসে। প্রতিটা ব্লকে কপি বোতাম নিজে থেকেই আসে।</p>
{c('''```csharp {title="Program.cs"}
var app = WebApplication.Create(args);
app.Run();
```''')}

<h3>কলআউট বক্স</h3>
<p>চার রকম: <code>note</code> (নীল), <code>tip</code> (সবুজ), <code>warning</code> (লাল), <code>aside</code> (হলুদ স্টিকি নোট)।</p>
{c('''::: tip
একটা partial index প্রায়ই ছোট আর দ্রুত হয়।
:::''')}

<h3>পাশের টীকা (sidenote)</h3>
<p>ফুটনোট বড় স্ক্রিনে ডান পাশের মার্জিনে বসে, ফোনে নিচে থাকে।</p>
{c('''এই কথাটার একটা ব্যাখ্যা আছে।[^1]

[^1]: ব্যাখ্যাটা এখানে। এক-দুই বাক্যে রাখুন।''')}

<h3>বড় উদ্ধৃতি (pull quote)</h3>
{c('''> ### যে কোড টেস্ট হয় না, সেটা কাজ করে বলে ধরে নেওয়া যায় না।''')}

<h3>টেবিল</h3>
{c('''| পদ্ধতি | সময় |
| --- | --- |
| Mock | ২ মিলিসেকেন্ড |
| আসল ডেটাবেস | ৪০ মিলিসেকেন্ড |''')}
<p>চওড়া টেবিল ফোনে পাশে স্ক্রল হয়, ভেঙে যায় না।</p>
"""

# ---------------------------------------------------------------- 6

LAYOUT_NOTES = {
    "photo": "অপশন: <code>caption</code> (নিচের লেখা), <code>frame</code>, <code>size</code>, <code>side</code>, আর ফ্রেম অনুযায়ী <code>place</code>, <code>date</code>, <code>label</code>। ফ্রেম না দিলে নরম কোনায় একা দাঁড়ায়।",
    "size-s": "<code>size=\"s\"</code>: প্রায় ২৬০ পিক্সেল উঁচু।",
    "size-l": "<code>size=\"l\"</code>: পর্দার বেশিরভাগ। ডিফল্ট <code>m</code>, প্রায় ৪২০ পিক্সেল।",
    "side": "<code>side=\"left\"</code> বা <code>\"right\"</code>: লেখা ছবির চারপাশে ঘোরে; ছবি নিজে থেকে ছোট হয়। শুধু <code>photo</code>-তে চলে। ফোনে ছবি নিজের লাইনে চলে যায়।",
    "wide": "লেখার কলামের চেয়ে চওড়া, প্রায় পুরো পাতা জুড়ে।",
    "pair": "ভেতরে প্রতি লাইনে একটা ছবি: <code>ফাইল | alt</code>, শেষে <code>&lt;?!/ pair ?&gt;</code>।",
    "grid": "যত খুশি ছবি, সমান উচ্চতার সারিতে। <code>size</code> সারির উচ্চতা ঠিক করে।",
    "scatter": "তৃতীয় ঘরটা (<code>| প্রথম দিন</code>) প্রিন্টের নিচে হাতে লেখা নোট হয়। ফ্রেম ডিফল্ট <code>deckle</code>।",
    "mosaic": "প্রথম ছবিটা বড় হয়, বাকিরা পাশে সাজে।",
    "stack": "এক জায়গায় প্রিন্টের স্তূপ; কার্সর রাখলে (ফোনে চাপলে) ছড়িয়ে যায়। নিচে কয়টা ছবি তা লেখা থাকে।",
    "booth": "ফটো বুথের লম্বা স্ট্রিপ; নিচে <code>place</code> আর <code>date</code> ছাপা হয়।",
    "collage": "স্ক্র্যাপবুকে টেপ দিয়ে লাগানো; ২ থেকে ৬টা ছবি।",
}
LAYOUT_DEMOS = ""
for id_, title, code in LAYOUTS:
    LAYOUT_DEMOS += f"<h4>{html.escape(title)}</h4>"
    if id_ == "story":
        LAYOUT_DEMOS += c(code) + "<p>প্রতিটা ধাপ শুরু হয় <code>@ ফাইল | alt</code> দিয়ে, নিচে সেই ধাপের লেখা। বড় পর্দায় ছবি পাশে আটকে থাকে আর লেখা স্ক্রল করলে ছবি বদলায়; ফোনে প্রতিটা ধাপ ছবি আর লেখা, একটার পর একটা। চলমান জিনিস, তাই এখানে স্থির ছবি দেওয়া হলো না।</p>"
    else:
        LAYOUT_DEMOS += demo(code, f"layout-{id_}", LAYOUT_NOTES.get(id_))

FRAME_DEMOS = ""
for frame, mood, look, needs, code in FRAMES:
    head = f"{frame}" + (f" · মুড: {mood}" if mood else "")
    FRAME_DEMOS += f'<div class="frame-demo"><h4>{head}</h4><p class="frame-what">{look}। লাগে: {html.escape(needs)}</p>{c(code)}{shot("frame-" + frame)}</div>'

DIVIDER_DEMOS = "".join(
    f'<div class="div-demo"><p><code>{html.escape(code)}</code> <span class="dim">{look}</span></p>{shot("divider-" + name)}</div>'
    for name, look, code in DIVIDERS)

MOMENT_DEMOS = ""
MOMENT_NOTES = {
    "polaroid": "<strong>polaroid</strong>: মাঝখানে একটু হেলানো পোলারয়েড প্রিন্ট, নিচে হাতে লেখা জায়গা।",
    "split": "<strong>split</strong>: বড় পর্দায় বামে ছবি, ডানে তারিখ, শিরোনাম আর লেখা।",
    "full": "<strong>full</strong>: চওড়া ছবি, জায়গার নাম ছবির ওপরেই।",
    "taped": "<strong>taped</strong>: বামে লেখা, ডানে টেপ দিয়ে লাগানো প্রিন্ট।",
}
for look, code in MOMENT_LOOKS:
    MOMENT_DEMOS += f"<h4>{look}</h4>" + demo(code, f"moment-{look}", MOMENT_NOTES[look])
frames = [
    ("travel", "boarding-pass", "বোর্ডিং পাস: রুট, সিট, বারকোড", 'place="Dhaka → Bandarban", date'),
    ("arrival", "postcard", "পোস্টকার্ড: স্ট্যাম্প, পোস্টমার্ক", "place, date"),
    ("relax", "window", "প্লেনের জানালা দিয়ে দেখা", ""),
    ("mission", "dossier", "কেস ফাইল, পেপারক্লিপ, লাল সিল", "label = সিলের লেখা"),
    ("", "evidence", "কর্ক বোর্ডে পিন করা, লাল সুতা", "label = কার্ডের শিরোনাম"),
    ("", "classified", "টপ সিক্রেট ফাইল, কালো দাগ", "label = শিরোনাম"),
    ("", "surveillance", "সিসি ক্যামেরার ছবি: REC, সময়", "date = সময়, place"),
    ("trouble", "caution", "হলুদ-কালো সতর্কতার টেপ", "label = টেপের শব্দ"),
    ("", "cracked", "ভাঙা কাচ", ""),
    ("", "glitch", "ভাঙা সিগন্যাল, রং সরে যাওয়া", "label = এররের লেখা"),
    ("struggle", "stained", "কোঁচকানো কাগজ, কফির দাগ", ""),
    ("success", "gilded", "সোনালি জাদুঘরের ফ্রেম", "caption = প্লাকের লেখা"),
    ("milestone", "newspaper", "পত্রিকার কাটিং, সাদা-কালো ছবি", "label = পত্রিকার নাম"),
    ("", "magazine", "ম্যাগাজিনের কভার", "label = নাম, place = সংখ্যা"),
    ("", "gazette", "পুরোনো হলদে পত্রিকা", "label = পত্রিকার নাম"),
    ("everyday", "receipt", "দোকানের রসিদ", "place = দোকান, label = মোট"),
    ("peaceful", "ambient", "ছবির নিজের রং চারপাশে আভা ছড়ায়", ""),
    ("calm", "matted", "চওড়া গ্যালারি ম্যাট", ""),
    ("cozy", "washi", "দুটো নকশাদার ওয়াশি টেপ", ""),
    ("nostalgia", "deckle", "খাঁজকাটা কিনারার পুরোনো প্রিন্ট", ""),
    ("family", "corners", "অ্যালবামের কোনা", ""),
    ("rough", "torn", "ছেঁড়া কাগজের টুকরা", ""),
]
BODY += f"""
<h2 id="photos">৬. ছবি: প্রস্তুতি থেকে ফ্রেম পর্যন্ত</h2>
<p class="lede">ছবি বসানোর তিনটা ধাপ: ছবি তৈরি করা, কোন লেআউটে দেখাবেন সেটা বাছা, আর চাইলে একটা ফ্রেম বা মুড দেওয়া।</p>

<h3>৬.১ ছবি তৈরি করা</h3>
{step(1, "<p><strong>ফোল্ডার বানান</strong> পোস্টের ফাইলের নামে: <code>input/life/three-days-in-bandarban.md</code> হলে ছবি যাবে <code>photos/three-days-in-bandarban/</code>-এ।</p>")}
{step(2, "<p><strong>ছবির নাম দিন ভেতরে কী আছে সেই অনুযায়ী</strong>, ইংরেজিতে, হাইফেন দিয়ে: <code>nafakhum-waterfall-monsoon.jpg</code>। <code>IMG_2034.jpg</code> নয়: নামটাই ঠিকানা হয় আর Google পড়ে। ক্যামেরার নাম থাকলে বিল্ড সতর্ক করবে।</p>")}
{step(3, "<p><strong>ছোট করুন</strong> commit করার আগে, যাতে রিপোজিটরি হালকা থাকে:</p>" + c("magick mogrify -auto-orient -resize '2400x2400>' -quality 85 photos/three-days-in-bandarban/*.jpg"))}
{box("tip", "ফাইলের নাম ইংরেজিতে, বাংলা পোস্টের জন্যও", "<p>বাংলা বা বাংলিশ নাম দেবেন না। একটা ফোল্ডারের ছবি দুই ভাষার পোস্টই ব্যবহার করে, আর বাংলা নাম ঠিকানায় <code>%E0%A6...</code> হয়ে যায়। নিয়ম: জায়গা + কী আছে, ছোট হাতে, হাইফেন দিয়ে: <code>nafakhum-waterfall.jpg</code>, <code>sangu-river-boat.jpg</code>। জায়গার নাম সেই বানানে লিখুন যেটা মানুষ সার্চ করে (Bandarban, Thanchi)। বাংলা খোঁজার জন্য কাজ করে বাংলা পোস্টের বাংলা alt লেখা।</p>")}
{step(4, "<p><strong>প্রতিটা ছবির জন্য alt লেখা ভাবুন</strong>: ছবিতে কী আছে, এক সরল বাক্যে। এটা ছাড়া বিল্ড থেমে যায়। স্ক্রিন রিডার এটা পড়ে, Google Images-ও।</p>")}
{box("note", "বিল্ড নিজে যা করে", "<p>প্রতিটা ছবির ৪৮০ থেকে ২৪০০ পিক্সেলের কয়েকটা WebP কপি বানায়, ফোনের ছবি সোজা করে, আর GPS-সহ সব EXIF তথ্য মুছে দেয়। শুধু প্রকাশিত পাতার ছবিই সাইটে যায়; খসড়ার ছবি গোপন থাকে।</p>")}

<h3>৬.২ কোন লেআউট কখন</h3>
{table(["আপনি দেখাতে চান…", "লেআউট", "ছবি কয়টা"], [
    ["একটা ছবি, লেখার মাঝে", i("photo"), "১"],
    ["একটা ছবি, লেখার পাশে, লেখা চারপাশে ঘুরবে", i('photo … side="right"'), "১"],
    ["একটা চওড়া দৃশ্য, পুরো পাতা জুড়ে", i("wide"), "১"],
    ["দুটো ছবি পাশাপাশি, তুলনা", i("pair"), "২"],
    ["অনেক ছবি সমান গ্রিডে", i("grid"), "যত খুশি"],
    ["টেবিলে ছড়ানো প্রিন্ট, হাতে লেখা নোটসহ", i("scatter"), "যত খুশি"],
    ["ম্যাগাজিনের মতো, এক-দুটো বড়", i("mosaic"), "২+"],
    ["এক জায়গায় প্রিন্টের স্তূপ, হাত রাখলে ছড়ায়", i("stack"), "২+"],
    ["ফটো বুথের স্ট্রিপ, চারটা করে", i("booth"), "২+"],
    ["স্ক্র্যাপবুকে টেপ দিয়ে লাগানো", i("collage"), "২ থেকে ৬"],
    ["ধাপে ধাপে গল্প: ছবি পাশে আটকে থাকে, লেখা চলে", i("story"), "প্রতি ধাপে ১"],
])}

<h3>৬.৩ প্রতিটা লেআউটের উদাহরণ</h3>
<p>প্রতিটার নিচে কোড, তার নিচে সাইটে ঠিক যেমন দেখায়। ছবিগুলো এই সাইট থেকেই তোলা (<code>docs/guidebook/shots.py</code>)।</p>
{LAYOUT_DEMOS}

<h3>৬.৪ মাপ আর পাশে বসানো</h3>
{table(["অপশন", "মান", "ফল"], [
    [i("size"), i("s"), "ছোট, প্রায় ২৬০ পিক্সেল উঁচু"],
    [i("size"), i("m"), "ডিফল্ট, প্রায় ৪২০ পিক্সেল; ফোনে পর্দার অর্ধেক"],
    [i("size"), i("l"), "বড়, পর্দার বেশিরভাগ"],
    [i("side"), i("left") + " / " + i("right"), "লেখার পাশে ভাসে (শুধু <code>photo</code>); নিজে থেকে ছোট হয়"],
])}
<p>ছবির উচ্চতা ঠিক থাকে আর চওড়া হয় ছবির আকার অনুযায়ী, তাই কোনো ছবি কাটা পড়ে না। <code>pair</code>, <code>grid</code>, <code>scatter</code>-এও <code>size</code> চলে (সারির উচ্চতা ঠিক করে)। পুরো পোস্টের জন্য একবারে: front matter-এ <code>PhotoSize: s</code>।</p>
{box("warn", "পাশে বসানো যায় না", "<p><code>boarding-pass</code> আর <code>postcard</code> ফ্রেম পাশে বসাতে খুব চওড়া। দিলে বিল্ড থেমে যাবে।</p>")}

<h3>৬.৫ ফ্রেম আর মুড</h3>
<p>ফ্রেম না দিলে ছবি নরম কোনায় একা দাঁড়ায়। ফ্রেমের নাম দিতে পারেন, বা মুড: মুড দিলে সাইট মানানসই ফ্রেম বেছে নেয়।</p>
{c('''<?! photo boat.jpg frame="postcard" alt="A boat at the jetty" caption="Made it." place="Remakri" date="14 Aug 2026" /?>
<?! photo bus.jpg frame="travel" alt="Our bus at dawn" place="Dhaka → Bandarban" /?>''')}
{table(["মুড", "ফ্রেম", "দেখতে", "যা লাগে"], [[i(m) if m else "", i(f), d, html.escape(u)] for m, f, d, u in frames])}
<h4>প্রতিটা ফ্রেম, কোড আর ফল</h4>
<p><code>frame="..."</code>-এ ফ্রেমের নাম বা মুড, দুটোই চলে। নিচের উদাহরণে নাম দেওয়া; পাশে লেখা মুড দিলেও একই ফ্রেম আসে।</p>
{FRAME_DEMOS}
<h4>কোন লেআউটে কোন ফ্রেম</h4>
{table(["লেআউট", "যে ফ্রেম চলে"], [
    [i("photo"), "সবগুলো"],
    [i("wide"), "ambient, gilded, caution, cracked, glitch, surveillance, corners, torn"],
    [i("pair") + ", " + i("grid"), "deckle, corners"],
    [i("scatter"), "deckle (ডিফল্ট), corners"],
    [i("story"), "deckle, corners, window"],
])}
<p>পুরো পোস্টের <code>photo</code>-গুলোর জন্য একটা ডিফল্ট: front matter-এ <code>PhotoFrame: travel</code>। ফ্রেমের ছাপা লেখা (স্ট্যাম্প, পত্রিকার নাম) বাংলা পাতায় নিজে বাংলা হয়।</p>
{box("tip", "আসল তথ্য অ্যাট্রিবিউটে দিন", "<p>স্ট্যাম্প, সিট নম্বর, টেপের মতো সাজসজ্জার লেখা শুধু দেখানোর জন্য; Google বা স্ক্রিন রিডার সেগুলো পড়ে না। জায়গা, তারিখ, ক্যাপশনের মতো আসল তথ্য <code>place</code>, <code>date</code>, <code>caption</code>-এ লিখুন।</p>")}

<h3>৬.৬ কভার, ছবির স্তূপ আর শেয়ার কার্ড</h3>
<p><code>CoverPhoto</code> পোস্টের মুখ, কিন্তু পোস্টের পাতার ওপরে বসে না। এটা তিন জায়গায় দেখা যায়:</p>
<ul>
  <li><strong>তালিকায়:</strong> প্রতিটা পোস্টের পাশে সবচেয়ে বেশি তিনটা ছবির একটা ছোট স্তূপ; কভার সবার ওপরে, তারপর লেখার ছবিগুলো ক্রমানুসারে। নিজে বাছতে চাইলে <code>PilePhotos: [a.jpg, b.jpg, c.jpg]</code> (প্রথমটা ওপরে)। প্রতিবার পাতা খুললে স্তূপটা একটু অন্যভাবে পড়ে।</li>
  <li><strong>শেয়ার কার্ডে (og:image):</strong> একই স্তূপ, ওপরেরটায় <code>Place</code> লেখা। প্রতিটা পোস্টের কার্ড নিজের মতো পড়ে, আর সবসময় একই থাকে।</li>
  <li><strong>Google-এ:</strong> পাতার ছবির তালিকায় কভার প্রথমে।</li>
</ul>
{shot("list-pile", "তালিকায় পোস্টের পাশে ছবির স্তূপ")}
{shot("og-card", "শেয়ার কার্ড: ফেসবুক, লিংকডইন, হোয়াটসঅ্যাপে লিংক দিলে এটা দেখায়")}
<h4>কভারের মাপ</h4>
{table(["", "পরামর্শ"], [
    ["অনুপাত", "<strong>৩:২ আড়াআড়ি</strong> সবচেয়ে ভালো (৩০০০×২০০০)। ক্যামেরা এভাবেই তোলে। ফোনের ৪:৩ (৪০০০×৩০০০) চলে। ১৬:৯-ও চলে।"],
    ["মাপ", "চওড়ায় অন্তত ২৪০০ পিক্সেল। সাইট নিজে ছোট কপি বানায়, তাই বড় দিলে পাতা ভারী হয় না।"],
    ["খাড়া ছবি", "২:৩, ৩:৪, ৯:১৬ কভারে না দেওয়াই ভালো: স্তূপের প্রিন্টে আর শেয়ার কার্ডে ওপর-নিচ কাটা পড়ে। খাড়া ছবি লেখার ভেতরে বা moment-এ দিন।"],
    ["বিষয়", "মূল জিনিস (মানুষ, পাহাড়, সূর্য) মাঝখানে বা ওপরে-মাঝে রাখুন, যাতে ছোট প্রিন্টে কাটা না পড়ে।"],
])}

<h3>৬.৭ ভ্রমণ মুহূর্তে মুহূর্তে: moment</h3>
<p>পুরো ট্যুর এক পোস্টে, প্রতিটা ঘটনা একটা <code>moment</code>। প্রতিটার পরে একটা ফাঁকা লাইন, তারপর যা হলো। নতুন ঘটনা যোগ করতে শুধু শেষে আরেকটা লিখুন।</p>
{c('''<?! moment "রাতের বাস" date="১৪ নভেম্বর ২০২৬" time="রাত ১১:৪০" place="সায়েদাবাদ, ঢাকা" photo="night-bus.jpg" alt="..." /?>

যা হলো, দুই-তিন লাইনে।''')}
{table(["অপশন", "কাজ"], [
    [i('"শিরোনাম"'), "প্রথম মান: ঘটনার ছোট শিরোনাম (আবশ্যিক)"],
    [i("date") + ", " + i("time"), "তারিখ আর সময়, শিরোনামের ওপরে লাল কালিতে; সময় না দিলেও চলে"],
    [i("place"), "ছবির নিচে পিনসহ জায়গার নাম; Google-কে এই ঘটনার ছবির জায়গা হিসেবে জানানো হয়"],
    [i("photo") + ", " + i("alt"), "পোস্টের ফোল্ডারের ছবি আর তার বর্ণনা; ছবি ছাড়াও ঘটনা লেখা যায়"],
    [i("look"), "চেহারা: polaroid, split, full, taped। না দিলে পালা করে আসে, পরপর দুটো এক রকম হয় না। কোনটা দিয়ে শুরু আর কোন ক্রমে আসবে, তা প্রতিটা পোস্টের ঠিকানা থেকে ঠিক হয়, তাই প্রতিটা ট্রিপ আলাদা ছন্দে চলে (বাংলা আর ইংরেজি সংস্করণে একই)"],
    [i("frame"), "ছবির ফ্রেম, লুকের নিজের প্রিন্টের বদলে: boarding-pass, postcard, window, deckle, corners, washi, matted, torn, ambient (মুডের নামও চলে: travel, arrival …)। তখন লুক শুধু ছবিটা কোথায় বসবে ঠিক করে। boarding-pass আর postcard চওড়া, তাই শুধু polaroid বা full লুকে; place-এ রুট লিখুন (ঢাকা → থানচি)"],
    [i("id"), "ঘটনার নিজের লিংক (<code>#night-bus</code>); না দিলে শিরোনাম থেকে বানায়"],
])}
<h4>চারটা চেহারা</h4>
{MOMENT_DEMOS}
<h4>ফ্রেমে মুহূর্ত</h4>
<p>কোনো একটা ঘটনা আলাদা করে চোখে পড়াতে চাইলে <code>frame</code> দিন। ফ্রেম ছবিটা সাজায়, লুক শুধু জায়গা ঠিক করে। ফ্রেমের তালিকা ছোট রাখা হয়েছে, যাতে কোনো ঘটনা বেমানান না দেখায়। পুরো ট্রিপে এক-দুটোই যথেষ্ট।</p>
{c('''<?! moment "পাস হাতে" date="১৪ নভেম্বর ২০২৬" place="ঢাকা → থানচি" photo="bus.jpg" alt="..." frame="travel" /?>''')}
<h4>পাতার বাকি অংশ</h4>
<p>moment থাকলে পোস্টের পাতা নিজে বদলে যায়: শিরোনামের নিচে হাতে লেখা প্রকাশের তারিখ, তারপর বিবরণ, তারপর <code>Place · When</code>। পড়ার সময় আর ঘটনার সংখ্যা ওপরে দেখায় না (তালিকায় “৭টি মুহূর্ত” দেখায়)। শিরোনামে নম্বর বসে না।</p>
{shot("post-head", "শিরোনাম, হাতে লেখা তারিখ, বিবরণ, জায়গা আর সময়")}
<p><strong>বড় পর্দায়</strong> বাম পাশের মার্জিনে সব ঘটনার তালিকা: ছোট ছবি আর শিরোনাম। যে ঘটনা পড়ছেন সেটা উজ্জ্বল হয়, চাপলে সেখানে যায়।</p>
{shot("entries-side")}
<p><strong>ফোনে</strong> একই তালিকা বিবরণের ঠিক নিচে পাশাপাশি কার্ডে, আঙুলে টেনে দেখা যায়।</p>
{shot("entries-nav")}

<h3>৬.৮ মনে রাখার মতো: পিন করা গল্প</h3>
<p>front matter-এ <code>Pinned: true</code> দিলে পোস্টটা তার বিভাগের পাতার ওপরে “মনে রাখার মতো” অংশে ইনডেক্স কার্ড হয়ে ওঠে: নম্বর, শিরোনাম, <code>When</code>, <code>Place</code> আর পেপারক্লিপে আটকানো কভার। নতুনটা আগে।</p>
<ul>
  <li>অংশটা শুরুতে <strong>বন্ধ</strong> থাকে, শুধু হাতে লেখা শিরোনাম আর “দেখুন (৪)” বোতাম। পাঠক খুললে বা বন্ধ করলে ব্রাউজার মনে রাখে।</li>
  <li>খোলা অবস্থায় প্রথম তিনটা কার্ড দেখায়; তার বেশি হলে “সবগুলো (n) →” বোতাম সব কার্ড একটা জানালায় খোলে।</li>
  <li>রাতের থিমে কার্ড গাঢ় কাগজের হয়। বিভাগের শেয়ার কার্ডে পিন করা পোস্টের ছবি আগে আসে।</li>
</ul>
{shot("pinned-closed", "শুরুতে: বন্ধ")}
{shot("pinned-open", "“দেখুন” চাপার পরে")}
"""

# ---------------------------------------------------------------- 7
BODY += f"""
<h2 id="blocks">৭. তৈরি ব্লক</h2>
<p class="lede">লেখার মাঝে বসানো যায় এমন প্রায় ষাটটা তৈরি জিনিস: টার্মিনাল, API endpoint, টেস্টের ফল, সিনেমার টিকিট, রসিদ … সব বিল্ডের সময় আঁকা হয়, কোনো স্ক্রিপ্ট লাগে না।</p>

<h3>লেখার নিয়ম</h3>
{c('''<?! নাম অবস্থানের-মান key="value" ?>
Key: Value          #! তথ্যের তালিকা চায় এমন ব্লকে
@ শিরোনাম           #! একটা অংশ শুরু; নিচের Markdown এই অংশের
<?!/ নাম ?>''')}
<ul>
  <li>ভেতরে কিছু না থাকলে নিজেই বন্ধ হয়: <code>&lt;?! keys Ctrl+K /?&gt;</code></li>
  <li><code>@</code>-এর পরে একটা ফাঁকা জায়গা দিতেই হবে।</li>
  <li>ভেতরের লেখা Markdown (কোডের ব্লকে কোড যেমন আছে তেমনই দেখায়)।</li>
  <li>“passed”, “watched”-এর মতো লেবেল বাংলা পাতায় নিজে বাংলা হয়।</li>
</ul>
{box("warn", "ব্লকের ট্যাগ ব্যাকটিকের ভেতরে লিখবেন না", "<p>পোস্টে <code>`&lt;?! ... ?&gt;`</code> লিখলেও Statiq সেটা চালিয়ে দেয়। কোনো ব্লকের কথা লিখতে হলে কথায় বর্ণনা দিন।</p>")}
{box("tip", "সব ব্লক একসাথে দেখতে", "<code>dotnet run -- preview --setting ShowDrafts=true</code> চালিয়ে <code>http://localhost:5080/tech/sample-blocks</code> খুলুন। প্রতিটা ব্লকের পুরো রেফারেন্স আছে প্রজেক্টের <code>BLOCKS.md</code> ফাইলে।</p>")}

<h3>৭.১ ব্যাকএন্ড আর কোড</h3>
<h4>endpoint: একটা API endpoint</h4>
{c('''<?! endpoint POST /api/bookings 201 auth="Customer" ?>
একটা খালি স্লট বুক করে।
@ request
{ "slotId": 42 }
@ response
{ "id": 1077 }
<?!/ endpoint ?>''')}
<h4>tests: টেস্টের ফল</h4>
{c('''<?! tests title="ServiceHub.Tests" time="4.2 s" ?>
+ Booking_a_free_slot_returns_201
- Refund_after_cancel_is_issued
~ Slow_report_is_skipped
<?!/ tests ?>''')}
<p><code>+</code> পাস, <code>-</code> ফেল, <code>~</code> বাদ। লাইন না দিয়ে সংখ্যাও দেওয়া যায়: <code>passed=56 failed=0</code>।</p>
<h4>terminal, tree, dbtable</h4>
{c('''<?! terminal title="servicehub" ?>
$ dotnet test
Passed! - Failed: 0, Passed: 56
<?!/ terminal ?>

<?! tree title="ServiceHub" ?>
src/
  Api/
    Program.cs  # একটা মন্তব্য
  * Domain/     # তারকা দিলে লাইনটা হাইলাইট হয়
<?!/ tree ?>

<?! dbtable Bookings note="one row per slot" ?>
Id int pk
SlotId int fk Slots unique
Status text # Pending, Confirmed
<?!/ dbtable ?>''')}
{table(["ব্লক", "কাজ", "প্রধান অপশন"], [
    [i("http"), "কাঁচা request আর response পাশাপাশি", "<code>@ request</code>, <code>@ response</code>"],
    [i("diff"), "আগে/পরে পাশাপাশি, বা +/- লাইন", "<code>@ before</code>, <code>@ after</code>, <code>lang</code>, <code>title</code>"],
    [i("bench"), "সংখ্যার বার চার্ট; লাইন: <code>লেবেল | মান | নোট</code>", "<code>unit</code>, <code>better=\"lower\"</code>"],
    [i("error"), "এররটা আগে, তারপর <code>@ what it meant</code>, <code>@ the fix</code>", "<code>title</code>"],
    [i("commit"), "একটা commit", "<code>hash</code>, <code>branch</code>, <code>date</code>, <code>add</code>, <code>del</code>, <code>url</code>"],
    [i("adr"), "সিদ্ধান্তের রেকর্ড", "<code>id</code>, <code>title</code>, <code>status</code>, <code>date</code>"],
    [i("browser") + ", " + i("spec") + ", " + i("folder") + ", " + i("poster") + ", " + i("lab") + ", " + i("paperpage"), "প্রজেক্ট পাতার বস্তুগুলো, পোস্টেও", "BLOCKS.md দেখুন"],
])}

<h3>৭.২ গবেষণা আর AI</h3>
{c('''<?! results better="higher" baseline="mBERT" caption="Test set, 3 runs" ?>
| Model | F1 | Acc |
| mBERT | 0.81 | 0.84 |
| Ours | 0.87 | 0.88 |
<?!/ results ?>

<?! confusion labels="positive; neutral; negative" ?>
50 3 1
4 41 6
0 5 47
<?!/ confusion ?>

লস কমছে: <?! sparkline values="2.1, 1.4, 0.9, 0.7" label="loss" /?>''')}
<p>আরও: <code>model</code> (মডেল কার্ড), <code>chat</code> (মডেলের সাথে কথোপকথন: <code>@ me</code> ডানে), <code>prompt</code> (কপি বোতামসহ প্রম্পট: <code>@ system</code>, <code>@ user</code>), <code>hypothesis</code> (ধারণা আর ফলাফল, <code>verdict="right|wrong|mixed"</code>)।</p>

<h3>৭.৩ লেখা আর গল্প</h3>
{c('''<?! tldr ?>
- এক লাইনে মূল কথা
- আরেকটা মূল কথা
<?!/ tldr ?>

<?! steps ?>
@ [x] Install PostgreSQL
@ Create the database
<?!/ steps ?>

<?! proscons ?>
@ EF Core
দ্রুত শুরু করা যায়।
@ Dapper
প্রতিটা কোয়েরি নিজের হাতে।
<?!/ proscons ?>

<?! receipt title="What the trip cost" date="Aug 2026" ?>
Bus: 1,800
Boat: 600
Total: 2,400
<?!/ receipt ?>

<?! flashcard q="N+1 কী?" ?>
একটা তালিকার প্রতিটা জিনিসের জন্য আলাদা কোয়েরি।
<?!/ flashcard ?>''')}
{table(["ব্লক", "কাজ"], [
    [i("timeline"), "<code>@ কখন | কী</code>, নিচে বিস্তারিত"],
    [i("stats"), "বড় সংখ্যা; লাইন: <code>মান | লেবেল | নোট</code>"],
    [i("phone"), "ফোনের ফ্রেমে স্ক্রিনশট; <code>image</code>, <code>alt</code> (আবশ্যিক), <code>caption</code>"],
    [i("glossary"), "<code>শব্দ: অর্থ</code>; ইংরেজি শব্দ বাংলায় বোঝাতে"],
    [i("ticket"), "বাগের রিপোর্ট: <code>@ symptom</code>, <code>@ cause</code>, <code>@ fix</code>, <code>@ lesson</code>"],
    [i("messages"), "চ্যাট অ্যাপের থ্রেড: <code>@ me 10:42</code> ডানে, অন্য নাম বামে"],
    [i("keys"), "কিবোর্ডের বোতাম: <code>&lt;?! keys Ctrl+Shift+P /?&gt;</code>"],
    [i("quote"), "বড় উদ্ধৃতি; <code>by</code>, <code>source</code>, <code>link</code>"],
])}

<h3>৭.৪ লেখার মাঝে ভাগ করার লাইন: divider</h3>
<p>লেখার দুই অংশের মাঝে একটা লাইন। Markdown-এর সাধারণ <code>---</code> দিলে ✻ ✻ ✻ আসে; অন্য চেহারা চাইলে <code>divider</code> দিন। চেহারার নাম না দিলে <code>stars</code>; ভুল নাম দিলেও <code>stars</code>। <code>label</code>-এ লেখা না দিলে সেটা <code>fade</code> হয়ে যায়।</p>
{c('''<?! divider wave /?>
<?! divider label "পরের দিন" /?>''')}
{DIVIDER_DEMOS}
{box("tip", "কোনটা কখন", "<p>ট্যুরের দিন বদলাতে <code>label</code> (“পরের দিন”, “ফেরার পথে”), এক জায়গা থেকে আরেক জায়গায় যেতে <code>trail</code>, প্রবন্ধে নরম বিরতিতে <code>fade</code> বা <code>fleuron</code>, মজার লেখায় <code>scissors</code> বা <code>torn</code>।</p>")}
"""

# ---------------------------------------------------------------- 8
BODY += f"""
<h2 id="media">৮. মিডিয়া কার্ড, সোশ্যাল পোস্ট আর এমবেড</h2>

<h3>৮.১ মিডিয়া কার্ড</h3>
<p>সিনেমা, বই, গান … প্রতিটা কার্ডে একটা ছবি দেওয়া যায় (<code>poster</code>, <code>cover</code>, <code>photo</code> বা <code>icon</code>)। না দিলে শিরোনাম থেকে নিজেই একটা কভার আঁকে। ভেতরের লেখা আপনার মন্তব্য। <code>rating</code>-এ <code>4/5</code>, <code>4.5</code> বা <code>8/10</code>: সবসময় পাঁচ তারায় দেখায়।</p>
{c('''<?! movie title="Arrival" year=2016 director="Denis Villeneuve" runtime="116 min" genre="Sci-fi" rating="4.5/5" watched="Mar 2026" ?>
যা মনে থেকে গেছে।
<?!/ movie ?>

<?! book title="Clean Code" author="Robert C. Martin" pages=464 status="reading" progress=40 ?>
নাম দেওয়ার অধ্যায়টা বারবার পড়ি।
<?!/ book ?>''')}
{table(["ব্লক", "কী", "অপশন"], [
    [i("movie"), "সিনেমা, সিরিজ, ডকুমেন্টারি", "title year kind director cast runtime seasons genre poster rating watched link"],
    [i("book"), "বই", "title author year pages cover status (reading, read, want, dropped) progress rating link"],
    [i("album"), "গান/অ্যালবাম", "title artist year genre cover track link"],
    [i("podcast"), "পডকাস্ট পর্ব", "show episode host length date cover link"],
    [i("place"), "পোস্টকার্ড", "name where date photo alt map"],
    [i("certificate"), "কোর্স বা পুরস্কার", "title issuer date id link kind to"],
    [i("event"), "হ্যাকাথন, টক, মিটআপ", "name date place role result kind link"],
    [i("app"), "একটা অ্যাপ", "name platform category icon link price"],
    [i("game"), "গেম", "title year studio platform hours cover rating link"],
])}

<h3>৮.২ সোশ্যাল পোস্ট আর কমেন্ট</h3>
<p>স্থির ছবি হিসেবে আঁকা, কোনো নেটওয়ার্ক থেকে কিছু লোড হয় না। অন্যের পোস্ট দেখালে শুধু পাবলিক পোস্ট বা অনুমতি নিয়ে, আর <code>link</code> দিয়ে মূলটার লিংক দিন।</p>
{c('''<?! social platform="linkedin" name="S M Hasib Hasnain" role="Backend developer" date="4 Mar 2026" likes=120 comments=8 link="https://..." ?>
পোস্টের লেখা, Markdown-এ।
<?!/ social ?>

<?! comments platform="youtube" title="3 comments" ?>
@ A Reader | 2 days ago | 34 | pinned
দারুণ ব্যাখ্যা।
@ > S M Hasib Hasnain | 1 day ago | 5 | author
ধন্যবাদ!
<?!/ comments ?>''')}
<p><code>platform</code>: x, threads, bluesky, mastodon, facebook, linkedin, reddit, instagram। কমেন্টে: youtube, reddit, github, hackernews, facebook, stackoverflow, devto, discord, blog। <code>&gt;</code> মানে উত্তর, <code>&gt;&gt;</code> উত্তরের উত্তর। ফ্ল্যাগ: <code>author</code>, <code>pinned</code>, <code>accepted</code>। বড় সংখ্যা নিজেই ছোট হয়: 9800 দেখায় 9.8K।</p>

<h3>৮.৩ এমবেড: ভিডিও, গান, ম্যাপ</h3>
<p>এগুলো পাঠক “play” চাপার আগে কিছুই লোড করে না, তাই পাতা দ্রুত থাকে আর ট্র্যাকিং হয় না।</p>
{table(["ব্লক", "উদাহরণ"], [
    [i("yt"), i('<?! yt aircAruvnKk title="But what is a neural network?" start=60 /?>')],
    [i("spotify"), i('<?! spotify https://open.spotify.com/track/... title="..." artist="..." /?>')],
    [i("map"), i('<?! map q="Nilgiri, Bandarban" /?>') + " বা " + i("<?! map lat=21.92 lon=92.33 zoom=13 /?>")],
    [i("pen"), i('<?! pen user="name" id="abcdef" /?>')],
    [i("figma"), i("<?! figma https://www.figma.com/file/... /?>")],
    [i("frame"), i('<?! frame src="https://..." title="Live demo" ratio="4 / 3" /?>')],
])}
<p>নিজের সাইট থেকে সাথে সাথে লোড হয়: <code>video</code> (<code>loop="true"</code> দিলে শব্দহীন ঘুরতে থাকা স্ক্রিন রেকর্ডিং), <code>audio</code> (ক্যাসেটের মতো আঁকা), <code>pdf</code> (ডাউনলোড বোতামসহ)। লেখা হাতে দেওয়া কার্ড: <code>repo</code> (GitHub রিপো) আর <code>linkcard</code> (লিংকের প্রিভিউ)।</p>
{c('''<?! video /assets/demo.mp4 poster="/assets/demo.jpg" caption="Booking in 20 seconds" /?>
<?! repo SMHasibHasnain/servicehub-bd lang="C#" stars=12 topics="aspnetcore; postgresql" ?>
Marketplace API for local services in Bangladesh.
<?!/ repo ?>''')}
"""

# ---------------------------------------------------------------- 9
BODY += f"""
<h2 id="projects">৯. প্রজেক্ট আর কেস স্টাডি</h2>
<p class="lede">প্রতিটা <code>input/work/&lt;নাম&gt;.md</code> ফাইল একটা প্রজেক্ট: /work পাতায় তার কার্ড, আর নিজের একটা কেস স্টাডি পাতা। ধরনগুলোর তালিকা <code>data/project-types.yml</code>-এ; নতুন ধরন যোগ করার নিয়ম অধ্যায় ১০.১০-এ।</p>

{step(1, "<p><strong>ধরন বাছুন।</strong> প্রতিটা ধরনের চেহারা আলাদা:</p>" + table(["Type", "দেখতে", "কোন কাজের জন্য"], [
    [i("backend"), "ব্লুপ্রিন্ট স্পেক শিট", "API, সার্ভার"],
    [i("webapp"), "ব্রাউজারের জানালা, স্ক্রিনশটসহ", "লাইভ ওয়েব অ্যাপ"],
    [i("client"), "ম্যানিলা ক্লায়েন্ট ফাইল", "ক্লায়েন্টের কাজ"],
    [i("tool"), "টার্মিনাল", "CLI টুল, লাইব্রেরি"],
    [i("creative"), "সিনেমার পোস্টার", "শর্ট ফিল্ম, ডিজাইন"],
    [i("lab"), "গ্রাফ পেপারে ল্যাব নোট", "এক্সপেরিমেন্ট"],
    [i("research"), "গবেষণাপত্রের প্রথম পাতা", "পেপার, থিসিস"],
]))}
{step(2, "<p><strong>ফাইল লিখুন।</strong></p>" + c('''---
Title: ServiceHub BD
Type: backend
Context: "Solo, in progress"
Year: 2026
Summary: "A marketplace API for local services in Bangladesh, tested against a real PostgreSQL."
Highlights:
  - Designed the booking flow so a slot can never be booked twice
  - 56 integration tests against a throwaway PostgreSQL
Stack: [ASP.NET Core, EF Core, PostgreSQL, xUnit]
Facts: ["Role: Everything", "Tests: 56 of 56 pass"]
Github: https://github.com/SMHasibHasnain/servicehub-bd
Proof: "56/56 tests passing"
ProofLink: https://github.com/SMHasibHasnain/servicehub-bd/actions
Featured: true
Order: 1
---
এখানে কেস স্টাডির লেখা, সাধারণ Markdown আর ব্লকসহ।''', "input/work/servicehub-bd.md"))}
{step(3, "<p><strong>কার্ডে স্ক্রিনশট দিন</strong> (ঐচ্ছিক): <code>Images: [/assets/work/servicehub.webp, /assets/work/servicehub-2.webp]</code>। /work পাতার কার্ডে একটা ফ্রেমে দেখায়; একাধিক হলে কার্সর রাখলে একটার পর একটা সরে। ফোনের জন্য পাশে একই নামে <code>-640.webp</code> একটা ছোট কপি রাখুন (<code>servicehub-640.webp</code>)। বর্ণনা: <code>ImageAlts: [\"...\", \"...\"]</code>, না দিলে “নাম, screenshot”।</p>")}
{step(4, "<p><strong>ধরন অনুযায়ী বাড়তি জিনিস দিন:</strong> <code>webapp</code>-এ <code>Live</code> আর <code>Cover: /assets/work/&lt;নাম&gt;.png</code>; <code>tool</code>-এ <code>Command: \"dotnet tool install -g foo\"</code>; <code>client</code> বা <code>creative</code>-এ <code>Quote</code> আর <code>QuoteBy</code>।</p>")}
{step(5, "<p><strong>গবেষণা হলে</strong> পেপারের তথ্য দিন: <code>Venue</code>, <code>Status</code> (in-progress, under-review, accepted, published, preprint), <code>Abstract</code>, <code>Pdf</code>, <code>Arxiv</code>, <code>Doi</code>, <code>Code</code>, <code>Dataset</code>, <code>Bibtex</code>। BibTeX দিলে “Cite this” অংশ আসে, কপি বোতামসহ।</p>")}
{table(["চাবি", "কাজ"], [
    [i("Featured: true"), "হোম পেজে দেখায়"],
    [i("Order"), "ছোট সংখ্যা আগে"],
    [i("Proof") + " + " + i("ProofLink"), "সবুজ টিক দেওয়া প্রমাণ (টেস্ট পাস, লাইভ সাইট)"],
    [i("SummaryBn") + ", " + i("ContextBn") + ", " + i("ProofBn") + ", " + i("HighlightsBn"), "বাংলা /bn/work পাতার জন্য বাংলা লেখা"],
    [i("Draft: true"), "লুকিয়ে রাখে"],
])}
<p>প্রজেক্টে কাজের ডায়েরি যোগ করতে পোস্টে <code>Project: servicehub-bd</code> দিন (অধ্যায় ৩.৬)।</p>
{box("note", "/work পাতার যোগাযোগ ফর্ম", "<p>/work-এর নিচে একটা মেসেজ ফর্ম আছে। <code>data/profile.yml</code>-এ <code>contactFormKey</code>-এ Web3Forms-এর key (web3forms.com থেকে বিনা খরচে) দিলে মেসেজ সরাসরি ইমেইলে আসে। key-টা ইচ্ছে করেই পাবলিক: এটা দিয়ে শুধু আপনাকে মেইল পাঠানো যায়। খালি রাখলে ফর্মটা পাঠকের নিজের ইমেইল অ্যাপ খোলে। একই কার্ডে <code>whatsapp</code>, <code>facebook</code>: খালি রাখলে লুকায়।</p>")}
"""

# ---------------------------------------------------------------- 10
BODY += f"""
<h2 id="customize">১০. পুরো সাইট নিজের মতো সাজানো</h2>
<p class="lede">কোড না ছুঁয়েই সাইটের প্রায় সব কিছু বদলানো যায়। প্রতিটা ফাইলের উপরে মন্তব্যে নিয়ম লেখা আছে।</p>

<h3>১০.১ আপনার পরিচয়: data/profile.yml</h3>
<p>নাম, ছোট নাম, বাংলা নাম, ভূমিকা, শহর, ইমেইল, ফোন, GitHub, LinkedIn, সিভি, ছবি, হেডলাইন, পরিচয়, স্ট্যাক, /work পাতার কোড কার্ডের তথ্য। নিচের <code>bn:</code> অংশে বাংলা পাতার জন্য বাংলা লেখা; কোনোটা বাদ দিলে ইংরেজিটা বসে।</p>
{c('''name: S M Hasib Hasnain
shortName: Hasib
wordmark: hasib          #! হেডারের লোগোর শব্দ
available: true          #! false দিলে "কাজের জন্য প্রস্তুত" সরে যায়
scholar: ""              #! খালি থাকলে সাইটে দেখায় না
bn:
  shortName: হাসিব''')}
{box("note", "লোগোর শব্দ বদলালে", "<p><code>wordmark</code> বদলে <code>python3 tools/make-logo.py</code> চালান। এটা হেডারের লোগো নতুন করে আঁকে আর CSS-এর মাপ ঠিক করে দেয়।</p>")}

<h3>১০.২ ডোমেইন আর সাইটের নাম: settings.yml</h3>
<p><code>Host</code> বদলালে সব লিংক, sitemap, robots.txt, শেয়ার কার্ড নতুন ডোমেইন নেয়। এখানে ফোনে ফুটারের ভাষার লিংক আর “উপরে ফিরুন” দেখাবে কিনা তার সুইচও আছে।</p>
<p><code>Pwa: true</code> (ডিফল্ট): সাইটটা ফোনে অ্যাপের মতো ইনস্টল করা যায় আর একবার পড়া পাতা ইন্টারনেট ছাড়াও খোলে। বন্ধ করতে <code>false</code>। অফলাইন পাতার লেখা strings ফাইলের <code>offline.*</code> চাবিতে, অ্যাপের আইকন <code>input/_favicon.svg</code>।</p>

<h3>১০.৩ সাইটের সব লেখা: data/strings/en.yml আর bn.yml</h3>
<p>প্রতিটা বোতাম, শিরোনাম, খালি তালিকার বার্তা, মাসের নাম, ছবির ফ্রেমের লেখা, শেয়ার কার্ডের শব্দ। প্রতিটা লাইন <code>চাবি: "লেখা"</code>।</p>
{c('''endmark: "পড়ার জন্য ধন্যবাদ।"
door.projects: "{n}টা প্রজেক্ট, কেস স্টাডিসহ"
og.posts: "{n} posts"
og.posts.one: "{n} post"''')}
<ul>
  <li><code>{{n}}</code>, <code>{{name}}</code>-এর মতো বন্ধনীর শব্দ সাইট নিজে ভরে দেয়; এগুলো রেখে দিন।</li>
  <li><code>.one</code> দিয়ে শেষ হওয়া চাবি সংখ্যা ১ হলে ব্যবহার হয় (“1 post”, “2 posts”)।</li>
  <li>লেখা সবসময় ডাবল কোটে। ভেতরে কোট লাগলে <code>\\"</code> লিখুন।</li>
</ul>
<p>ছবির গল্পের নতুন লেখাগুলোর চাবি: <code>moments.count</code> (“৭টি মুহূর্ত”), <code>moments.aria</code> (“এই গল্পের মুহূর্তগুলো”), <code>pinned.hand</code> (“মনে রাখার মতো”), <code>pinned.show</code>, <code>pinned.hide</code>, <code>pinned.more</code>, <code>pinned.close</code>, <code>pinned.no</code> (“নং ০১”)।</p>
{box("warn", "দুই ফাইলে একই চাবি", "<p>en.yml-এ কোনো চাবি যোগ করলে bn.yml-এও করতে হবে (আর উল্টোটা)। না করলে বিল্ড থেমে যাবে আর কোন চাবি নেই সেটা বলে দেবে।</p>")}

<h3>১০.৪ রং আর ফন্ট: data/theme.yml</h3>
{c('''colors:
  light:
    paper: "#faf6ee"     #! পাতার রং
    pen: "#2652b8"       #! লিংক
    project-webapp: "#3b7d6e"
  dark:
    paper: "#1c1a17"
    pen: "#93b2ff"
    project-webapp: "#7cc4b3"
css: ".hello h1 { letter-spacing: -0.03em; }"''')}
<ul>
  <li><code>light</code> আর <code>dark</code>-এ একই নামগুলো থাকতে হবে।</li>
  <li><code>var(--ink)</code> লিখলে অন্য রঙটাই ব্যবহার হয়।</li>
  <li><code>social</code> অংশে শেয়ার কার্ডের রং আর ফন্ট; সেখানে শুধু <code>#rrggbb</code> চলে।</li>
  <li><code>css</code>-এ যেকোনো বাড়তি CSS লেখা যায়: অন্য সব বদলানোর পথ।</li>
  <li>ফন্ট বদলাতে <code>fonts.download</code> বদলে <code>fonts.version</code> বাড়ান, তারপর <code>python3 tools/fetch-fonts.py</code> চালান।</li>
</ul>

<h3>১০.৫ উপরের ট্যাব: data/nav.yml</h3>
{c('''tabs:
  - { key: tech, link: /tech/, label: sec.tech, icon: "#d-terminal" }
  - { key: work, link: /work/, label: work, icon: "#d-briefcase", separator: true }
  - { key: about, link: /about, label: about, icon: "#d-user", also: [now, uses, colophon] }''')}
<p><code>label</code> হলো strings ফাইলের চাবি (তাই দুই ভাষায় চলে)। <code>also</code>-তে যে পাতাগুলো এই ট্যাবের অংশ। বাংলা পাতায় লিংকের সামনে <code>/bn</code> নিজে বসে।</p>

<h3>১০.৬ ফুটার: data/footer.yml</h3>
{c('''columns:
  - heading: f.elsewhere
    icons: true
    links:
      - { text: GitHub, link: "{github}", icon: "#b-github", rel: me }
      - { research: true }
      - { label: f.uses, link: /uses, only: en }
      - { label: f.feeds, link: /feeds, bn: /bn/feed.xml }''')}
{table(["অপশন", "কাজ"], [
    [i("label") + " / " + i("text"), "strings-এর চাবি (দুই ভাষায়), বা হুবহু লেখা"],
    [i("{github}"), "profile.yml-এর যেকোনো ঘর; ঘরটা খালি হলে লিংকটাই লুকায়"],
    [i("only: en"), "শুধু ইংরেজি পাতায়"],
    [i("bn:"), "বাংলা পাতার জন্য আলাদা লিংক"],
    [i("shared: true"), "দুই ভাষায় একই লিংক (/bn যোগ হয় না)"],
    [i("research: true"), "Scholar, ORCID, Hugging Face (profile.yml-এ যেগুলো ভরা)"],
])}

<h3>১০.৭ হোম পেজ: data/home.yml</h3>
{c('''show: [hello, doors, writing, otherLanguage, seriesAndNow, projects]
latest: { tech: 5, life: 4 }
series: 3''')}
{c('''proof:
  show: true             #! ডিফল্ট false: পরিচয়ের নিচে প্রমাণের লাইন বন্ধ
  items: [56 integration tests on a real PostgreSQL, 200+ tech articles in Bangla]
  itemsBn: [আসল PostgreSQL-এ ৫৬টা ইন্টিগ্রেশন টেস্ট, বাংলায় ২০০+ টেক আর্টিকেল]''')}
<p><code>proof</code>: হোম পেজের পরিচয়ের নিচে ছোট এক লাইন প্রমাণ, এমন তথ্য যা শুধু আপনার। </p>
<p>কোনো অংশ বাদ দিলে লুকায়, জায়গা বদলালে ক্রম বদলায়। অংশগুলো: <code>hello</code> (শুভেচ্ছা আর ছবি), <code>doors</code> (দুটো কার্ড), <code>writing</code> (সাম্প্রতিক লেখা), <code>otherLanguage</code> (অন্য ভাষার লেখার ফিতা), <code>seriesAndNow</code> (সিরিজ আর /now নোট), <code>projects</code>।</p>

<h3>১০.৮ বাকি ডেটা ফাইল</h3>
{table(["ফাইল", "কী", "উদাহরণ"], [
    [i("topics.yml"), "প্রতিটা বিভাগের বিষয়", i('- { key: books, name: Books, nameBn: বই, icon: "#d-book", about: "..." }')],
    [i("series.yml"), "সিরিজের বিবরণ, আইকন বা কভার", i("- name: Auth from scratch") + "<br>" + i("  about: ...")],
    [i("icons.yml"), "ট্যাগ থেকে আইকন", i("postgres: postgresql.svg")],
    [i("now.yml"), "/now পাতা আর হোমের স্টিকি নোট", i("updated: 2026-11-29")],
    [i("skills.yml"), "/work-এর স্কিলের দল", i("- { name: C#, icon: csharp.svg }")],
    [i("practice.yml"), "প্র্যাকটিস রিপোর তালিকা; <code>show: false</code> দিলে /work-এ লুকায়", i("- name: ...") + "<br>" + i("  url: ...")],
])}

<h3>১০.৯ নতুন বিভাগ যোগ করা (যেমন “notes”)</h3>
<p>tech আর life-এর পাশে তৃতীয় একটা বিভাগ চাইলে কোড লাগে না। এই পাঁচটা ধাপ মানলেই বিভাগের পাতা, বিষয়ের পাতা, ফিড, উপরের ট্যাব, হোমের অংশ, রং আর শেয়ার কার্ড সব তৈরি হয়।</p>
{step(1, "<p><code>data/sections.yml</code>-এ একটা লাইন যোগ করুন, আর <code>data/theme.yml</code>-এ একই নামের একটা রং (light আর dark দুই জায়গায়):</p>" + c('''#! data/sections.yml
  - { key: notes, kind: essay, numbered: false, icon: "#d-pencil", tint: true }

#! data/theme.yml, colors.light এবং colors.dark দুটোতেই
    notes: "#6b4fa0"'''))}
{step(2, "<p><code>input/life/</code> ফোল্ডারটা <code>input/notes/</code> নামে কপি করুন (ভেতরের .md পোস্টগুলো বাদে), আর <code>input/bn/life/</code> কপি করুন <code>input/bn/notes/</code> নামে। দুই কপির <code>_directory.yml</code>-এ <code>Category</code> আর <code>Section</code> বদলে <code>notes</code> লিখুন। <code>index.cshtml</code> আর <code>topics.cshtml</code> যেমন আছে তেমন থাকবে।</p>")}
{step(3, "<p><code>input/feeds/life.yml</code> কপি করে <code>input/feeds/notes.yml</code> বানান, ভেতরে life বদলে notes লিখুন।</p>")}
{step(4, "<p><code>data/topics.yml</code>-এ <code>notes:</code>-এর বিষয়গুলো লিখুন, <code>data/nav.yml</code>-এ একটা ট্যাব (<code>color: notes</code>), দরকার হলে <code>data/footer.yml</code>-এ লিংক।</p>")}
{step(5, "<p>বিল্ড চালান। বিল্ড থেমে একবারে বলে দেবে কোন কোন লেখার চাবি লাগবে (<code>sec.notes</code>, <code>latest.notes</code> … মোট ১১টা)। চাবিগুলো দুই strings ফাইলেই যোগ করে আবার বিল্ড করুন।</p>")}
{table(["sections.yml-এর অপশন", "কাজ"], [
    [i("kind"), "পোস্টের ধরন, ফোল্ডারের _directory.yml-এর <code>Kind</code>-এর সাথে মিল রেখে: article বা essay"],
    [i("numbered"), "পোস্টের শিরোনামে ১, ১.১, ২ নম্বর"],
    [i("icon"), "ট্যাগ বা বিষয় থেকে আইকন না পেলে পোস্টের স্টিকার"],
    [i("tagIcons"), "ট্যাগ থেকে আইকন নেবে কিনা (data/icons.yml)"],
    [i("tint"), "স্টিকারে বিভাগের রঙের হালকা আভা"],
    [i("links"), "এই বিভাগের পাতায় লিংক নীলের বদলে বিভাগের রঙে"],
    [i("handColor"), "বিভাগের পাতার হাতের লেখাটা বিভাগের রঙে"],
    [i("warmCard"), "শেয়ার কার্ডে উষ্ণ কাগজ আর লাল টেপ"],
])}

<h3>১০.১০ নতুন প্রজেক্টের ধরন</h3>
{step(1, "<p><code>data/project-types.yml</code>-এ যোগ করুন। <code>look</code> বলে দেয় কোন তৈরি চেহারা পরবে (backend, webapp, client, tool, creative, lab, research):</p>" + c('''  - { key: mobile, icon: "#i-out", look: webapp }'''))}
{step(2, "<p><code>data/theme.yml</code>-এ রং দিন: <code>project-mobile</code>, light আর dark দুটোতেই।</p>")}
{step(3, "<p>দুই strings ফাইলে নাম আর হাতের লেখা দিন: <code>ptype.mobile</code> আর <code>ptype.mobile.hand</code>। এরপর প্রজেক্টে <code>Type: mobile</code> লিখলেই হবে।</p>")}

{box("note", "কোড লাগবে কোথায়", "<p>শুধু তিন জায়গায়: পাতার কোনো অংশের HTML গঠন (<code>input/_partials/</code>), প্রজেক্ট কার্ড বা ছবির ফ্রেমের একদম নতুন চেহারা, আর নতুন তৈরি ব্লক (<code>src/Blocks/</code>)। ইংরেজিতে সংক্ষিপ্ত তালিকা আছে প্রজেক্টের <code>CUSTOMIZE.md</code>-এ।</p>")}
"""

# ---------------------------------------------------------------- 11
BODY += f"""
<h2 id="errors">১১. বিল্ড থেমে গেলে</h2>
<p class="lede">ভুল কিছু থাকলে সাইট চুপচাপ ভাঙা পাতা বানায় না, থেমে যায় আর বলে দেয় কোথায়। টার্মিনালে <code>[CRIT]</code> বা <code>[ERRO]</code> লাইনটা পড়ুন।</p>
{table(["বার্তায় যা লেখা", "মানে", "যা করবেন"], [
    [i("Interface text is out of step"), "en.yml আর bn.yml-এ চাবি মিলছে না", "বার্তায় বলা চাবিটা অন্য ফাইলে যোগ করুন"],
    [i('Interface text "x" is not in ...'), "টেমপ্লেট এমন চাবি চাইছে যেটা নেই", "দুই ফাইলেই চাবিটা যোগ করুন"],
    [i("Add these keys to every file in data/strings/"), "নতুন বিভাগ, প্রজেক্ট ধরন বা ট্যাবের লেখা নেই", "তালিকার সব চাবি দুই ফাইলে যোগ করুন"],
    [i('needs a colour "x" in data/theme.yml'), "বিভাগ, ধরন বা ট্যাবের রং নেই", "theme.yml-এর light আর dark-এ রংটা দিন"],
    [i('photo "x" needs alt text'), "ছবির বর্ণনা নেই", i('alt="..."') + " বা <code>ফাইল | বর্ণনা</code> দিন"],
    [i("can't use frame=") , "এই লেআউটে এই ফ্রেম চলে না", "৬.৫-এর তালিকা থেকে অন্য ফ্রেম নিন"],
    [i("takes 2 to 6 photos"), "ছবির সংখ্যা ভুল", "ছবি কমান বা বাড়ান"],
    [i("too wide to sit beside the text"), "boarding-pass/postcard পাশে", "<code>side</code> সরান বা অন্য ফ্রেম নিন"],
    [i("data/nav.yml, line 13: Property 'x' not found"), "YAML-এ চাবির বানান ভুল", "সেই লাইনে বানান ঠিক করুন"],
    [i("colors.dark has no ..."), "light আর dark-এ রঙের নাম মিলছে না", "দুই জায়গায় একই নাম দিন"],
    [i("data/home.yml shows ..."), "home.yml-এ অচেনা অংশের নাম", "১০.৭-এর নামগুলো ব্যবহার করুন"],
    [i("profile.yml has no field"), "লিংকে ভুল {ঘর}", "profile.yml-এর আসল ঘরের নাম দিন"],
    [i("Could not find file '.../cache/razor/....dll'"), "দুটো বিল্ড একসাথে চলেছে (যেমন <code>preview</code> চলার সময় আরেকটা <code>dotnet run</code>), Razor-এর ক্যাশ নষ্ট", "সব বিল্ড থামান, <code>rm -rf cache/razor cache/razorcache.json</code>, তারপর একটা বিল্ড চালান"],
])}
{box("warn", "একসাথে দুটো বিল্ড নয়", "<p><code>preview</code> চলার সময় আরেক টার্মিনালে <code>dotnet run</code> চালাবেন না: দুটো একই <code>cache/</code> ফোল্ডারে লেখে আর একে অপরের ফাইল নষ্ট করে। প্রকাশের আগে শেষ বিল্ড দিতে আগে <code>preview</code> থামান (Ctrl+C)। <code>preview</code> ফাইল বদলানো আর না ধরলে সেটাও থামিয়ে আবার চালান।</p>")}
{box("tip", "সন্দেহ হলে", "<p>শেষে যে ফাইল বদলেছেন সেখানে ফিরে যান। YAML-এ ফাঁকা জায়গা (indent) আর কোলন <code>:</code>-এর পরের ফাঁকাটা প্রায়ই ভুলের কারণ।</p>")}
"""

# ---------------------------------------------------------------- 12
BODY += f"""
<h2 id="checklist">১২. প্রকাশের আগে চেকলিস্ট</h2>
<p class="lede">প্রতিটা পোস্ট push করার আগে একবার মিলিয়ে নিন।</p>
<ul class="check">
  <li>ফাইল ঠিক ফোল্ডারে (বিভাগ আর ভাষা অনুযায়ী), নাম ছোট হাতের ইংরেজি আর হাইফেনে।</li>
  <li><code>Title</code> আর এক-দুই বাক্যের <code>Description</code> আছে।</li>
  <li><code>Published</code> আজকের বা আগের তারিখ; <code>Draft: true</code> মুছে দিয়েছেন।</li>
  <li><code>Topic</code> topics.yml-এর একটা চাবি; ট্যাগগুলো ঠিক।</li>
  <li>প্রতিটা ছবির alt লেখা আছে, নাম ছবির বিষয় অনুযায়ী, ছবি ছোট করা।</li>
  <li>ছবির গল্পে <code>CoverPhoto</code> ঠিক করেছেন (আড়াআড়ি, অন্তত ২৪০০ পিক্সেল), <code>Place</code> আর প্রতিটা <code>moment</code>-এর <code>place</code> সঠিক।</li>
  <li>ছবিতে অন্য কেউ থাকলে তার অনুমতি নিয়েছেন।</li>
  <li>অনুবাদ হলে দুই ফাইলে একই <code>Translation</code>, অনুবাদেরটায় <code>TranslatedFrom</code>।</li>
  <li>সিরিজ হলে নাম হুবহু এক, <code>SeriesPart</code> ঠিক।</li>
  <li><code>preview</code>-এ পাতাটা ফোনের মাপেও দেখেছেন (ব্রাউজারের ছোট জানালায়)।</li>
  <li><code>dotnet run</code> কোনো ভুল ছাড়া শেষ হয়েছে।</li>
  <li>commit করে <code>master</code>-এ push করেছেন; কয়েক মিনিট পরে লাইভ সাইটে দেখেছেন।</li>
</ul>
"""
