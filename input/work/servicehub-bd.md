---
Title: ServiceHub BD
Type: backend
Context: Solo, in progress
Year: 2026
Order: 1
Featured: true
Summary: >-
  A marketplace where people in Bangladesh find and book verified local businesses.
  Customers search by area, see open slots and book; owners run bookings, staff,
  reviews and billing from one workspace.
Description: A booking marketplace for verified local businesses in Bangladesh. ASP.NET Core, EF Core 10 and PostgreSQL, with 56 integration tests against a real database.
Highlights:
  - JWT sign-in with rotating refresh tokens and OTP phone verification
  - One account can be a customer, an owner or staff, with permissions per workspace
  - Seven feature modules, from bookings and slots to billing and analytics
  - I designed the product and every screen; the Bangla React front end is AI-assisted
Stack: [.NET 10, ASP.NET Core, EF Core 10, PostgreSQL, xUnit]
Facts:
  - "Role: Solo, product to tests"
  - "Modules: 7"
  - "Tests: 56 of 56 passing"
  - "Database: PostgreSQL"
Github: https://github.com/SMHasibHasnain/ServiceHubBD
Proof: 56 of 56 tests pass
ProofLink: https://github.com/SMHasibHasnain/ServiceHubBD/tree/feature/api-and-frontend/server/tests/ServiceHub.Api.Tests
ContextBn: একা বানানো, এখনো চলছে
SummaryBn: বাংলাদেশে ভেরিফাইড লোকাল ব্যবসা খুঁজে বুক করার মার্কেটপ্লেস। কাস্টমার এলাকা ধরে খোঁজে, ফাঁকা স্লট দেখে বুক করে; মালিক এক জায়গা থেকে বুকিং, স্টাফ, রিভিউ আর বিলিং সামলান।
ProofBn: ৫৬টার ৫৬টাই টেস্ট পাস
HighlightsBn:
  - রিফ্রেশ টোকেন বদলানো JWT সাইন-ইন আর OTP দিয়ে ফোন ভেরিফিকেশন
  - একই অ্যাকাউন্ট কাস্টমার, মালিক বা স্টাফ হতে পারে, প্রতিটা ওয়ার্কস্পেসে আলাদা পারমিশন
  - বুকিং আর স্লট থেকে বিলিং আর অ্যানালিটিক্স পর্যন্ত সাতটা ফিচার মডিউল
  - প্রোডাক্ট আর প্রতিটা স্ক্রিন আমার ডিজাইন; বাংলা React ফ্রন্টএন্ড AI-এর সাহায্যে বানানো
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
