---
Title: "Sample: everything an article can do"
Description: A draft that shows every piece of a tech article on this site. Copy it when you start a new post, then delete it.
Published: 2026-11-29
Topic: tools
Tags: [meta, dotnet, testing]
Draft: true
Sample: true
---

This is a **draft**. It only shows up when you run `dotnet run -- preview --setting ShowDrafts=true`. Use it as a cheat sheet, then delete it.

## Headings and the table of contents

Every `##` and `###` heading lands in the table of contents in the left margin, and the one you are reading gets marked as you scroll. In tech posts they are numbered too (1, 1.1, 2 ...), here and in the table of contents; add `Numbered: false` to turn that off. Life posts get a red section mark (§) in the margin instead.

### A smaller heading

Keep `###` for sub-steps. Don't go deeper than that.

## Code

Fenced code is coloured at build time. Add a title in curly braces to get a file tab:

```csharp {title="BookingTests.cs"}
[Fact]
public async Task Customer_cancellation_needs_a_reason_and_frees_the_slot()
{
    var booking = await Api.BookAsync(slot: "10:30");

    var response = await Api.CancelAsync(booking.Id, reason: "");

    Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
}
```

Without a title, the language shows on the tab instead:

```bash
dotnet test --filter "FullyQualifiedName~Booking"
```

Inline code looks like `DbContext.SaveChangesAsync()`.

## Callouts

::: note
A note, for context the reader should know.
:::

::: tip
A tip, for a shortcut that saves time.
:::

::: warning
A warning, for the thing that bit you.
:::

::: aside
An aside is a sticky note: a small detour that isn't quite part of the argument.
:::

## Sidenotes and highlights

Footnotes turn into sidenotes in the right margin on a wide screen.[^1] On a phone they stay at the bottom, as normal footnotes.

Wrap words in double equals signs to ==highlight them like a marker==.

> A plain quote, for when someone else said it better.

| Syntax | What you get |
| --- | --- |
| `::: note` | a note callout |
| `==text==` | a highlight |
| `[^1]` | a sidenote |

- [x] Tasks lists work
- [ ] and unchecked ones too

---

That divider is three dashes on their own line.

[^1]: Like this one. Keep them short: a sentence or two.
