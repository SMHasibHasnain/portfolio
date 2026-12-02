---
Title: ServiceHub BD
Type: backend
Context: Solo project, live, in progress
Year: 2026
Order: 1
Featured: true
Summary: >-
  A marketplace where people in Bangladesh find and book verified local businesses.
  Customers search by area, see open slots and book; owners run bookings, staff,
  reviews and billing from one workspace.
Description: A booking marketplace for verified local businesses in Bangladesh. ASP.NET Core, EF Core 10 and PostgreSQL, with 56 integration tests against a real database.
Highlights:
  - A REST API with ASP.NET Core and EF Core 10 on PostgreSQL, split into feature modules - auth, bookings and slot availability, reviews, team, moderation, billing and analytics
  - JWT authentication with refresh tokens and OTP phone verification; role-based permissions so one account can act as customer, business owner or staff
  - Designed the product and the full UI/UX myself; built with AI-assisted development (Claude Code), including a Bangla React front end generated under my direction
Stack: [.NET 10, ASP.NET Core, EF Core 10, PostgreSQL, xUnit]
Facts:
  - "Role: Solo, product to tests"
  - "Modules: 7"
  - "Tests: 56 of 56 passing"
  - "Database: PostgreSQL"
Github: https://github.com/SMHasibHasnain/ServiceHubBD
Images:
  - /assets/work/servicehub.webp
  - /assets/work/servicehub-2.webp
  - /assets/work/servicehub-3.webp
Live: https://servicehub.hasibhasnain.com
Proof: 56 of 56 tests pass
ProofLink: https://github.com/SMHasibHasnain/ServiceHubBD/tree/feature/api-and-frontend/server/tests/ServiceHub.Api.Tests
ContextBn: একা বানানো, লাইভ, এখনো চলছে
SummaryBn: বাংলাদেশে ভেরিফাইড লোকাল ব্যবসা খুঁজে বুক করার মার্কেটপ্লেস। কাস্টমার এলাকা ধরে খোঁজে, ফাঁকা স্লট দেখে বুক করে; মালিক এক জায়গা থেকে বুকিং, স্টাফ, রিভিউ আর বিলিং সামলান।
ProofBn: ৫৬টার ৫৬টাই টেস্ট পাস
HighlightsBn:
  - PostgreSQL-এর ওপর ASP.NET Core আর EF Core 10 দিয়ে REST API, ফিচার মডিউলে ভাগ করা - অথ, বুকিং ও স্লট, রিভিউ, টিম, মডারেশন, বিলিং আর অ্যানালিটিক্স
  - রিফ্রেশ টোকেনসহ JWT অথেনটিকেশন আর OTP দিয়ে ফোন ভেরিফিকেশন; রোলভিত্তিক পারমিশন, যাতে একই অ্যাকাউন্ট কাস্টমার, ব্যবসার মালিক বা স্টাফ হতে পারে
  - প্রোডাক্ট আর পুরো UI/UX আমার ডিজাইন; AI-এর সাহায্যে (Claude Code) বানানো, আমার নির্দেশনায় তৈরি বাংলা React ফ্রন্টএন্ডসহ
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
