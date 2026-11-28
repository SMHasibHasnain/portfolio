---
Title: "Sample: a developer tool"
Type: tool
Context: Open source, solo
Year: 2026
Order: 60
Draft: true
Sample: true
Summary: >-
  A draft that shows the tool style: a terminal header with the install command.
  Use it for CLIs, NuGet packages and small libraries.
Highlights:
  - What problem it removes, in one line
  - Who uses it, or how many downloads
Stack: [C#, .NET 10, System.CommandLine]
Command: dotnet tool install --global sample-tool
Facts:
  - "Package: NuGet"
  - "License: MIT"
  - "Version: 0.1.0"
Github: https://github.com/SMHasibHasnain
---

## Usage

```bash
sample-tool analyze ./logs --since 1d
```
