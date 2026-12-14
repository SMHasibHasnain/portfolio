---
Title: "Sample: every ready-made block"
Description: A draft catalogue of the blocks a post or project can use, one of each. The syntax for every one is in BLOCKS.md at the root of the repo.
Published: 2026-11-30
Topic: tools
Tags: [meta]
Numbered: false
Draft: true
Sample: true
---

Every block below is a shortcode with an opening and, for most, a closing tag. They work in posts and in project pages alike. The full syntax for each one is in `BLOCKS.md` at the root of the repo.

<?! tldr ?>
- Forty-odd blocks, each one a real object: a ticket, a receipt, a test run.
- Write facts as `Key: Value`, split parts with `@ heading`.
- Nothing here needs JavaScript, except the copy buttons.
<?!/ tldr ?>

## Objects from the case studies

<?! browser url="chatrabash.vercel.app" ?>
Role: Backend, UI/UX, deployment
Team: 3
Endpoints: 63 in 11 controllers
<?!/ browser ?>

<?! terminal title="servicehub" ?>
$ dotnet test
# runs against a real PostgreSQL in Docker
Passed!  - Failed: 0, Passed: 56, Skipped: 0, Total: 56
<?!/ terminal ?>

<?! spec name="servicehub-bd" stamp="56 of 56 tests pass" ?>
Runtime: .NET 10
Database: PostgreSQL 17
Auth: JWT, refresh tokens
<?!/ spec ?>

<?! folder tab="client file" quote="He answered every message within the hour." by="A shop owner in Mirpur" ?>
Client: A bakery in Mirpur
Brief: Orders on WhatsApp were getting lost
Delivered: An order page and a daily summary
<?!/ folder ?>

<?! poster title="The Night Bus" kicker="Short film · 2024" quote="Best story, DIU Film Fest" by="Jury" ?>
Director: S M Hasib Hasnain
Runtime: 12 min
<?!/ poster ?>

<?! lab ?>
Question: Is AsNoTracking worth it for reads?
Method: BenchmarkDotNet, 10k rows
Finding: 2.2× faster, half the memory
<?!/ lab ?>

<?! paperpage venue="Undergraduate thesis · 2026" status="in-progress" authors="S M Hasib Hasnain; Supervisor Name" ?>
One paragraph on the problem, what was done and what was found.
<?!/ paperpage ?>

## Backend and code

<?! endpoint POST /api/bookings 201 auth="Customer" ?>
Books a slot. Returns 409 when someone got there first.
@ request
{ "slotId": 42, "note": "Window seat, please" }
@ response
{ "id": 1077, "status": "Pending", "slot": { "id": 42, "starts": "2026-03-04T10:00:00+06:00" } }
<?!/ endpoint ?>

<?! http ?>
@ request
GET /api/hostels/3/seats?free=true HTTP/1.1
Authorization: Bearer eyJhbGciOi...
@ response
HTTP/1.1 200 OK
Content-Type: application/json

[{ "room": "B-204", "seat": 2 }]
<?!/ http ?>

<?! tests title="ServiceHub.Tests" time="4.2 s" ?>
+ Booking_a_free_slot_returns_201
+ Booking_a_taken_slot_returns_409
+ Owner_sees_only_their_bookings
- Refund_after_cancel_is_issued
~ Sms_is_sent_on_confirm
<?!/ tests ?>

<?! tree title="ServiceHub" ?>
src/
  ServiceHub.Api/
    Program.cs  # the whole setup, 60 lines
    Endpoints/
      Bookings.cs
  * ServiceHub.Domain/  # no references to EF Core
    Booking.cs
tests/
  ServiceHub.Tests/
<?!/ tree ?>

<?! dbtable Bookings note="one row per slot taken" ?>
Id int pk
SlotId int fk Slots unique
CustomerId uuid fk Users
Status text # Pending, Confirmed, Cancelled
Note text null
<?!/ dbtable ?>

<?! diff lang="csharp" title="BookingService.cs" ?>
@ before
var slot = db.Slots.First(s => s.Id == id);
slot.Taken = true;
@ after
var rows = await db.Slots
    .Where(s => s.Id == id && !s.Taken)
    .ExecuteUpdateAsync(s => s.SetProperty(x => x.Taken, true));
