---
Title: Chatrabash
Type: webapp
Context: University capstone, team of three
Order: 2
Featured: true
Summary: >-
  A hostel management platform for student hostels that still run seats and rent
  out of a notebook. I owned the backend, UI/UX and deployment; Nusrat Jahan Raisa
  and Usama Akif Hossain Ador built the front end and tested it.
Description: A hostel management platform for student hostels. ASP.NET Core Identity with JWT, three roles, 63 endpoints in 11 controllers. Live.
Highlights:
  - Boarder approval with seat allocation, and monthly bills with partial payments
  - ASP.NET Core Identity with JWT and three roles; each manager sees only their own hostel
  - A complaint desk and a student marketplace that managers moderate
Stack: [ASP.NET Core (.NET 10), EF Core, SQLite, React]
Facts:
  - "Role: Backend, UI/UX, deployment"
  - "Team: 3"
  - "Endpoints: 63 in 11 controllers"
  - "Roles: Manager, Boarder, SuperAdmin"
Github: https://github.com/DIU-Durnibar/Chatrabash
Live: https://chatrabash.vercel.app
Proof: Live, 63 endpoints
ContextBn: ভার্সিটির ক্যাপস্টোন, তিনজনের টিম
SummaryBn: যেসব ছাত্রাবাসে এখনো সিট আর ভাড়ার হিসাব খাতায় চলে, তাদের জন্য হোস্টেল ম্যানেজমেন্ট প্ল্যাটফর্ম। ব্যাকএন্ড, UI/UX আর ডিপ্লয়মেন্ট আমার দায়িত্বে ছিল; ফ্রন্টএন্ড আর টেস্টিং করেছেন Nusrat Jahan Raisa ও Usama Akif Hossain Ador।
ProofBn: লাইভ, ৬৩টা এন্ডপয়েন্ট
HighlightsBn:
  - বোর্ডার অনুমোদন আর সিট বরাদ্দ, আংশিক পেমেন্টসহ মাসিক বিল
  - ASP.NET Core Identity আর JWT, তিনটা রোল; প্রত্যেক ম্যানেজার শুধু নিজের হোস্টেল দেখেন
  - অভিযোগ ডেস্ক, আর ম্যানেজারদের মডারেট করা ছাত্র-মার্কেটপ্লেস
---
## Who can call what

63 endpoints in 11 controllers; three roles decide who can call what. A few of them, copied from the `[Authorize]` attributes in the repo:

| Endpoint | Role |
| --- | --- |
| `POST /api/manager/approve-user/{userId}` | Manager |
| `POST /api/billing/generate-bulk` | Manager |
| `POST /api/billing/pay` | Manager |
| `PUT /api/marketplace/manage/ads/{adId}/approve` | Manager |
| `GET /api/boarder/my-bills` | Boarder |
| `POST /api/complaints` | Boarder |
| `PATCH /api/superadmin/hostels/{hostelId}/status` | SuperAdmin |

## The team

I owned the backend, UI/UX and deployment. Nusrat Jahan Raisa and Usama Akif Hossain Ador built the front end and tested it.
