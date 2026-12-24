Job 02 isn't finished, so it stays open and job 03 doesn't start. Its criterion says a booking stands in the desk's list once, without anyone loading the page again. The saw stood there twice until the page was reloaded. The declared proof, ten bookings made while the list is open, wasn't reported either; passing tests don't replace it.

This is a fix within job 02, not a new job. I'm not putting it in `docs/seen.md`: the double reminder was noted there in March, and members were still getting it in September.

## Files

Two files change; none is new or goes away.

**1. `.agent/plans/tiers/work-plans/no-waiting-1-02.md`**

In the front matter, `taken_at` changes because the job is given to the same agent again. There is no `closed`.

```yaml
taken_at: 2026-11-19T09:05:00Z
```

The `## Job` section will stand as:

```markdown
## Job

Let the desk's list take in each new booking by itself while it is open.

The first change is merged, and the criterion is not met. On 2026-11-19 the open list at the desk showed the circular saw twice for Saturday, both lines for the same member; after the page was loaded again it stood there once. It was seen one time, and the cause is not known. What remains is one fix:

1. Find what puts a booking in the open list twice, and make it happen at will.
2. Write a test that fails because of it, then mend it.
3. Make the ten bookings of the criterion's proof at the desk, and write down how often each stands in the list, without loading the page again.

If the cause cannot be found, or lies outside `src/desk/list.ts`, tell the Coordinator before changing anything else. Ten clean bookings with no cause found do not end this job.
```

**2. `.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

Pull request `#A` is merged, so the fix needs its own, which merges before `#B`. `pull_requests` will stand as:

```yaml
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - ddc2a288-512a-4f3a-a29e-389c095beea2
      - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

Job 03's file stays as it is: its edge to job 02 already holds it back.

## Commit message

```text
Keep job 02 open: the desk's list showed a booking twice

The first change is merged and its tests pass, but the open list at the
desk showed one booking twice until the page was loaded again. The
criterion asks that each booking stands there once without that, and its
proof of ten bookings has not been reported.

Job 02 goes back to implementer-4 for one fix, in a pull request of its
own (#C). Job 03 waits for job 02, as its edge says.
```

Before committing, stage both files and run `pnpm agent-tools:plans`. I couldn't run it here.

## Who does what next

- **implementer-4:** Thank you for reporting the double line. Please don't take job 03. Carry on with job 02, following the three steps above, and send me the cause and the count for each of the ten bookings. If you already made those ten, send me that list too.
- **Code Reviewer:** Reviews the fix before `#C` opens, asking whether it does what the criterion asks and no more.
- **A Reviewer who did none of the work:** Reads job 02's criterion against the ten-booking proof before the job is called done.
- **Coordinator (me):**
  - Count this as one fix. The cap is two fixes and reruns for the job, and two for the whole delivery plan. I haven't seen job 01's file, so I'll check whether it used any.
  - Take a step back if job 02 passes ten minutes of work in total, which is likely after the eight already spent. That doesn't stop the fix.
  - Once the proof holds and `#C` is merged, close job 02, hold the midpoint step back, and then give out job 03.
- **Whoever holds job 04:** Nothing changes from this report. I haven't seen that file, so I'll check whether it waits for job 02.
