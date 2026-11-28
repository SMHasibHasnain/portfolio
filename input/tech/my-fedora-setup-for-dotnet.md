---
Title: "My Fedora setup for .NET work"
Description: "The SDK, the editor, the database and the few scripts that tie them together."
Published: "2025-01-27"
Topic: "tools"
Tags: [linux, fedora, dotnet]
Draft: true
Sample: true
---
The SDK, the editor, the database and the few scripts that tie them together. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```bash {title="setup.sh"}
sudo dnf install dotnet-sdk-10.0 postgresql-server
dotnet tool install --global dotnet-ef
```

::: tip
Keep your setup in a script so a new laptop is an afternoon, not a week.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
