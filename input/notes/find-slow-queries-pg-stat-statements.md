---
Title: "Find slow queries with pg_stat_statements"
Description: "A short sample note."
Published: "2026-09-02"
Tags: [postgres]
Draft: true
Sample: true
---
A sample note: one thing worth remembering, in a few lines.

```sql
SELECT query, mean_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```
