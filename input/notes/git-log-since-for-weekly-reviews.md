---
Title: "git log --since for weekly reviews"
Description: "A short sample note."
Published: "2026-11-21"
Tags: [git]
Draft: true
Sample: true
---
A sample note: one thing worth remembering, in a few lines.

```bash
git log --oneline --since="1 week ago" --author="$(git config user.name)"
```
