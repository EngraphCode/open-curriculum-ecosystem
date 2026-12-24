One file changes.

**`.agent/plans/tiers/work-plans/due-back-1-01.md`**: add these three lines to the front matter, straight after `taken_at: 2026-11-19T09:12:00Z` and before the closing `---`:

```yaml
closed:
  at: 2026-11-19T14:05:00Z
  as: done
```

Every other line stays as it is, including `taken_by` and `taken_at`. Neither `due-back-1.md` nor `due-back-1-02.md` changes: the delivery plan is still `live`, and the second plan keeps its edge, which is now met because the plan it points to is closed.

**What can happen next:** The Coordinator makes the step back due now, which is both the first work plan's checkpoint and the midpoint. If the decision is to go on, `due-back-1-02.md` (the message the day before a tool is due) no longer waits for anything and an Implementer can take it, while the delivery plan stays open until that work has ended and its own late-loans criterion is proven.
