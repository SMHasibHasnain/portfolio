---
Title: ServiceHub BD
Type: backend
Context: Solo project, live, in progress
Year: 2026
Order: 1
Featured: true
Summary: >-
  A booking site for local businesses in Bangladesh. A customer finds a business by
  area, checks its open slots and books. The owner manages bookings, staff, reviews
  and billing in the same place. I built it alone; it is live, and I am still
  working on it.
Description: A booking site for local businesses in Bangladesh. ASP.NET Core, EF Core 10 and PostgreSQL, with 56 integration tests against a real database.
Highlights:
  - A REST API with ASP.NET Core and EF Core 10 on PostgreSQL, in 7 feature modules: auth, bookings and slot availability, reviews, team, moderation, billing and analytics
  - JWT authentication with refresh tokens and OTP phone verification. Roles decide what an account can do: customer, business owner or staff
  - I designed the product and the UI/UX myself. I built it with Claude Code's help, including a Bangla React front end, and I check it with 56 integration tests against a real PostgreSQL database, not an in-memory fake
Stack: [.NET 10, ASP.NET Core, EF Core 10, PostgreSQL, xUnit]
Facts:
  - "Role: Solo, product, API and tests"
  - "Modules: 7"
  - "Tests: 56, against real PostgreSQL"
  - "Database: PostgreSQL"
Github: https://github.com/SMHasibHasnain/ServiceHubBD
Images:
  - /assets/work/servicehub.webp
  - /assets/work/servicehub-2.webp
  - /assets/work/servicehub-3.webp
Live: https://servicehub.hasibhasnain.com
Proof: 56 tests against real PostgreSQL
ProofLink: https://github.com/SMHasibHasnain/ServiceHubBD/tree/feature/api-and-frontend/server/tests/ServiceHub.Api.Tests
ContextBn: একা বানানো, লাইভ, এখনো চলছে
SummaryBn: বাংলাদেশের লোকাল ব্যবসার জন্য বুকিং সাইট। কাস্টমার এলাকা ধরে ব্যবসা খুঁজে, ফাঁকা স্লট দেখে বুক করে; মালিক এক জায়গা থেকে বুকিং, স্টাফ, রিভিউ আর বিলিং সামলান। একা বানিয়েছি; লাইভ আছে, এখনো কাজ চলছে।
ProofBn: আসল PostgreSQL-এর সাথে ৫৬টা টেস্ট
HighlightsBn:
  - PostgreSQL-এর ওপর ASP.NET Core আর EF Core 10 দিয়ে REST API, ৭টা ফিচার মডিউলে ভাগ করা: অথ, বুকিং ও স্লট, রিভিউ, টিম, মডারেশন, বিলিং আর অ্যানালিটিক্স
  - রিফ্রেশ টোকেনসহ JWT অথেনটিকেশন আর OTP দিয়ে ফোন ভেরিফিকেশন। রোল ঠিক করে একটা অ্যাকাউন্ট কী করতে পারবে: কাস্টমার, ব্যবসার মালিক নাকি স্টাফ
  - প্রোডাক্ট আর UI/UX আমার নিজের ডিজাইন। Claude Code-এর সাহায্য নিয়ে বানিয়েছি, বাংলা React ফ্রন্টএন্ডসহ, আর আসল PostgreSQL ডেটাবেসের সাথে ৫৬টা ইন্টিগ্রেশন টেস্ট দিয়ে যাচাই করি — ইন-মেমোরি ভুয়া ডেটাবেস দিয়ে না
---
## The tests are the proof

Every test runs the whole API against a throwaway PostgreSQL database, not an in-memory fake. If a booking rule or a permission is wrong, a test fails.

<div class="term">
<div class="term-head">[hasib@fedora ServiceHubBD]$ dotnet test</div>
<div class="term-body"><span class="pass">✓</span> Refresh_token_rotates_and_old_token_is_revoked
<span class="pass">✓</span> Customer_cancellation_needs_a_reason_and_frees_the_slot
<span class="pass">✓</span> Closures_and_weekly_hours_shape_availability
<span class="pass">✓</span> Members_never_get_staff_access_to_their_own_business
<span class="dim">  … and 52 more</span>

<span class="pass">Passed!</span> - Failed: 0, Passed: 56, Skipped: 0, Total: 56, Duration: 58 s</div>
</div>

<p style="font-size:14px;color:var(--ink-3)">Run on my laptop, 28 November 2026.</p>

<!-- TODO(Hasib): add the architecture, the hardest bug, and what you'd do differently. -->
