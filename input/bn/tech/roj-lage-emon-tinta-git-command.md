---
Title: "রোজ লাগে এমন তিনটা গিট কমান্ড"
Description: "stash, switch আর restore: প্রতিদিনের কাজে যা সবচেয়ে বেশি লাগে।"
Published: "2025-09-14"
Topic: "tools"
Tags: [git]
Draft: true
Sample: true
---
প্রতিদিনের কাজে যে তিনটা কমান্ড সবচেয়ে বেশি লাগে। এটা নমুনা লেখা।

## সমস্যাটা

বেশিরভাগ টিউটোরিয়াল এই জায়গাটা এড়িয়ে যায়। কাজের প্রজেক্টে এসে তখন একই ভুল বারবার হয়।

## যা করি

```bash {title="terminal"}
git stash push -m "অর্ধেক কাজ"
git switch -c fix/booking
git restore --staged .
```

::: tip
নতুন কমান্ডগুলো পুরনো checkout-এর চেয়ে পরিষ্কার।
:::

## শেষ কথা

ছোট করে শুরু করুন, টেস্ট লিখুন, তারপর বাড়ান।
