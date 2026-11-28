---
Title: "Rotating refresh tokens in ASP.NET Core"
Description: "Short-lived access tokens, refresh tokens that rotate, and revoking the old one."
Published: "2026-06-05"
Topic: "apis"
Tags: [jwt, auth, aspnetcore]
Series: "Auth from scratch"
SeriesPart: 1
Draft: true
Sample: true
---
Short-lived access tokens, refresh tokens that rotate, and revoking the old one. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="TokenService.cs"}
var next = RefreshToken.Issue(user, lifetime: TimeSpan.FromDays(14));
current.RevokedAt = clock.UtcNow;
current.ReplacedBy = next.Id;
```

::: tip
If an old refresh token comes back, revoke the whole family: someone copied it.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
