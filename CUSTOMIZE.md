# Customising the site

Everything below is a data file; no C# or Razor needed. The build checks these files and stops with
the file, the line and what is wrong, rather than shipping a broken page. In preview
(`dotnet run -- preview`), saving any file in `data/` re-renders every page.

A longer guide in Bangla, with examples for every post type, photo layout and block, is in
[docs/guidebook/guidebook-bn.pdf](docs/guidebook/guidebook-bn.pdf).

## What to change, and where

| To change | Edit |
| --- | --- |
| Name, role, city, contact, links, CV, photo, intro, the /work code card | `data/profile.yml` (Bangla under `bn:`) |
| Logo word in the header and on social cards | `wordmark` in `data/profile.yml`, then `python3 tools/make-logo.py` |
| Domain (links, sitemap, robots.txt, social cards) | `Host` in `settings.yml` |
| Installable app and offline reading (on by default) | `Pwa` in `settings.yml`; the offline page's text is `offline.*` in the strings files, the app icon is `input/_favicon.svg` |
| Any interface text, in either language: labels, buttons, empty states, month names, digits, date formats, reading speed | `data/strings/en.yml` and `data/strings/bn.yml` |
| Colours (light and dark), fonts, page widths | `data/theme.yml` |
| Social card colours and fonts | `social:` in `data/theme.yml` |
| Anything else about the look | `css:` in `data/theme.yml` (added at the end of site.css) |
| Header tabs, their colours and which pages light each one up | `data/nav.yml` |
| Footer columns and links | `data/footer.yml` |
| Home page parts, their order, how many posts and series, the proof line under the intro | `data/home.yml` |
| Writing sections and their look | `data/sections.yml` |
| Project types, their icons and looks | `data/project-types.yml` |
| Topics, series descriptions, tag icons | `data/topics.yml`, `data/series.yml`, `data/icons.yml` |
| /now, skills, practice repos | `data/now.yml`, `data/skills.yml`, `data/practice.yml` |
| Fonts the site downloads | `fonts.download` and `fonts.version` in `data/theme.yml`, then `python3 tools/fetch-fonts.py` |

## Rules the build enforces

- `data/strings/en.yml` and `bn.yml` hold the same keys. `{name}` in a value is filled in by the site;
  a key ending in `.one` is used when the number is 1.
- `colors.light` and `colors.dark` in `theme.yml` name the same tokens. Social cards need `#rrggbb`.
- Every section, project type and tab has its interface text, and a colour token of its own name
  (`tech`, `project-webapp`, or the tab's `color`).
- `theme.yml`, `nav.yml`, `footer.yml`, `home.yml`, `sections.yml` and `project-types.yml` are read
  strictly: a misspelt key stops the build.

## Add a writing section

1. Add it to `data/sections.yml`, and a colour token with the same name to `data/theme.yml`
   (light and dark).
2. Copy `input/life/` to `input/<key>/` and `input/bn/life/` to `input/bn/<key>/`, without the
   posts. In both copies' `_directory.yml`, set `Category` and `Section` to the key and `Kind` to
   its kind. `index.cshtml` and `topics.cshtml` need no change.
3. Copy `input/feeds/life.yml` to `input/feeds/<key>.yml` and change its paths and title.
4. Add its topics to `data/topics.yml`, a tab to `data/nav.yml`, links to `data/footer.yml`.
5. Build. It lists every interface text key the section still needs; add them to both strings files.

## Add a project type

1. Add it to `data/project-types.yml` with an icon and the `look` it wears
   (backend, webapp, client, tool, creative, lab or research).
2. Add a colour token `project-<key>` to `data/theme.yml` (light and dark).
3. Add `ptype.<key>` and `ptype.<key>.hand` to both strings files.

## What still needs code

The HTML of a part of the page (`input/_partials/`, `input/_layout.cshtml`), a new look for project
cards or photo frames, and new ready-made blocks (`src/Blocks/`).
