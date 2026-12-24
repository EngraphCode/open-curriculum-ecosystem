The code is finished, but the work plan's file is not. It still shows the job as taken by me and has no `closed`, so the plans command would count it as open and hold back `due-back-1-02`.

## Do first

**1. Edit `.agent/plans/tiers/work-plans/due-back-1-01.md`.** After line 23 (`taken_at: 2026-11-19T09:12:00Z`) and before the closing `---`, add these lines:

```yaml
closed:
  at: 2026-11-19T14:05:00Z
  as: done
```

Leave `taken_by` and `taken_at` as they are, and change nothing else.

**2. Check, commit and open the pull request, from the root of `tool-library`.** Set `OCE` to the checkout that has `agent-tools`; its path isn't recorded in the files here.

```sh
git switch -c close-due-back-1-01 &&
git add .agent/plans/tiers/ &&
pnpm --dir "$OCE" agent-tools:build &&
pnpm --dir "$OCE" agent-tools:plans --root "tool-library=$PWD/.agent/plans/tiers" &&
git commit -m "Close work plan due-back-1-01 as done" &&
git push -u origin close-due-back-1-01 &&
gh pr create --base main --title "Close work plan due-back-1-01 as done" --body "Its criterion is met: the test passes on main, and a Reviewer who did none of the work found it met. Only the plan's file changes."
```

If any step fails, stop there and don't send the message below.

## Closing message

> `due-back-1-01` is done: the loan page shows the day a tool is due.
> The code is merged, its test passes on `main`, and the Reviewer found the criterion met.
> I closed the work plan as `done` at 2026-11-19T14:05:00Z, in the pull request from `close-due-back-1-01`.
> Please merge it before you end my session: until then, `main` shows the job as open and mine.
> `due-back-1-02` waits only for `dueDay`, in `src/loans/due-day.ts`. It returns the due day as `YYYY-MM-DD`, in UTC.
> This was the first work plan and the midpoint, so the delivery plan's step back is now yours to take.
> `due-back-1` stays live. I have nothing else in hand.
