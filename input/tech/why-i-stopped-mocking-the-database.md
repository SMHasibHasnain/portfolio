---
Title: "Why I stopped mocking the database"
Description: "Mocks made my tests pass and my app fail. Here's what I test against now."
Published: "2026-08-03"
Topic: "testing"
Tags: [testing, xunit, postgres]
Translation: "stop-mocking-db"
Draft: true
Sample: true
---
Mocks made my tests pass and my app fail. Here's what I test against now. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="CancelBookingTests.cs"}
[Fact]
public async Task Cancelling_frees_the_slot()
{
    var booking = await Api.BookAsync(slot: "10:30");
    await Api.CancelAsync(booking.Id, reason: "sick");
    Assert.True(await Api.IsFreeAsync("10:30"));
}
```

::: tip
Test the behaviour a user would notice, through the real HTTP pipeline.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
