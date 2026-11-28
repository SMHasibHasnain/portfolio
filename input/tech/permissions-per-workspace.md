---
Title: "Permissions per workspace, not per user"
Description: "One account, many roles: modelling customer, owner and staff without a mess."
Published: "2026-06-21"
Topic: "apis"
Tags: [auth, efcore, aspnetcore]
Series: "Auth from scratch"
SeriesPart: 2
Draft: true
Sample: true
---
One account, many roles: modelling customer, owner and staff without a mess. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="Membership.cs"}
public sealed class Membership
{
    public Guid UserId { get; init; }
    public Guid WorkspaceId { get; init; }
    public Role Role { get; set; }
}
```

::: tip
Check the role for this workspace on every request, never a global flag.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