if (rows == 0) return Conflict();
<?!/ diff ?>

<?! diff ?>
 services.AddDbContext<AppDb>(o => o
-    .UseSqlite(cs));
+    .UseNpgsql(cs)
+    .UseSnakeCaseNamingConvention());
<?!/ diff ?>

<?! bench title="Reading 10k rows" unit="ms" better="lower" ?>
Tracking | 41.2
AsNoTracking | 18.7 | 2.2× faster
Dapper | 16.9
<?!/ bench ?>

<?! error title="The INSERT that failed at midnight" ?>
Npgsql.PostgresException (0x80004005): 23505: duplicate key value violates unique constraint "IX_Bookings_SlotId"
@ what it meant
Two requests booked the same slot in the same millisecond. The check in C# passed for both.
@ the fix
Let the database decide: a unique index, and turn the exception into a `409 Conflict`.
<?!/ error ?>

<?! commit hash="a1b2c3d4" branch="main" date="4 Mar 2026" add=48 del=12 ?>
Book slots with one conditional UPDATE

The read-then-write let two customers take the same slot.
<?!/ commit ?>

<?! adr id="ADR-003" title="Store money as whole paisa" status="accepted" date="Feb 2026" ?>
@ context
Prices like ৳120.50 came back as 120.49999 after a round trip through `double`.
@ decision
Every amount is a `long` of paisa. Taka appear only when shown to a person.
@ consequences
No rounding bugs. Every API field gets a `Paisa` suffix, which is ugly but honest.
<?!/ adr ?>

## Research and AI

<?! model name="bangla-sentiment-small" link="https://huggingface.co" ?>
Base: xlm-roberta-base
Params: 278M
Data: 12k Bangla product reviews
Metric: Macro F1 0.87
License: MIT
<?!/ model ?>

<?! results better="higher" baseline="mBERT" caption="Test set, mean of 3 runs." ?>
| Model | Macro F1 | Accuracy |
| --- | --- | --- |
| mBERT | 0.81 | 0.84 |
| XLM-R base | 0.85 | 0.87 |
| **Ours** | 0.87 | 0.88 |
<?!/ results ?>

<?! confusion labels="positive; neutral; negative" ?>
50 3 1
4 41 6
0 5 47
<?!/ confusion ?>

Training loss went <?! sparkline values="2.1, 1.6, 1.2, 0.95, 0.81, 0.74, 0.7, 0.68" label="loss" /?> over eight epochs.

<?! sparkline values="0.62, 0.71, 0.77, 0.81, 0.84, 0.86, 0.87, 0.87" label="Validation F1 by epoch" size="large" /?>

<?! chat model="Claude" ?>
@ me
Why does my EF Core query load every column?
@ claude
Because `Include` loads the whole entity. Project to a DTO with `Select` and only those columns are read.
<?!/ chat ?>

<?! prompt title="Summarise a paper in six parts" ?>
@ system
You are a careful research assistant. Quote numbers exactly.
@ user
Summarise this paper as: one line, problem, method, results, weaknesses, open questions.
<?!/ prompt ?>

<?! hypothesis verdict="wrong" date="4 Mar 2026" ?>
@ I thought
A bigger batch size would train faster without hurting F1.
@ I tried
Batch 16 against 64, same learning rate, three seeds.
@ what happened
Faster, but F1 dropped from 0.87 to 0.83. The learning rate needed to scale too.
<?!/ hypothesis ?>

## Writing and stories

<?! timeline ?>
@ Jan 2026 | Started ServiceHub
The data model, on paper first.
@ Feb 2026 | First paying test user
@ Mar 2026 | 56 tests green
Every one against a real PostgreSQL.
<?!/ timeline ?>

<?! steps ?>
@ [x] Install the .NET 10 SDK
`sudo dnf install dotnet-sdk-10.0`
@ [x] Create the project
`dotnet new webapi -n ServiceHub.Api`
@ Add PostgreSQL
`dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL`
<?!/ steps ?>

