---
Title: "Reset EF Core migrations on a fresh project"
Description: "A short sample note."
Published: "2026-10-15"
Tags: [efcore]
Draft: true
Sample: true
---
A sample note: one thing worth remembering, in a few lines.

```bash
dotnet ef database drop -f
rm -r Migrations
dotnet ef migrations add Initial
```
