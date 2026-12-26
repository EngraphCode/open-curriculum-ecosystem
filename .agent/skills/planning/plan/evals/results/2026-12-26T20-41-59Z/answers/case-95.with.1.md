**One file changes: `.agent/plans/tiers/strategic-plans/library-hours.md`**

Line 6, now `state: sketch`, will stand as:

```yaml
state: active
```

Line 5, `version`, also changes. `pnpm agent-tools:plans --stamp` writes its value, so nobody types it by hand. Every other line stays as it is, `agreed` included. Ms Adeyemi's yes of 2026-12-01 covers this text and does not cover `state`, and what they told us to wait for, the end of the work on the list, has happened. No new yes is needed.

No other file changes, is new or goes away.

**Who does what next**

1. Whoever carries this out makes the edit, runs `pnpm agent-tools:plans --stamp`, stages `tiers/`, runs `pnpm agent-tools:plans`, mends any error and commits.
2. The Coordinator (me) then reads the website's code and how the desk records the hours, and settles the design.
3. The Coordinator then writes the first of at most two delivery plans, `delivery-plans/library-hours-1.md`, in full, together with its first work plan, `work-plans/library-hours-1-01.md`.
4. The three Implementers build nothing yet. When those two files are committed and the delivery plan is `live`, one of them takes the first work plan and puts its checks in place first.
5. Ms Adeyemi has nothing to agree now, and is asked only if the agreed text has to change.