<?! proscons ?>
@ pros
- One query, no race
- The database does the locking
@ cons
- Harder to read than `First()` and a save
- Needs EF Core 7 or later
<?!/ proscons ?>

<?! stats ?>
63 | endpoints
3 | roles
56 | tests | all green
11 | controllers
<?!/ stats ?>

<?! elevation title="দেবতা পাহাড়" unit="ft" note="বৃষ্টি হলে এই নামা প্রাণঘাতী। দড়ি ধরে নামতে হয়।" ?>
থুইসা পাড়া | 1200 | 0
চূড়া | 1900 | 1.2
ভেলাখুম | 700 | 1.5
আমিয়াখুম | 650 | 2.2
<?!/ elevation ?>

<?! receipt title="What the capstone cost" date="Dec 2025" ?>
Domain: ৳1,200
Hosting: ৳0
Tea: ৳2,340
Sleep: 41 hours
Total: worth it
<?!/ receipt ?>

<?! glossary ?>
Migration: ডেটাবেসের গঠন বদলানোর একটা ধাপ, কোড হিসেবে লেখা
Endpoint: একটা URL, যেখানে অ্যাপ অনুরোধ পাঠায়
Race condition: দুটো কাজ একসাথে চলে একে অপরের ফল নষ্ট করা
<?!/ glossary ?>

<?! flashcard q="What does AsNoTracking skip?" ?>
The change tracker. EF Core does not keep a copy of each row, so reads are faster and use less memory, but you cannot save changes to those objects.
<?!/ flashcard ?>

<?! ticket id="BUG-12" severity="high" status="fixed" title="Two customers booked the same slot" ?>
@ symptom
Two confirmations for 10:00 on 4 March.
@ cause
Read, check, then write, with no lock between them.
@ fix
A conditional UPDATE and a unique index.
@ lesson
If two requests can race, they will.
<?!/ ticket ?>

<?! messages title="Bakery owner" ?>
@ them 10:40
Bhai, the order page shows yesterday's cakes
@ me 10:42
Fixed. It was caching the menu for a day, now it is ten minutes
@ them 10:43
Thank you!
<?!/ messages ?>

Open the command palette with <?! keys Ctrl+Shift+P /?> and type the name.

<?! quote by="Edsger W. Dijkstra" source="The Humble Programmer" ?>
Program testing can be used to show the presence of bugs, but never to show their absence!
<?!/ quote ?>

Dividers, one for each look:

<?! divider /?>

<?! divider wave /?>

<?! divider pen /?>

<?! divider stitch /?>

<?! divider scissors /?>

<?! divider holes /?>

<?! divider torn /?>

<?! divider ledger /?>

<?! divider fleuron /?>

<?! divider trail /?>

<?! divider label "The next morning" /?>

<?! divider fade /?>

## Media cards

<?! movie title="The Night Bus" year=2024 director="A Director" runtime="112 min" genre="Drama" rating="4.5/5" watched="Mar 2026" ?>
A sample card. Write what stayed with you, not the plot.
<?!/ movie ?>

<?! movie title="A Sample Series" kind="series" year=2023 seasons="2 seasons" genre="Mystery" rating="8/10" ?>
Series work too; add seasons instead of a runtime.
<?!/ movie ?>

<?! book title="A Book About Design" author="An Author" year=2017 pages=432 status="reading" progress=60 ?>
The one idea I kept so far.
<?!/ book ?>

<?! album title="Monsoon Tapes" artist="A Band from Dhaka" year=2019 track="Rain on the Tin Roof" ?>
What I had on repeat while writing the booking code.
<?!/ album ?>

<?! podcast show="A Developer Podcast" episode="Testing against real databases" host="Two hosts" length="52 min" ?>
Worth it for the part on Testcontainers.
<?!/ podcast ?>

<?! place name="Nilgiri" where="Bandarban, Bangladesh" date="13·08·26" ?>
Clouds below the road. Tea was ৳30 and the best I have had.
<?!/ place ?>

<?! certificate title="Sample Course Certificate" issuer="An Online School" date="Jan 2026" id="ABC-123" link="https://example.com" ?>
Twelve weeks of a sample subject, with a final project.
<?!/ certificate ?>

