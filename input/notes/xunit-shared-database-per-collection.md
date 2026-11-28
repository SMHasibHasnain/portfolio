---
Title: "xUnit: share one database per collection"
Description: "A short sample note."
Published: "2025-08-26"
Tags: [xunit, testing]
Draft: true
Sample: true
---
A sample note: one thing worth remembering, in a few lines.

```csharp
[CollectionDefinition("db")]
public sealed class DbCollection : ICollectionFixture<DatabaseFixture> { }
```
