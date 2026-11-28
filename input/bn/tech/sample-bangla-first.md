---
Title: "নমুনা: শুধু বাংলায় লেখা একটা টেক পোস্ট"
Description: যে লেখা শুধু বাংলায়, তার কোনো অনুবাদ নেই। এটা /bn-এ দেখাবে, আর মূল লেখার তালিকাতেও "বাংলা" চিহ্ন দিয়ে দেখাবে।
Published: 2026-11-27
Topic: databases
Tags: [meta, efcore]
Draft: true
Sample: true
---

যে লেখার ইংরেজি সংস্করণ নেই, সেটা `/bn/writing/`-এ রাখুন। সাইট নিজেই `lang="bn"`, বাংলা তারিখ আর বাংলা মেনু বসিয়ে দেবে।

## কোড দেখতে এমন

```csharp {title="AppDbContext.cs"}
modelBuilder.Entity<Booking>()
    .HasIndex(b => new { b.SlotId, b.Status });
```

::: tip
বাংলা লেখাতেও callout, sidenote[^1] আর ==হাইলাইট== সব কাজ করে।
:::

[^1]: যেমন এই টীকাটা।
