# hasibhasnain.com

My portfolio and notebook, built with [Statiq](https://www.statiq.dev/) and C# (.NET 10).

## Commands

```bash
dotnet run                                          # build the site into output/
dotnet run -- preview                               # serve on http://localhost:5080 and rebuild on save
dotnet run -- preview --setting ShowDrafts=true     # same, with drafts visible
```

## Where things live

| What | Where |
| --- | --- |
| Profile, skills, practice repos, /now | `data/*.yml` |
| Tech articles | `input/tech/*.md` |
| Life essays | `input/life/*.md` |
| Short notes (TIL) | `input/notes/*.md` |
| Bangla posts | `input/bn/tech/`, `input/bn/life/`, `input/bn/notes/` |
| Topics (categories) per section | `data/topics.yml` |
| Tag to icon map (post stickers) | `data/icons.yml` |
| Social card generator (og:image) | `src/Og/`, fonts in `og/fonts/` |
| Projects (one file each: data, type and case study) | `input/work/<slug>.md` |
| Layouts and partials | `input/_layout.cshtml`, `input/_post.cshtml`, `input/_partials/` |
| Styles and script | `input/css/site.css`, `input/js/site.js` |
| C# helpers and pipelines (JSON API, sitemap) | `src/` |
| Site settings | `settings.yml` |

Every front matter key a post can use is listed in `input/tech/_directory.yml`;
for projects, in `input/work/_directory.yml`.

**Project types** (`Type:`): `backend` (blueprint spec sheet), `webapp` (browser window),
`client` (manila client file), `tool` (terminal), `creative` (film poster), `lab` (graph-paper lab notes).
Add `Project: <slug>` to any post to put it in that project's build log.
The folder decides the section and the language; English and Bangla never share a list.

Dummy content is marked `Sample: true` (and `Draft: true`, so it never ships). Remove all of it with:

```bash
grep -rl "^Sample: true" input | xargs rm
```

## Writing in two languages

- An English-only post goes in `tech/`, `life/` or `notes/`; a Bangla-only post in the same folder under `bn/`.
- For a post in both languages, give both files the same `Translation: <key>`, and add
  `TranslatedFrom: en` (or `bn`) to the one that is the translation. The pages then link to
  each other with `hreflang`, the sitemap lists both, and the translation says so.
