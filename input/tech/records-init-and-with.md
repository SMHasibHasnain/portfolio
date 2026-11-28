---
Title: "Records, init and with: immutable C# in practice"
Description: "Where records help, where they get in the way, and the one rule I follow."
Published: "2026-11-24"
Topic: "dotnet"
Tags: [csharp, dotnet]
Draft: true
Sample: true
---
Where records help, where they get in the way, and the one rule I follow. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="Booking.cs"}
public sealed record Booking(Guid Id, DateOnly Day, TimeOnly Start)
{
    public Booking Reschedule(TimeOnly start) => this with { Start = start };
}
```

::: tip
Use records for values you pass around, not for EF Core entities you track.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
