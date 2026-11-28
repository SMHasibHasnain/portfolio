---
Title: "কেন ডেটাবেস mock করা ছেড়ে দিলাম"
Description: "Mock দিয়ে টেস্ট পাস হত, অ্যাপ ফেল করত। এখন কীসের বিরুদ্ধে টেস্ট করি।"
Published: "2026-08-10"
Topic: "testing"
Tags: [testing, xunit, postgres]
Translation: "stop-mocking-db"
TranslatedFrom: "en"
Draft: true
Sample: true
---
Mock দিয়ে টেস্ট পাস হত, অ্যাপ ফেল করত। এটা নমুনা লেখা, ইংরেজি লেখার অনুবাদ হিসেবে দেখানোর জন্য।

## সমস্যাটা

বেশিরভাগ টিউটোরিয়াল এই জায়গাটা এড়িয়ে যায়। কাজের প্রজেক্টে এসে তখন একই ভুল বারবার হয়।

## যা করি

```csharp {title="CancelBookingTests.cs"}
[Fact]
public async Task Cancelling_frees_the_slot()
{
    var booking = await Api.BookAsync(slot: "10:30");
    await Api.CancelAsync(booking.Id, reason: "sick");
    Assert.True(await Api.IsFreeAsync("10:30"));
}
```

::: tip
ব্যবহারকারী যেটা টের পাবে, সেটাই টেস্ট করুন।
:::

## শেষ কথা

ছোট করে শুরু করুন, টেস্ট লিখুন, তারপর বাড়ান।
