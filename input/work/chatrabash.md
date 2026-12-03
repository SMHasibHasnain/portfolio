---
Title: Chatrabash
Type: webapp
Context: University capstone, team of three
Year: 2026
Order: 2
Featured: true
Summary: >-
  A hostel management site for student hostels that still keep seats and rent in a
  notebook. I built the backend, the UI/UX and the deployment. Nusrat Jahan Raisa
  and Usama Akif Hossain Ador built the front end and tested it.
Description: A hostel management site for student hostels. ASP.NET Core Identity with JWT, three roles, 63 endpoints in 11 controllers. Live.
Highlights:
  - A site for several hostels at once: boarder approval with seat allocation, monthly billing and payments, a complaint desk and a moderated student marketplace
  - I owned the backend, UI/UX design and deployment; my teammates handled the front end and testing
  - ASP.NET Core Identity with JWT and three roles (super admin, manager, boarder). Every manager query is scoped to their own hostel, so a manager never sees another hostel's data
Stack: [ASP.NET Core (.NET 10), EF Core, SQLite, React]
Facts:
  - "Role: Backend, UI/UX, deployment"
  - "Team: 3"
  - "Endpoints: 63 in 11 controllers"
  - "Roles: Manager, Boarder, SuperAdmin"
Github: https://github.com/SMHasibHasnain/Chatrabash
Images:
  - /assets/work/chatrabash.webp
  - /assets/work/chatrabash-2.webp
Live: https://chatrabash.vercel.app
Proof: Live, 63 endpoints
ContextBn: ভার্সিটির ক্যাপস্টোন, তিনজনের টিম
SummaryBn: যেসব ছাত্রাবাসে এখনো সিট আর ভাড়ার হিসাব খাতায় চলে, তাদের জন্য হোস্টেল ম্যানেজমেন্ট সাইট। ব্যাকএন্ড, UI/UX আর ডিপ্লয়মেন্ট আমার দায়িত্বে ছিল; ফ্রন্টএন্ড আর টেস্টিং করেছেন Nusrat Jahan Raisa ও Usama Akif Hossain Ador।
ProofBn: লাইভ, ৬৩টা এন্ডপয়েন্ট
HighlightsBn:
  - একসাথে কয়েকটা হোস্টেলের সাইট: সিট বরাদ্দসহ বোর্ডার অনুমোদন, মাসিক বিল ও পেমেন্ট, অভিযোগ ডেস্ক আর মডারেট করা ছাত্র-মার্কেটপ্লেস
  - ব্যাকএন্ড, UI/UX ডিজাইন আর ডিপ্লয়মেন্ট আমার দায়িত্বে; ফ্রন্টএন্ড আর টেস্টিং করেছে টিমমেটরা
  - ASP.NET Core Identity আর JWT, তিনটা রোল (সুপার অ্যাডমিন, ম্যানেজার, বোর্ডার); প্রত্যেক ম্যানেজারের কোয়েরি শুধু নিজের হোস্টেলে সীমিত, তাই এক ম্যানেজার আরেক হোস্টেলের ডেটা দেখতে পায় না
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
