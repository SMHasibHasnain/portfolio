---
Title: "Testing EF Core against a real PostgreSQL"
Description: "Why the in-memory provider lies to you, and how to spin up a throwaway database per test run."
Published: "2026-09-14"
Topic: "databases"
Tags: [efcore, postgres, testing]
Draft: true
Sample: true
---
Why the in-memory provider lies to you, and how to spin up a throwaway database per test run. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```csharp {title="DatabaseFixture.cs"}
public sealed class DatabaseFixture : IAsyncLifetime
{
    public string ConnectionString { get; private set; } = "";

    public async Task InitializeAsync()
    {
        ConnectionString = await TestDatabase.CreateAsync();
    }

    public Task DisposeAsync() => TestDatabase.DropAsync(ConnectionString);
}
```

::: tip
One database per test collection keeps runs fast and isolated.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
