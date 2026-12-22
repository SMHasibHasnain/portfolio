# hasibhasnain.com

My portfolio and notebook, built with [Statiq](https://www.statiq.dev/) and C# (.NET 10).

## Commands

```bash
dotnet run                                          # build the site into output/
dotnet run -- preview                               # serve on http://localhost:5080 and rebuild on save
dotnet run -- preview --setting ShowDrafts=true     # same, with drafts visible
```

## Where things live

To change how the site looks or reads without touching code, see [CUSTOMIZE.md](CUSTOMIZE.md).
A step-by-step guide in Bangla is in [docs/guidebook/guidebook-bn.pdf](docs/guidebook/guidebook-bn.pdf).
Posts are written from the phone or laptop with the custom Obsidian plugin in
[tools/obsidian](tools/obsidian/README.md) (block picker, writing toolbar, smart paste,
slash menu, live previews, Post details form, check-and-publish); its README is the
full guide, including the phone setup with GitSync.

| What | Where |
| --- | --- |
| Profile, skills, practice repos, /now | `data/*.yml` |
| Every piece of interface text, in English and Bangla (labels, buttons, dates, month names, digits, social card words, block labels). Both files must have the same keys or the build stops | `data/strings/en.yml`, `data/strings/bn.yml` |
| Tech articles | `input/tech/*.md` |
| Life essays | `input/life/*.md` |
| Bangla posts | `input/bn/tech/`, `input/bn/life/` |
| Topics (categories) per section | `data/topics.yml` |
| Tag to icon map (post stickers) | `data/icons.yml` |
| Photos for picture stories (originals, never published as-is) | `photos/<post-file-name>/` |
| Social card generator (og:image) | `src/Og/`, `src/Pipelines/OgPipeline.cs`, fonts in `og/fonts/`. Every post, project and indexable page gets its own 1200×630 card; `Image: /path.png` in front matter overrides it |
| Projects (one file each: data, type and case study) | `input/work/<slug>.md` |
| Layouts and partials | `input/_layout.cshtml`, `input/_post.cshtml`, `input/_partials/` |
| Colours (light and dark), fonts, page widths, social card colours and fonts, extra CSS | `data/theme.yml` |
| Header tabs, footer columns and links, home page parts (order, on/off, how many posts) | `data/nav.yml`, `data/footer.yml`, `data/home.yml` |
| Writing sections (tech, life) and project types, with their looks | `data/sections.yml`, `data/project-types.yml` |
| Styles and script. `_site.css` becomes `/css/site.css` with the theme's tokens written in; `_favicon.svg` takes the theme's colours | `input/css/_site.css`, `input/css/blocks.css`, `input/js/site.js`, `input/_favicon.svg` |
| C# helpers and pipelines (JSON API, sitemap) | `src/` |
| Site settings, including the domain (`Host`, used by links, JSON-LD, sitemap, robots.txt and social cards) | `settings.yml` |
| Header logo word and social card wordmark (`wordmark` in profile; redraw with `python3 tools/make-logo.py`) | `data/profile.yml` |
| Comments under posts (giscus / GitHub Discussions; setup steps are in the file) | `data/comments.yml` |

Every front matter key a post can use is listed in `input/tech/_directory.yml`;
for projects, in `input/work/_directory.yml`.

**Comments** sit under every post (after the share buttons), powered by
[giscus](https://giscus.app) on GitHub Discussions: free, no ads or tracking,
readers sign in with GitHub, and each post's thread is one Discussion in this
repo, matched by the post's address — so renaming a post's address starts a
fresh thread. The script loads only when the reader scrolls near it, and the
theme is the site's own (`input/css/giscus-light.css` and
`giscus-dark.css`, the `data/theme.yml` colours written out for the giscus
frame, with the site's fonts loaded from the site itself; both served with
CORS headers from `vercel.json`), following light/dark. A post turns its own comments off with
`Comments: false` in the front matter (the Post details form has the toggle);
drafts and samples never show them. The one-time setup (Discussions on, the
giscus app installed, an Announcements-type category, two public ids) is written out in
`data/comments.yml`; while the ids are empty, no comment section renders.

**Project types** (`Type:`, listed in `data/project-types.yml`): `backend` (blueprint spec sheet), `webapp` (browser window),
`client` (manila client file), `tool` (terminal), `creative` (film poster), `lab` (graph-paper lab notes), `research` (a paper's first page).
Add `Project: <slug>` to any post to put it in that project's build log.
The folder decides the section and the language; English and Bangla never share a list.

Dummy content is marked `Sample: true` (and `Draft: true`, so it never ships). Remove all of it with:

```bash
grep -rl "^Sample: true" input | xargs rm
rm -r photos/sample-photo-story
```

## Photo stories

Put a post's photos in `photos/<post-file-name>/` (a translation reuses them with
`Photos: <folder>` in its front matter), then place them with shortcodes. Every photo
needs alt text: one plain sentence about what is in it. The two drafts
`input/life/sample-photo-story.md` and `sample-photo-frames.md` show everything below.

```markdown
<?! photo sajek-sunrise.jpg alt="Clouds filling the valley at sunrise" caption="5:40 am" /?>
<?! photo boat.jpg frame="postcard" alt="..." caption="Made it." place="Remakri" date="14 Aug 2026" /?>
<?! wide boat-to-remakri.jpg alt="A boat on the Sangu river" /?>

<?! pair caption="Same road, two hours apart" ?>
road-morning.jpg | The market road in the morning
road-dusk.jpg | The same road at dusk
<?!/ pair ?>

<?! grid frame="nostalgia" caption="Roll 1" ?>  (one "file | alt" per line)
<?!/ grid ?>

<?! scatter ?>                                  ("file | alt | handwritten note")
hills.jpg | Orange sky over blue hills | day one
<?!/ scatter ?>

<?! mosaic ?>   magazine grid, one or two large (2+ photos, cropped to fit)
<?! stack ?>    a pile of prints in the room of one; fans out on hover (2+)
<?! booth place="..." date="..." ?>   photo-booth strips, four to a strip (2+)
<?! collage ?>  prints taped to a scrapbook page at angles (2–6, cropped to fit)
                (all four: one "file | alt" per line, closed with <?!/ name ?>)

<?! story ?>                                    (each photo stays pinned beside its text)
@ night-bus.jpg | The night bus at the counter
Markdown for this step...
@ hills.jpg | Hills at sunrise
Markdown for the next step...
<?!/ story ?>
```

**Frames** (`frame="..."`, by name or by mood). Without one a photo stands on its own,
softly rounded. `place`, `date` and `label` fill in what each frame prints.

| Mood | Frame | Looks like | Uses |
| --- | --- | --- | --- |
| `travel` | `boarding-pass` | photo + stub with route, seat, barcode | `place="Dhaka → Bandarban"`, `date` |
| `arrival` | `postcard` | photo + message, stamp, postmark | `place`, `date` |
| `relax` | `window` | looking out of a plane window | |
| `mission` | `dossier` | case file, paperclip, red stamp | `label` = stamp |
| | `evidence` | pinned to a cork board, red string, index card | `label` = card title |
| | `classified` | top-secret file, redaction bars, case number | `label` = header |
| | `surveillance` | security-camera still: REC, CAM, timestamp | `date` = timestamp, `place` |
| `trouble` | `caution` | hazard tape across the photo | `label` = tape word |
| | `cracked` | broken glass over the photo | |
| | `glitch` | broken signal, RGB split; jumps on hover | `label` = error |
| `struggle` | `stained` | crumpled page, coffee ring | |
| `success` | `gilded` | gold museum frame, brass plaque | caption = plaque |
| `milestone` | `newspaper` | clipping, caption as headline, B&W photo | `label` = paper's name |
| | `magazine` | magazine cover, caption as cover line | `label` = title, `place` = issue |
| | `gazette` | old yellowed broadsheet, oval sepia photo | `label` = paper's name |
| `everyday` | `receipt` | thermal till receipt | `place` = shop, `label` = total |
| `peaceful` | `ambient` | the photo's own colours glow round it | |
| `calm` | `matted` | wide gallery mat | |
| `cozy` | `washi` | two strips of patterned washi tape | |
| `nostalgia` | `deckle` | old print with a scalloped edge | |
| `family` | `corners` | album photo corners | |
| `rough` | `torn` | ragged kraft-paper scrap | |

`photo` takes any of them. `wide` takes `ambient`, `gilded`, `caution`, `cracked`, `glitch`, `surveillance`, `corners`, `torn`; `pair` and
`grid` take `deckle`, `corners`; `scatter` takes `deckle` (its default) or `corners`; `story`
takes `deckle`, `corners`, `window`. `PhotoFrame: <frame or mood>` in front matter sets the
default for every `photo` in that post. Frame labels switch to Bangla on Bangla pages.

**Size** (`size="s|m|l"`): every photo gets a box of fixed height and its width follows its
shape, so nothing is cropped. `m` (the default) is about 420px tall, half the screen on a
phone; `s` is about 260px; `l` takes most of the screen. Frames shrink with their photo.
`PhotoSize: s` in front matter changes the default for that post. `pair`, `grid` and
`scatter` take `size` too (it sets their row height).

**Beside the text** (`side="left|right"`, `photo` only): the photo floats beside the
paragraphs and the text runs round it; it is `s` unless `size` says otherwise. Headings,
rules and full photos start below it. Not for `boarding-pass` or `postcard`, which are
too wide. On a phone it sits on its own line.

**Focus point** (`focus="30% 20%"`): most layouts show the whole photo, but `mosaic`,
`booth` and `collage` crop to their cells, and the `window` and `magazine` frames crop
to 4:5. The focus point — across, then down, as percentages — is the part a crop must
keep, so a face at the edge survives. The file itself is untouched. `photo`, `wide` and
`moment` take it on the tag; the row layouts take it per line, as a fourth field
(`file | alt | note | focus 30% 20%`, and `@ file | alt | focus 30% 20%` in a `story`).
In Obsidian, **Focus / crop** on a photo sets it by tapping. The same button can also
crop for real: it writes a new file (`name-crop.jpg`) beside the original, which stays
as it is, and points the post at the crop. Cover and pile photos have no focus point;
they crop from the centre.

**Caption, credit, who is in it**: `caption="..."` prints under a photo (or a moment's
photo), in the hand. `credit="Munjurul Islam"` names the photographer — it prints small
under the caption ("Photo: …", "ছবি: …" in Bangla) and becomes the photo's creator,
credit and copyright in Google's image data; without it, the author is credited.
`depicts="hasib"` says the author is in the photo, so Google Images ties it to him even
when a friend took it. Name him in the alt text too ("Hasib Hasnain beside Amiakhum").
Both work on `photo`, `wide` and `moment`, and on the row layouts (`pair`, `grid`,
`scatter`, `mosaic`, `stack`, `collage`, `booth`) and `story`, where they name the whole
row: every photo in it gets the same photographer, and `depicts` says the author is in
each of them. A `depicts` value other than `hasib` stops the build instead of being
dropped. The cover photo has its own pair in front matter: `CoverCredit: <name>` and
`CoverDepicts: hasib`.

**A post as a photo story**: front matter `CoverPhoto: <file>` picks the post's cover, any
photo in its folder, usually one of those in the text. The post page doesn't show it on top;
lists, the share card and Google use it. `CoverAlt: "..."` describes it, and can be left out
when the cover is also in the text (that photo's alt is used). `Place:` and `When:` show
under the title; `Place` is also given to Google as each photo's location.

**Photo piles**: a post with photos shows up to three of them dropped in a small pile, in
every list and on its share card (og:image), the top one captioned with `Place`. They are
the cover and then the photos in page order, or the ones named in
`PilePhotos: [a.jpg, b.jpg, c.jpg]` (the first lies on top). On the site each pile is tossed
afresh on every visit; the share card's pile falls its own way for each post and stays put.
A section's share card piles up one photo from each pinned post, then from the newest.

**A trip in moments**: tell a tour as dated entries, one photo and a few lines each, and add
a new one at the end whenever there is more to tell. Leave a blank line after each one:

```markdown
<?! moment "Night bus" date="12 Aug 2026" place="Sayedabad, Dhaka" photo="night-bus.jpg" alt="..." /?>

What happened, in a few lines.
```

Each entry is a section: the date (and `time="..."` if given), the heading, the photo with
the place printed under it, then the text. The entries take turns between four looks
(`polaroid`, `split`, `full`, `taped`) so no two in a row look alike; `look="..."` picks one.
The order they take turns in comes from the post's address, so each trip starts and runs
its own way (and both languages of a post the same way). `frame="..."` puts an entry's photo
in a frame instead of the look's own print, and the look only places it: `boarding-pass`,
`postcard`, `window`, `deckle`, `corners`, `washi`, `matted`, `torn` or `ambient` (or their
moods: `travel`, `arrival` …). Fewer than a photo can take, so no entry looks out of place.
The pass and the postcard are wide, so they take only `polaroid` or `full`, and print the
place (write it as a route, `Dhaka → Thanchi`) and the date.
On a wide screen every entry is listed in the margin (photo and heading); on a phone
they sit in a row of small cards under the description. Each links to its entry. Each entry gets a link of its own (`#night-bus`; `id="..."` sets another). The place
becomes the Google location of the photos in that entry. Lists show "5 moments" for the post,
which doesn't number its other headings.
`input/life/sample-tour-bandarban.md` (and its Bangla version) shows it all.

**A travel novel** (`Story: novel` in front matter): a long story in chapters inside an
ordinary life post — no new post type. Chapters are the `##` headings; they get a chapter
opener (the red margin line and a bigger title) and become the index in the margin (a row
of chapter pills on a phone), replacing the moment list. Reading time is shown, because a
novel is read, not just looked at. Moments still work inside it for the key scenes, and
ordinary prose carries the rest; put a scene's big photo after the scene, not before it,
so it lands as a reveal. Opening prose before the first chapter needs no heading — it is the prologue.
Just write the chapter headings (`## অধ্যায় ১ — …`): their index ids are
generated (`#chapter-1`, `#chapter-2`, …; a ভূমিকা/Prologue heading, if you
ever use one, is `#prologue`) — so there is no `{#id}` to type or look at. An
explicit `{#custom}` is still honoured if a link must never move, and the
plugin's checklist warns when an id ends up used twice.
A novel's headings are never numbered, and its reading time counts prose, not captions.

**Pinned**: `Pinned: true` puts a post on an index card at the top of its section's page
("worth keeping"), newest first: a number, its title, `When` and `Place`, and its cover (or
first photo) clipped on. The section starts folded, with a "Show N" button; the reader's choice is
remembered. Open, the first three are shown; with more, "All N →" opens every card.

- The build makes 480/960/1600/2400px WebP copies (long edge at most 2400px), turns
  phone photos the right way up and drops all EXIF, including GPS. Results are cached
  in `.img-cache/`, so only new photos cost build time.
- Only photos used on a published page are copied to the site; a draft's stay private.
- Frame text that is only decoration (stamps, mastheads, seat numbers, tape) is drawn by
  CSS from a `data-t` attribute, so it isn't read as the post's text by search engines or
  screen readers. Put real content (place, date, caption) in the shortcode's attributes.
- `ambient` and `glitch` draw with the photo itself; site.js hands them the file the
  browser already loaded, once it has, so they cost no extra download and stay lazy.
- For search: every photo is listed in sitemap.xml (`image:image`, alt text as caption)
  and in the post's JSON-LD as an `ImageObject` with its description, creator, credit
  and copyright. The portrait (`photoJpg` in `data/profile.yml`) is listed on home/about
  with both name forms as title/caption, so image search ties it to the person.
- Sitemap `lastmod` is never the build date. Posts use `Updated`/`Published`; a static
  page (home, about, work) carries its own `Updated:` in front matter — bump it by hand
  when the page's content or structured data changes, so Google/Bing recrawl it.
- File names become URLs and search engines read them: name a photo for what is in it
  (`nafakhum-waterfall-monsoon.jpg`), not `IMG_2034.jpg`. The build warns about camera names.
- Shrink originals before committing (long edge about 2400px, JPEG quality 85) so the
  repository stays small:
  `magick mogrify -auto-orient -resize '2400x2400>' -quality 85 photos/<folder>/*.jpg`

## Writing in two languages

- An English-only post goes in `tech/` or `life/`; a Bangla-only post in the same folder under `bn/`.
- For a post in both languages, give both files the same `Translation: <key>`, and add
  `TranslatedFrom: en` (or `bn`) to the one that is the translation. The pages then link to
  each other with `hreflang`, the sitemap lists both, and the translation says so.