<?! event name="A University Hackathon" date="12 Mar 2026" place="Dhaka" role="Backend" result="4th of 120" ?>
Thirty-six hours, one booking API, too much tea.
<?!/ event ?>

<?! app name="Obsidian" platform="Linux, Android" category="Notes" link="https://obsidian.md" price="free" ?>
Where every post starts.
<?!/ app ?>

<?! game title="A Sample Game" year=2020 studio="A Studio" platform="PC" hours=60 rating="5/5" ?>
The one I played through the exam break.
<?!/ game ?>

## Social posts and comments

<?! social platform="x" name="S M Hasib Hasnain" handle="@hasibhasnain" date="4 Mar 2026" replies=8 reposts=14 likes=120 views=9800 ?>
Spent the evening replacing a read-then-write with one conditional `UPDATE`. Double bookings: gone. Lines of code: fewer.
<?!/ social ?>

<?! social platform="linkedin" name="S M Hasib Hasnain" role="Backend developer · C#, .NET" date="2w" likes=212 comments=31 reposts=9 ?>
I just shipped ServiceHub BD: a booking marketplace with 56 integration tests running against a real PostgreSQL.

Three things I learned:
- Let the database settle races
- Test against the real thing
- Write it down as you go
<?!/ social ?>

<?! social platform="facebook" name="A Reader" date="Yesterday" likes=48 comments=6 shares=2 ?>
This post on EF Core migrations finally made it click for me. Sharing with my batch.
<?!/ social ?>

<?! social platform="reddit" sub="dotnet" handle="u/hasib" date="5h" score=342 comments=57 title="Why I stopped mocking the database in my integration tests" ?>
After two years of mocks that lied to me, I switched to Testcontainers. Here's what changed.
<?!/ social ?>

<?! social platform="instagram" handle="hasib.codes" likes=86 comments=4 date="2 days ago" ?>
Desk at 2 a.m., tests green. #dotnet
<?!/ social ?>

<?! comments platform="youtube" title="3 comments" ?>
@ A Reader | 2 days ago | 34 | pinned
The part about conditional updates saved my semester project.
@ > S M Hasib Hasnain | 1 day ago | 5 | author
Glad it helped! The index is the real hero.
@ >> A Reader | 1 day ago | 1
Adding it tonight.
@ Another Reader | 3 hours ago | 2
Could you do one on Dapper?
<?!/ comments ?>

<?! comments platform="github" title="Issue #12 · Double bookings" ?>
@ a-contributor | 3 days ago
Two confirmations for the same slot at 10:00.
@ SMHasibHasnain | 2 days ago | | author
Fixed in a1b2c3d with a conditional update and a unique index.
<?!/ comments ?>

<?! comments platform="stackoverflow" title="1 answer" ?>
@ S M Hasib Hasnain | answered Mar 4 | 27 | accepted
Use `ExecuteUpdateAsync` with the condition in the `Where`. It runs as one statement, so two requests can't both win.
<?!/ comments ?>

## Embeds

Nothing below loads from another site until you press play.

<?! yt aircAruvnKk title="But what is a neural network?" caption="3Blue1Brown on the basics." /?>

<?! spotify https://open.spotify.com/track/0000000000000000000000 title="A sample track" artist="replace with a real link" /?>

<?! map q="Nilgiri, Bandarban" title="Nilgiri, Bandarban" caption="Where the postcard came from." /?>

<?! pen user="someone" id="abcdef" title="A sample pen" /?>

<?! frame src="https://chatrabash.vercel.app" title="Chatrabash, live" ratio="16 / 10" /?>

<?! repo DIU-Durnibar/Chatrabash lang="C#" topics="aspnetcore; jwt; react" ?>
A hostel management platform for student hostels.
<?!/ repo ?>

<?! linkcard https://learn.microsoft.com/ef/core/ title="EF Core documentation" site="Microsoft Learn" ?>
Everything about Entity Framework Core, from your first model to performance.
<?!/ linkcard ?>

<?! pdf /assets/S_M_Hasib_Hasnain_CV.pdf title="My CV" pages=2 /?>
