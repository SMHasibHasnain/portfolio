# hasib site: an Obsidian plugin for writing posts

Write a post from the phone or the laptop, add photos straight from the gallery, and pick frames, layouts, moments, dividers and blocks from menus, without typing shortcodes by hand.

## What it does

Open the menu with the **pen** icon in the ribbon (on a phone: the ☰ menu, or long-press in a note), or with the command palette:

| Command | What happens |
|---|---|
| New post | Asks for the language, section, title, English address, description, topic and tags. Writes `input/[bn/]<section>/<address>.md` as a draft and opens it. |
| Add photos from the phone | Opens the gallery. Each photo is turned upright, shrunk to 2400 px and saved again as JPEG into `photos/<post>/`. **This removes GPS and all other EXIF data.** Then you give each one an English name and alt text, and choose the layout, frame, caption, size, side, place, date and label. A picture of each layout and frame (from `docs/guidebook/shots`) shows what you'll get. |
| Use photos already in the post's folder | The same, for photos already there. Tap them in the order you want. |
| Add a moment | A trip stop with a heading, date, time, place, photo and look. The date and time come from the photo's EXIF (read before it is removed) and are written in Bangla for a Bangla post. |
| Add a divider line | Choose from the 12 looks. `label` asks for the words. |
| Add a block | tldr, quote, steps, timeline, proscons, receipt, messages, map, yt and more, with the cursor already inside. |
| Choose the cover photo | Tap a photo to make it `CoverPhoto`. |
| Pin or unpin, Mark as updated today, Publish | Change the front matter. Publish checks the title and description, then removes `Draft`. |
| Commit and push | Runs Obsidian Git's push, if Obsidian Git is installed. |

In the editor, every `<?! … ?>` tag is shown as a coloured chip: green for photos, orange for moments, blue for dividers and purple for blocks. Each photo name gets a thumbnail beside it.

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

## Set up on the phone

The phone also needs the repo as a vault, and Obsidian Git to pull and push it.

1. Commit the plugin: `.obsidian/plugins/hasib-site/` and `.obsidian/app.json`. `main.js` is ignored inside `tools/obsidian`, but not inside `.obsidian`.
2. On the phone, install Obsidian, then the community plugin **Obsidian Git**.
3. Clone the repo with Obsidian Git ("Clone an existing remote repo"). You need a GitHub token that can access the repo.
4. Reopen the vault, turn off Restricted mode, and turn on **hasib site**.

To write a post on the phone:

1. Use **New post**, write the post, and add photos.
2. When it's ready, use **Publish**, then **Commit and push**.
3. The site's GitHub Action builds and deploys it.

## After changing the code

Run `npm run dev` again and reload Obsidian (or turn the plugin off and on). To get the new version onto the phone, commit `.obsidian/plugins/hasib-site/`.

## Files

- `src/main.ts`: the commands, modals and settings.
- `src/catalog.ts`: the layouts, frames, moods, moment looks, dividers and block templates. Keep it in step with `src/Photos/Frames.cs` and `BLOCKS.md`.
- `src/images.ts`: picking, rotating, shrinking and re-encoding photos.
- `src/exif.ts`: reads when a photo was taken.
- `src/dates.ts`: dates and times in English and Bangla.
- `src/editor.ts`: the chips and thumbnails in the editor.
