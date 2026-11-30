# Ready-made blocks

Blocks you can drop into any post (`input/tech`, `input/life`, `input/bn/...`) or project page
(`input/work`). Each is a shortcode, so it is drawn at build time and needs no JavaScript
(only the prompt's copy button uses a little).

To see every block at once, build with drafts and open the catalogue:

```
dotnet run -- preview --setting ShowDrafts=true
# then http://localhost:5080/tech/sample-blocks
```

The code is in `src/Blocks/`, the styles in `input/css/blocks.css`.

## How to write one

```
<?! name positional key="value" ?>
Key: Value            ← a fact, for blocks that list facts
@ heading             ← starts a section; the Markdown under it belongs to that section
<?!/ name ?>
```

- Blocks with nothing inside close themselves: `<?! keys Ctrl+K /?>`.
- `@` must be followed by a space. That keeps `@inproceedings`, C# attributes and Python decorators safe inside code.
- Text inside a block is Markdown unless the block says otherwise (code is shown as written).
- Labels such as "passed" or "watched" switch to Bangla on Bangla pages.
- Don't write a block's tag inside backticks in a post: Statiq runs it anyway. Describe it in words.

---

## Objects from the case studies

These are the same objects a project page draws at the top. In a post they pick their own colour.

**browser** — a browser window. Facts become a list; anything else is Markdown.
```
<?! browser url="chatrabash.vercel.app" ?>
Role: Backend
Team: 3
<?!/ browser ?>
```
Options: `url`, `image` + `alt` (a screenshot instead of the text).

**terminal** — `$ ` lines are commands, `# ` lines are comments, the rest is output.
```
<?! terminal title="servicehub" ?>
$ dotnet test
Passed! - Failed: 0, Passed: 56
<?!/ terminal ?>
```
Options: `title`, `cursor="false"`.

**spec** — a blueprint spec sheet. Options: `name`, `title` (default SPEC), `stamp`.
```
<?! spec name="servicehub-bd" stamp="56 of 56 tests pass" ?>
Runtime: .NET 10
<?!/ spec ?>
```

**folder** — a manila client file. Options: `tab`, `quote`, `by`.

**poster** — a film poster with credits. Options: `title`, `kicker`, `quote`, `by`. Facts are the credits.

**lab** — graph paper with handwritten labels. Facts only.

**paperpage** — the first page of a paper. Options: `venue`, `status` (in-progress, under-review, accepted, published, preprint), `authors="A; B"`. The text is the abstract.

---

## Backend and code

**endpoint** — one API endpoint.
```
<?! endpoint POST /api/bookings 201 auth="Customer" ?>
What it does, in one line.
@ request
{ "slotId": 42 }
@ response
{ "id": 1077 }
<?!/ endpoint ?>
```
Positional: method, path, status. Options: `auth`, `lang` (default json).

**http** — a raw request and response side by side: `@ request` and `@ response` sections.

**tests** — a test run with a pass/fail bar. Lines: `+ passed`, `- failed`, `~ skipped`.
```
<?! tests title="ServiceHub.Tests" time="4.2 s" ?>
+ Booking_a_free_slot_returns_201
- Refund_after_cancel_is_issued
<?!/ tests ?>
```
Without lines, give counts: `passed=56 failed=0 skipped=1`.

**tree** — a folder tree from indentation (two spaces a level).
```
<?! tree title="ServiceHub" ?>
src/
  Api/
    Program.cs  # a comment after a name
  * Domain/     # a star highlights the line
<?!/ tree ?>
```

**dbtable** — one database table. Each line: `name type [pk] [fk Target] [null] [unique] [# note]`.
```
<?! dbtable Bookings note="one row per slot" ?>
Id int pk
SlotId int fk Slots unique
Status text # Pending, Confirmed
<?!/ dbtable ?>
```

**diff** — before/after side by side with `@ before` / `@ after`, or a unified diff with `+`/`-` lines.
Options: `lang` (for highlighting the side-by-side form), `title`.

**bench** — bars scaled to the largest number. Lines: `Label | value | note`.
Options: `title`, `unit`, `better="lower"` or `"higher"` (the best bar turns green).

**error** — the exact error first, then any `@` sections (`@ what it meant`, `@ the fix`). Option: `title`.

**commit** — a commit. First line is the subject, the rest the body.
Options: `hash`, `branch`, `date`, `add`, `del`, `url`.

**adr** — a decision record: `@ context`, `@ decision`, `@ consequences` (any heads work).
Options: `id`, `title`, `status` (accepted, proposed, superseded, rejected), `date`.

---

## Research and AI

**model** — a model card. Facts (Base, Params, Data, Metric, License ...). Options: `name`, `link`, `kind`.

**results** — a results table from a pipe table. The best number per column is bold.
```
<?! results better="higher" baseline="mBERT" caption="Test set, 3 runs" ?>
| Model | F1 | Acc |
| mBERT | 0.81 | 0.84 |
| Ours | 0.87 | 0.88 |
<?!/ results ?>
```
`better` is one value or one per column: `better="higher; lower"`. With `baseline`, other rows show ▲/▼ against it.

**confusion** — a confusion matrix. Rows are true classes, columns predicted.
```
<?! confusion labels="positive; neutral; negative" ?>
50 3 1
4 41 6
0 5 47
<?!/ confusion ?>
```

**sparkline** — a small line chart. Inline in a sentence, or `size="large"` for a full-width one.
`<?! sparkline values="2.1, 1.4, 0.9, 0.7" label="loss" /?>`

**chat** — a conversation with a model. `@ me` / `@ you` / `@ user` on the right, any other name on the left. Option: `model`.

**prompt** — a prompt on an index card, a copy button per part: `@ system`, `@ user`. Option: `title`.

**hypothesis** — a notebook entry with a verdict stamp: any `@` sections (`@ I thought`, `@ I tried`, `@ what happened`).
Options: `verdict` (right, wrong, mixed), `date`.

---

## Writing and stories

**tldr** — the point first. Markdown inside, usually a short list. Option: `title`.

**timeline** — `@ when | what`, with optional Markdown under each.

**steps** — numbered steps: `@ Title`, or `@ [x] Title` for a step that's done.

**proscons** — `@ pros` and `@ cons`. Any two (or three) heads work: `@ EF Core`, `@ Dapper`.

**stats** — big numbers. Lines: `value | label | note`.

**receipt** — a till receipt. Lines: `Item: amount`; a `Total:` line is set apart. Options: `title`, `date`, `footer`.

**phone** — a phone around a mobile screenshot: `<?! phone image="/assets/app.png" alt="..." caption="..." /?>`. `alt` is required.

**glossary** — `Term: meaning`. Made for English words explained in Bangla.

**flashcard** — a question that opens to its answer: `q="..."`, the answer inside.

**ticket** — a bug or a postmortem: `@ symptom`, `@ cause`, `@ fix`, `@ lesson`.
Options: `id`, `title`, `severity` (low, medium, high, critical), `status`.

**messages** — a chat app thread. `@ me 10:42` on the right, `@ Anyone 10:40` on the left. Option: `title`.
Leave out real names and numbers unless you have permission.

**keys** — keyboard keys, inline: `<?! keys Ctrl+Shift+P /?>`.

**quote** — a big pull quote. Options: `by`, `source`, `link`.

---

## Media cards

Every media card takes an image (`poster`, `cover`, `photo` or `icon`). Without one it draws a
cover from the title in a colour of its own. The text inside is your note, in Markdown.
`rating` takes `4/5`, `4.5` or `8/10` and is always shown out of five stars.

| Block | What | Options |
| --- | --- | --- |
| **movie** | film, series, anime, documentary, short | `title` `year` `kind` `director` `cast` `runtime` `seasons` `genre` `poster` `rating` `watched` `link` |
| **book** | a book on your shelf | `title` `author` `year` `pages` `cover` `status` (reading, read, want, dropped) `progress` (0–100) `rating` `link` |
| **album** | a record on repeat | `title` `artist` `year` `genre` `cover` `track` `link` |
| **podcast** | an episode | `show` `episode` `host` `length` `date` `cover` `link` |
| **place** | a postcard | `name` `where` `date` `photo` `alt` `map` |
| **certificate** | a course or award | `title` `issuer` `date` `id` `link` `kind` `to` |
| **event** | a hackathon, talk or meetup, as a ticket stub | `name` `date` `place` `role` `result` `kind` `link` |
| **app** | an app you use | `name` `platform` `category` `icon` `link` `price` |
| **game** | a game, as a cartridge | `title` `year` `studio` `platform` `hours` `cover` `rating` `link` |

```
<?! movie title="..." year=2016 director="..." runtime="147 min" genre="Thriller" rating="4.5/5" watched="Mar 2026" ?>
What stayed with me.
<?!/ movie ?>
```
