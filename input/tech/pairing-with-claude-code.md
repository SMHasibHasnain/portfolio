---
Title: "Pairing with Claude Code without losing the plot"
Description: "How I split the work: I decide what it should do, it writes much of the code, tests keep us honest."
Published: "2026-11-10"
Topic: "tools"
Tags: [claude, ai, testing]
Draft: true
Sample: true
---
How I split the work: I decide what it should do, it writes much of the code, tests keep us honest. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```bash {title="terminal"}
claude "add a failing test for cancelling a past booking, then make it pass"
```

::: tip
Ask for the test first. Review the diff like a teammate's.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
