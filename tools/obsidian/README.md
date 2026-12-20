# hasib site: an Obsidian plugin for writing posts

Write a post from the phone or the laptop, add photos straight from the gallery, and pick frames, layouts, moments, dividers and blocks from menus, without typing shortcodes by hand.

## What it does

Open the menu with the **pen** icon in the ribbon (on a phone: the ☰ menu, or long-press in a note), or with the command palette:

| Command | What happens |
|---|---|
| New post | Asks for the language, section, kind, title, English address, description, topic and tags. Writes `input/[bn/]<section>/<address>.md` as a draft and opens it. The kind gives it a start: **Trip** (an opening, three moments, a divider and a closing), **Travel novel** (`Story: novel`: opening prose with no heading, then chapters as plain `##` headings — their `#chapter-N` link ids are generated, nothing to type — moments for the key scenes), **Book** (a book card and three headings), **Reflection** (headings and a pull quote) or **Tutorial** (tldr, steps, code and what can go wrong). |
| All photos | A pane (the **images** icon) with every photo, folder by folder. Filters show the ones no post uses, the ones without alt text and the ones that are too big. Tap a photo to see which posts use it (tap one to go to the line), rename it (the posts are changed too), make it smaller, put it in the open post, or delete it. |
| All posts | A pane (the **list** icon) with every tech and life post, drafts first. Each one shows its language, date, whether it's pinned or translated, what series it's in, and what it still needs: things to fix, no cover, unused photos, links, a description that's too short or long. **Needs work** shows only those. Tap a post to open it. |
| Series | Puts the post in a series (or makes a new one, with a line about it in `data/series.yml`) and gives it a part number, showing the parts in order. New post can also put it in one, as the next part. |
| Add photos | Asks whether they're new (from the phone) or already in the post's folder; with an empty folder it goes straight to the gallery. New ones: the gallery opens. Each photo is turned upright, shrunk to 2400 px and saved again as JPEG into `photos/<post>/`. JPEG, PNG, WebP, AVIF, BMP and GIF (first frame) are read directly; HEIC/HEIF and TIFF are converted to JPEG first (a decoder loads only then, and converting can take a few seconds). **This removes GPS and all other EXIF data.** Then you give each one an English name and alt text, and choose the layout, frame, caption, photo credit, "I am in this photo", size, side, place, date and label. Credit and depicts work on every layout; on a row they name every photo in the row. A picture of each layout and frame (from `docs/guidebook/shots`) shows what you'll get, and a live preview under the layout shows your own photos dressed that way, updating as you change the layout, frame, caption and the rest. Each photo has a **Focus / crop** button: tap the part a crop must keep (mosaic, booth, collage and the window/magazine frames crop; the focus point is written into the post as `focus="30% 20%"`, or a `| focus 30% 20%` field on a photo line, and the file is untouched), or drag a rectangle — Free, 1:1, 4:5, 4:3, 16:9 — and crop for real. A crop is a new file (`name-crop.jpg`, numbered if taken) beside the original, which stays as it is; the post points at the crop and the focus point is cleared. |
| Pasting or dropping a photo into a post | Goes through Add photos too, instead of Obsidian's `![[Pasted image]]`, which the site can't show. |
| Pasting a link or terminal output (smart paste) | In a post, a lone YouTube, Spotify, Google Maps, CodePen or Figma link becomes its block with the cursor in the title, any other lone link becomes a link card, and a link pasted over words links the words. Terminal output (`$ …` lines) becomes a terminal block and a stack trace an error block. Prose, markdown and code fences paste as they are. Turn it off in the settings ("Smart paste"). |
| Add a moment | A trip stop with a heading, date, time, place, photo, look and, if you like, a frame (a short list that suits a trip; the wide ones only offer the centred looks). The date and time come from the photo's EXIF (read before it is removed) and are written in Bangla for a Bangla post. A live preview at the bottom shows the moment as the site will draw it. **Focus / crop** works on its photo too, the same as in Add photos. |
| Add a divider line | Choose from the 12 looks. `label` asks for the words. |
| Add a block | Every block the site knows (all 61 in `BLOCKS.md`), grouped by kind, with a search box (name, what it is, or an option like `rating`) and an example of each. Tap one and it goes in at the cursor, filled with its example, cursor inside ready to type over. |
| Post details | Every front-matter property as a form, grouped (Main, Photos and icon, Series and project, Paper, Place and time, Other), each with a one-line explanation and an example. Groups with nothing set start folded, and unset properties also sit at the top as "Add a property" chips — tap one and its group unfolds onto the field. Finite choices are offered: topic and project dropdowns, the cover photo from the post's folder, chips for tags, existing series, icons and pile photos. Description has a character count (around 100–160 reads best on Google). Empty means the key is removed; only the form's keys change. Works on any post — old, draft or published. The **Comments** toggle (Other group) is on by default; turning it off writes `Comments: false`, so that one post shows no comment section on the site. |
| Choose the cover photo | Tap a photo to make it `CoverPhoto`. |
| Post structure | The whole post as cards — heading, paragraph, list, code, table, quote, divider, photo, block, moment — each with its first words and a thumbnail where it has a photo. Drag a card by its handle (the list scrolls itself near the edges), or nudge it with ↑ ↓; a search box finds a piece (dragging pauses while searching). A moment card carries everything written under it, the way the site draws it, so moments reorder whole. In a novel each `##` chapter is one card carrying its whole chapter, so a heading can never be dragged away from its prose. **Save order** rewrites the body in one step — one undo puts it back — and the front matter never moves. If the post changed while the cards were open, Save refuses instead of overwriting. |
| Show the site preview | A pane (the **eye** icon) that shows the post the way the site will, and updates as you type. It has a phone/PC width button (PC width is drawn at 1200px and scaled down to fit, even on the phone, so you can see the computer layout) and a light/dark switch. The width choice is remembered. |
| Change the shortcode under the cursor | Opens the form for whatever `<?! … ?>` is there, filled in, and saves it back in place. Photos, moments and dividers get their own forms; every other block (tldr, quote, map, terminal …) gets one with its options as fields and what's inside it as text, with Save and Delete. The **✎** button after every tag does the same, and so does tapping a live block, photo or moment in the editor. Every one of those forms has a red **Delete** away from Save: it asks first, naming what will go, and the cut is one step, so one undo brings the text back. Deleting a moment offers two choices — heading and photo only (the words under it stay as ordinary text; this one is highlighted), or the moment with all its text up to the next moment. Photo files stay in the folder unless a switch in the confirm is turned on, and a file still used elsewhere — in this post (the cover counts) or in the translation sharing the folder — can't be switched on; files that do go, go to the trash. At the top of that form, every option the block takes is written out with an example — tap one to add it, filled in — with an example of the whole shortcode and a live preview of how the block will look as you type. Tapping into "Inside it" switches to focus mode — only Back, Save and the text stay on screen, so the phone keyboard can't cover what you're typing. |
| Check the post | Lists anything that would stop the site's build, in red: a missing photo, missing alt text, a frame the layout can't take, too many photos for a collage, a shortcode the site doesn't have. Links too: Obsidian's `[[links]]`, links to `.md` files, and addresses on the site that don't exist are red; a link to a draft is yellow. A pasted `![[photo]]` gets a **Fix** button that turns it into a proper photo; a missing/short/long title or description gets **Fix** (Post details, focused on that field), a missing photo gets **Add photos**, and anything in a shortcode (no alt text, a bad frame …) gets **Open** for its ✎ form, while a bad link gets **Go** to jump to it. In yellow: no cover (with **Choose**), a description too short or too long, a link to a draft, photos in the folder the post doesn't use (with Delete, or Delete them all). **Check them** tries the links to other sites over the internet. |
| Make or open the translation | Opens the same post in the other language beside this one. If there isn't one yet, it makes it as a draft: the same front matter, the same body to translate, and `Photos:` pointing at this post's folder, so the photos aren't copied. Both get the same `Translation:` key. |
| How it looks when shared | The post's social card, and how Facebook, WhatsApp and X show the link. It uses the card from the last build (`output/og/…`) when there is one; otherwise a close likeness of it. |
| Check and publish | The same check, then removes `Draft`, then commits and pushes (turn this off in the settings). Red items have to be fixed first. |
| Publish with GitHub | Publishes this post and its photo folder straight through the GitHub API — no GitSync, no Obsidian Git. Same red-item check first, then a list of exactly which files go up (new, changed, and photos deleted from the folder) to confirm, then one commit to `master`; `Draft` is removed first. Files that already match GitHub aren't sent again, and if `master` moved in the meantime it refuses instead of overwriting. Needs the GitHub token in the settings (Contents: read and write). Only the post file and `photos/<post>/` are touched — a translation, a series file or an `Image:` under `input/assets` still needs a normal sync. |
| Pull from GitHub | Pulls the writing vault through the GitHub API — posts and site text (`input/`), `photos/`, `data/`, and the plugin itself, so plugin updates arrive too (turn hasib site off and on afterwards). Site code and `tools/` aren't touched. A confirm lists what's new and what changed (changed files here are overwritten, including one open in the editor — it's named). Files here that GitHub doesn't have are **kept**, unless the "Also delete those files" switch is turned on: one of them may be a draft that was never pushed. Everything overwritten or deleted is first backed up in `.hasib-site-backup/<date-time>/`; if a file changed on this device after the confirm list was made, the pull refuses and asks you to run it again. Only one sync (publish/pull/reset) runs at a time. Needs the GitHub token (Contents: read is enough). |
| Reset to GitHub | Makes this device exactly match GitHub's `master`: the whole repo, not just the writing folders — everything new or changed is downloaded, and every file here that GitHub doesn't have is **deleted**, wherever it is. For when a device is full of experiments and uncommitted changes. A confirm lists what's new, what will be overwritten and what will be deleted, and asks you to type `RESET`; everything overwritten or deleted is first backed up in `.hasib-site-backup/<date-time>/`, so it can be brought back by hand. Never touched: `.git`, Obsidian's settings and workspace, the plugin's settings and token (`data.json`), backups, trash, and build output (`output/`, `cache/`, `node_modules/`, `bin/`, `obj/`, the image/card caches) at any depth. The plugin's own files and `.obsidian/types.json` are the one exception inside `.obsidian/`. The plugin itself is reset too (turn hasib site off and on afterwards). Needs the GitHub token (Contents: read is enough). |
| Pull this post from GitHub | Replaces this post's file with GitHub's copy, after a confirm (local changes that aren't on GitHub are lost). Photos aren't pulled; use Pull from GitHub for those. |
| Pin or unpin, Mark as updated today | Change the front matter. |
| Commit and push | Runs the Git plugin's commit-and-sync (pull, commit, push), then shows the deploy in the status bar: building, live ✓ (tap to open the post) or failed ✗ (tap to see why on GitHub). |
| Pull the latest | Runs the Git plugin's pull. It also runs by itself when Obsidian opens (turn this off in the settings). |
| Check the deploy on GitHub | Shows the last deploy's state in the status bar. |

On the phone, a small **writing toolbar** appears at the bottom of a post while you type — heading, bold, italic, link, quote, list, divider, block and photos as taps, so Markdown symbols don't have to be typed — and hides again when the keyboard closes or you tap away. Swiping it sideways scrolls it without tapping anything. Bold/italic wrap the selection (tap again to unwrap); heading cycles ## → ### → none. Turn it off in Settings → hasib site → Writing toolbar.

At the top of a post there are three buttons: **Add photos**, **Site preview** and **Post tools** (every command, grouped). A long press in the post shows the ones used most.

In the editor, every `<?! … ?>` tag is shown as a coloured chip: green for photos, orange for moments, blue for dividers and purple for blocks. Each photo name gets a thumbnail beside it.

With **Live blocks in the editor** on (the default), in Live Preview a photo layout, moment or any block (all 61, from terminal and endpoint to movie, social and embeds) standing alone in a post is drawn as the thing itself — the site's own HTML and CSS, in the post's language and Obsidian's light/dark theme — instead of its `<?! … ?>` text. Tap a drawn block to change it (its form opens); the cursor steps over it whole, and source mode always shows the text. Embeds draw as their poster with a play button — no player loads in the editor, and video/audio don't play either; tap opens the form instead. Wide tables and terminal/code scroll sideways inside the block. Only `keys` (a shortcut inside a sentence), shortcodes inline in a sentence, and anything in the front matter or a code fence keep their chips. Only the blocks on screen are drawn, photos load lazily with their shape reserved, and the site's stylesheet is parsed once and shared, so the phone barely notices. Turn it off in the settings to get the chips back at once.

Typing `/` at the start of a line (or after a space) lists every block, photo layout and moment — keep typing to filter (`/tick` finds ticket), tap to put it in; it stays quiet inside words, links, dates, code fences, front matter and other blocks, and can be turned off in the settings ("Slash menu"). Typing `<?!` lists every shortcode. Picking a photo layout or moment opens its form; picking a block puts in its template. Inside a tag, `frame="`, `look="`, `size="`, `side="` and `photo="` list the values they take, and a photo line inside pair, grid and the rest lists the post's photos.

### The preview

The preview runs the site's own HTML for photos, frames, moments, dividers and every block (writing, media, social, embeds, code and research), dressed in the site's real CSS. Code isn't coloured, and an embed shows its poster, as on the site before you press play.

The preview follows the cursor: it scrolls to what you're writing. Double-tap anything in the preview to jump to its line in the note. On the phone, the pencil button goes back to the note, to the part you were looking at. The monitor/phone button switches between phone width and PC width (1200px, scaled down to fit the pane; on a wide desktop pane it's the natural width). Scrolling and double-tap work the same in both.

The CSS comes from `output/css/site.css` when there is one (on the laptop, after a build), or else from the copy `npm run dev` puts beside the plugin, for the phone. After changing the site's CSS, run `npm run dev` again and commit, so the phone's copy keeps up.

## Set up on the laptop

The vault is the repo itself.

```bash
cd tools/obsidian
npm install
npm run dev        # builds main.js and copies it into .obsidian/plugins/hasib-site/
```

Then, in Obsidian:

1. Open the folder `portfolio` as a vault.
2. Settings → Community plugins: turn off Restricted mode, then turn on **hasib site**.

`.obsidian/app.json` already hides `output/`, `cache/` and the other build folders from the file list.

## A tidy file list

Most of the repo is the site's code and build, which Obsidian can't open anyway. The plugin hides those folders from the file list: it shows `input/`, `photos/` and `docs/` (the guidebook), and in them only the folders with posts, pages, photos or PDFs. A new folder (a new post's photos) shows up by itself. Nothing is moved: the site still builds from the same places. Turn it off in the settings to see everything. `.obsidian/app.json` also keeps those folders out of search.

## Git and the deploy

Settings → hasib site:

- **Pull when Obsidian opens**: gets what you wrote on the other device first. Do this before writing, so the two devices don't clash. (On the phone, leave this and Push after Publish off and sync with GitSync instead — see "Set up on the phone".)
- **Push after Publish**: Publish also commits and pushes.
- **GitHub repo**: read from `.git/config`; set it if that doesn't work.
- **Writing toolbar** (phone): the small heading/bold/link/… bar at the bottom of a post, shown only while typing.
- **Smart paste**: a lone link, coordinates, terminal output or stack trace pasted into a post becomes its block.
- **Slash menu**: typing `/` at a line start lists blocks, photo layouts and moments.
- **Live blocks in the editor**: every shortcode standing alone (photos, moments and all 61 blocks; embeds as posters, nothing plays) drawn as the thing itself in Live Preview; tap to change, source mode shows the text. On by default; off brings the chips back.
- **Site fonts in the editor**: writing looks like the site — Newsreader for the text, Fraunces for headings, Hind Siliguri for Bangla, JetBrains Mono for code, all loaded from the repo's own `input/fonts` (so no internet, and only the subsets a post's text needs, which the phone barely notices). Obsidian's menus keep their own font. On by default; turn it off to get Obsidian's fonts back at once.
- **Website theme**: Obsidian itself in the website's colours — dot-grid paper behind the writing, ink, pen-blue links and accents, paper-toned sidebars, menus and modals — following Obsidian's light/dark switch, so day and night both match the site (tokens copied from `data/theme.yml`). Only colours change, so it costs the phone nothing and sits over any Obsidian theme; on by default, off restores your theme at once.
- **GitHub token**: a fine-grained token allowed this one repository. **Actions: read** shows the deploy's state; add **Contents: read and write** to use **Publish with GitHub** (Contents: read alone is enough for **Pull from GitHub**). Nothing else is needed — no workflow, no administration. It's kept only on the device, in `.obsidian/plugins/hasib-site/data.json`, which git ignores, so it is never committed or synced. Anyone holding the token can write to the repo, so give it an expiry and revoke it if a device is lost.

If a pull or push says there's a conflict, the same lines were changed on both devices. Open the file, keep the right version between the `<<<<<<<` and `>>>>>>>` lines, delete the markers, and run **Commit and push** again.

## Set up on the phone

The phone also needs the repo as a vault. Clone it with the **GitSync** app, not with
Obsidian Git: Obsidian Git's mobile clone hangs on a repo this size, and its own plugin
files are gitignored, so they don't come down with the repo anyway.

1. Commit the plugin: `.obsidian/plugins/hasib-site/` and `.obsidian/app.json`. `main.js` is ignored inside `tools/obsidian`, but not inside `.obsidian`.
2. On the phone, install Obsidian and **GitSync**. Sign GitSync in to GitHub and clone the repo into a **new, empty folder**.
3. Open that folder as a vault in Obsidian. Turn off Restricted mode (Settings → Community plugins) and turn on **hasib site** — it comes with the repo.
4. Install and turn on the community plugin **Obsidian Git** too, but only because hasib site's Publish/Pull buttons call its commands; don't clone or sync with it.
5. In Settings → hasib site, turn **Pull when Obsidian opens** and **Push after Publish** off. Real pull/push is GitSync's job: sync in GitSync before writing and after publishing.

To write a post on the phone:

1. Sync in GitSync, then use **New post**, write the post, and add photos.
2. When it's ready, use **Publish** (it removes the draft), then sync in GitSync to push it.
3. The site's GitHub Action builds and deploys it. Watch the status bar; when it says live, tap it to open the post.

**Without GitSync:** put a GitHub token in the settings (Contents: read and write, see
above). Then the phone flow is: **Pull from GitHub** before writing (posts, photos,
data and plugin updates come down through the API), write, and **Publish with
GitHub** when it's ready. GitSync becomes optional — still handy for a full repo
sync, and the first clone onto a new phone still needs it (or any other way of
getting the repo folder there). If the same post was edited on both devices, pull
before publishing, or the phone's copy overwrites the other.

## After changing the code

Run `npm run dev` again and reload Obsidian (or turn the plugin off and on). To get the new version onto the phone, commit `.obsidian/plugins/hasib-site/`.

`npm test` checks smart paste, the GitHub publish planning, the novel rules (chapters, checklist, structure), the live-block rules, and that the plugin's
block catalog still matches the site (see below). Run it after touching any of those.

## Adding a new block

A block lives in three places, and `npm test` fails until all three agree:

1. **The site**: a `class FooShortcode : Block` in `src/Blocks/` (the shortcode name
   is the class name lowercased), its styles in `input/css/blocks.css`, and a preview
   renderer in `src/render.ts` or `src/blocks.ts` here.
2. **`BLOCKS.md`**: a `**foo** — what it is` entry (or a table row) with its
   `Options:` listed — the test reads the documented option names from there.
3. **The catalog** (`src/catalog.ts`): a `BLOCK_HELP` entry with every option, an
   example value and a hint for each, and the block's id in exactly one
   `BLOCK_GROUPS` group. A hand-written `BLOCKS` template is optional; without one
   the picker inserts the example.

The test compares block names across `BLOCKS.md`, `src/Blocks/*.cs`, `BLOCK_HELP`
and `BLOCK_GROUPS`, and checks every option `BLOCKS.md` documents is offered in
`BLOCK_HELP`. Options only shown inside an example shortcode in `BLOCKS.md` aren't
checked, and neither is the preview renderer's HTML — eyeball that in the preview.

## Files

- `src/main.ts`: the commands, modals and settings.
- `src/catalog.ts`: the layouts, frames, moods, moment looks, dividers, block templates, and every block's options with examples (`BLOCK_HELP`, for the ✎ form). Keep it in step with `src/Photos/Frames.cs` and `BLOCKS.md`.
- `src/toolbar.ts`: the writing toolbar at the bottom of a post on the phone.
- `src/editorfonts.ts`: the site's fonts in the editor — the `@font-face` rules from `input/css/fonts.css`, rewritten to the font files in the vault (`npm test` checks it).
- `src/details.ts`: the Post details form (the front matter without editing YAML).
- `src/structure.ts`: cutting a post into top-level pieces (heading, paragraph, photo, block, moment with everything under it) and joining them back losslessly, for Post structure's drag cards (`npm test` round-trips every post in `input/`).
- `src/editform.ts`: the ✎ form for a block: its fields, the options it takes as tappable chips, and an example shortcode.
- `src/deletion.ts` + `src/deleteform.ts`: deleting a block, photo or moment from its form — the pure span-finding (whole lines, blank lines tidied, photo still used elsewhere; `npm test` checks it) and the confirm modal with the moment's two choices and the photo-file switch. The moment's whole span comes from `src/structure.ts`.
- `src/elevation.ts`: the elevation block's parse, floors maths and SVG geometry — pure, checked by `npm test`. `src/Blocks/WritingBlocks.cs` mirrors it for the site; keep the two in step.
- `src/focuscrop.ts`: the focus point (`focus="30% 20%"`, a photo line's `| focus …` field) and the crop rectangle maths — pure, checked by `npm test`. The site turns the focus into `--focus` (`src/Photos/PhotoShortcodes.cs`, `Moments.cs`); keep the two in step.
- `src/livepreview.ts`: the live preview inside a form (the ✎ block form, the photo form, the moment form): the site's CSS in an iframe, its shell cached between forms by file mtime.
- `src/images.ts`: picking, rotating, shrinking and re-encoding photos; HEIC/HEIF (`heic2any`) and TIFF (`utif`) decoders load lazily, only for those files.
- `src/exif.ts`: reads when a photo was taken.
- `src/dates.ts`: dates and times in English and Bangla.
- `src/editor.ts`: the chips, thumbnails and ✎ buttons in the editor, and the live-block widgets. `src/liveblocks.ts` is the pure part — which blocks draw, and how the site's CSS is scoped into a shadow root (`npm test` checks it).
- `src/smartpaste.ts`: what a pasted link, coordinates, terminal output or stack trace becomes (`npm test` checks it).
- `src/suggest.ts`: the suggestions while typing a shortcode.
- `src/check.ts`: the checklist. `src/chapters.ts`: a novel's chapters (the `##` headings outside code fences), shared by the checklist, All posts and the toolbar so they never disagree.
- `src/shortcodes.ts`: reads shortcodes out of a post, the way Statiq does.
- `src/render.ts`, `src/blocks.ts`, `src/page.ts`, `src/preview.ts`: the preview. `render.ts` is a port of `src/Photos/PhotoShortcodes.cs`, `Frames.cs`, `Moments.cs` and `src/Blocks/WritingBlocks.cs`; `blocks.ts` of the other files in `src/Blocks/`. Keep them in step when those change.
- `src/templates.ts`: what each kind of new post starts with.
- `src/dashboard.ts`: the All posts pane.
- `src/sync.ts`: pull, push and the deploy in the status bar.
- `src/github.ts`: Publish with GitHub / Pull from GitHub / Pull this post, through the GitHub API. `src/githubsync.ts` is the planning maths under it (`npm test` checks it).
- `test/blocks.test.mjs`: the drift guard — `BLOCKS.md`, `src/Blocks/*.cs` and the catalog must agree on every block and documented option.
- `src/library.ts`: the All photos pane.
- `src/series.ts`: series.
- `src/sharecard.ts`: the share card preview. It copies `src/Og/OgCard.cs` roughly.
