---
Title: "Indexes I wish I'd added sooner"
Description: "Three PostgreSQL indexes that turned slow booking queries into fast ones."
Published: "2025-12-08"
Topic: "databases"
Tags: [postgres, performance]
Draft: true
Sample: true
---
Three PostgreSQL indexes that turned slow booking queries into fast ones. This is sample content, written to show how a tech article looks on this site.

## The problem

Most tutorials skip this part, and then it shows up in a real project at the worst moment.[^1]

## What I do instead

```sql {title="indexes.sql"}
CREATE INDEX ix_bookings_slot_status
    ON bookings (slot_id, status)
    WHERE status <> 'cancelled';
```

::: tip
A partial index is often smaller and faster than the one you were about to add.
:::

## Where it breaks

It isn't free: it's slower to set up, and the first run takes a while. For a backend that has to be right, I take that trade every time.

[^1]: Usually the night before a demo.
