---
Title: "Minimal APIs or controllers? What I pick and why"
Description: "A practical comparison after building the same API both ways."
Published: "2026-10-02"
Topic: "dotnet"
Tags: [aspnetcore, dotnet, apis]
Draft: true
Sample: true
---
A practical comparison after building the same API both ways. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="Program.cs"}
app.MapGet("/slots/{day}", async (DateOnly day, ISlotService slots) =>
    Results.Ok(await slots.ForDayAsync(day)));
```

::: tip
Start minimal; move to controllers when filters and conventions start repeating.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
