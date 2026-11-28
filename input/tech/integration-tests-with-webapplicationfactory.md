---
Title: "Integration tests with WebApplicationFactory"
Description: "Booting the whole ASP.NET Core app inside xUnit, step by step."
Published: "2025-03-11"
Topic: "testing"
Tags: [xunit, aspnetcore, testing]
Draft: true
Sample: true
---
Booting the whole ASP.NET Core app inside xUnit, step by step. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="ApiFactory.cs"}
public sealed class ApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.UseSetting("ConnectionStrings:Default", TestDb.ConnectionString);
}
```

::: tip
Override configuration, not services, whenever you can.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
