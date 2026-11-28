---
Title: "EF Core-এ N+1 সমস্যা চেনার উপায়"
Description: "একটা লুপের ভেতরে লুকিয়ে থাকা শত শত কোয়েরি কীভাবে ধরবেন।"
Published: "2026-05-25"
Topic: "databases"
Tags: [efcore, postgres]
Draft: true
Sample: true
---
একটা লুপের ভেতরে লুকিয়ে থাকা শত শত কোয়েরি। এটা নমুনা লেখা।

## সমস্যাটা

বেশিরভাগ টিউটোরিয়াল এই জায়গাটা এড়িয়ে যায়। কাজের প্রজেক্টে এসে তখন একই ভুল বারবার হয়।

## যা করি

```csharp {title="BookingQueries.cs"}
var bookings = await db.Bookings
    .Include(b => b.Customer)
    .Where(b => b.Day == today)
    .ToListAsync();
```

::: tip
লগে একই কোয়েরি বারবার দেখলে বুঝবেন Include লাগবে।
:::

## শেষ কথা

ছোট করে শুরু করুন, টেস্ট লিখুন, তারপর বাড়ান।
