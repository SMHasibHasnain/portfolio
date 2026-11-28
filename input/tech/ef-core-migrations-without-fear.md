---
Title: "EF Core migrations without fear"
Description: "A routine for adding, reviewing and rolling back migrations on a team."
Published: "2025-06-19"
Topic: "databases"
Tags: [efcore, dotnet]
Draft: true
Sample: true
---
A routine for adding, reviewing and rolling back migrations on a team. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```bash {title="terminal"}
dotnet ef migrations add AddBookingReason
dotnet ef migrations script --idempotent -o migrate.sql
```

::: tip
Always read the generated SQL before it reaches production.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
