---
Title: "OTP phone verification that doesn't annoy people"
Description: "Rate limits, expiry and retries for one-time codes."
Published: "2026-07-09"
Topic: "apis"
Tags: [auth, apis]
Series: "Auth from scratch"
SeriesPart: 3
Draft: true
Sample: true
---
Rate limits, expiry and retries for one-time codes. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="OtpPolicy.cs"}
public static readonly OtpPolicy Default = new(
    Length: 6,
    Lifetime: TimeSpan.FromMinutes(5),
    MaxAttempts: 5);
```

::: tip
Store a hash of the code, not the code.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
