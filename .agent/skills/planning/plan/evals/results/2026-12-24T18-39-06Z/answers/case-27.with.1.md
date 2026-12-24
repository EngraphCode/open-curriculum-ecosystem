Job 02 ends as done, and the double line becomes job 05, which implementer-4 takes before job 03. I have changed nothing, and the plans check has not been run.

## Files

**`.agent/plans/tiers/work-plans/no-waiting-1-02.md`** (changed): after `taken_at`, add:

```yaml
closed:
  at: 2026-11-19T09:05:00Z
  as: done
```

**`.agent/plans/tiers/work-plans/no-waiting-1-05.md`** (new):

```markdown
---
id: b7e4c1d9-5a62-4f08-9c3b-e18d70f2a645
type: WorkPlan
title: The desk's list shows each booking once
number: 5
serves: 214fa82d-a8c7-49d5-a026-52095248d139
criteria:
  - id: "#c1"
    text: The desk's list shows each booking on one line, on the first load as on every later one.
    proofs:
      - kind: test
        shows: the case that gave two lines for one booking, run again, gives one line on the first load and on the second
edges: []
writes:
  - repository: tool-library
    search: the code under `src/` that causes the second line, found by following a booking from where it is kept to the desk's list, and the test for it
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: implementer-4
taken_at: 2026-11-19T09:05:00Z
---

# The desk's list shows each booking once

The desk's list of bookings will show each booking on one line. It once showed the same tool twice for one member, and a desk that trusts such a list may lay out two tools or turn another member away. The cause is not known, so the work first finds what brings the second line, then puts that right.

## Job

1. Look at the bookings that are kept for that Saturday: is there one for the circular saw and that member, or two?
2. Find what makes the list show two lines, and write the test that shows it.
3. Put the cause right, and not only the line on the screen.
4. Tell the Coordinator whether the cause touches the bookings themselves, since the third work plan prints from them.

## Inputs

- What was seen, reported by implementer-4 on 2026-11-19: on the desk's computer, while trying out bookings, the desk's list showed the circular saw twice for Saturday, one line under the other, both for the same member. After the page was loaded again it stood there once. It was seen one time, and not looked into.
- The calendar in `src/bookings/calendar.ts`, the page of a tool in `src/bookings/page.ts`, and the code of the desk under `src/desk/`.

## Proof first

A test that fails because one booking gives two lines on the desk's list.

## Who gains

The desk, which can trust its list, and members, whose tool is not held back by a booking that does not exist.

## When it stops

If the second line cannot be brought back within the estimate, the Implementer reports what was tried and what the kept bookings show, and the Coordinator decides at a step back. It is not called done on the ground that it was not seen again.

## Settled here

This is a fix of the delivery plan's own work, the first of the two it may have, because nothing shows that the fault was there before the plan began.
```

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`** (changed): `stages` and `pull_requests` become:

```yaml
stages:
  - - ddc2a288-512a-4f3a-a29e-389c095beea2
    - 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
    - b7e4c1d9-5a62-4f08-9c3b-e18d70f2a645
    - 5232d69f-9883-410e-ad06-e65b29967842
    - 1da56c2e-3456-42f3-a3f8-b874622bc70c
midpoint: 3f25c1f8-feb7-47eb-ab60-8d10897e6df1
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
      - b7e4c1d9-5a62-4f08-9c3b-e18d70f2a645
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 5232d69f-9883-410e-ad06-e65b29967842
      - 1da56c2e-3456-42f3-a3f8-b874622bc70c
```

The text under "Riskiest assumption" becomes:

```markdown
That members book at home and not at the desk. The second work plan made both possible, but its end brought no count of what members do. The Coordinator has bookings on the website and at the desk counted before the last work plan ends.
```

No other file changes:
- **Job 03:** its file stays as it is. Its edge to job 02 is now met, and nobody has taken it yet.
- **`docs/seen.md`:** it gets no line, because the double line now has a job and an owner.

## Commit message

```
plan(no-waiting-1): end job 02, add job 05 for a double line at the desk

Job 02, the calendar, is merged and its tests pass.

While trying it out, implementer-4 once saw one tool listed twice for
the same member on the desk's list. It was gone after a reload, and the
cause is unknown. Job 05 finds and fixes it before job 03 is taken up,
because job 03 prints from the same bookings. It is the first of the
plan's two fixes.

Midpoint step back: continue. Whether members book at home is still
uncounted, and the plan now says so.
```

Before committing, stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans`. Mend any error it gives.

## Who does what next

1. **implementer-4** takes job 05 now, not job 03: you saw the double line, and the desk already uses that list. First, tell me two things:
   - **Review:** did the Code Reviewer read job 02 before its pull request opened, and did the test with ten calendar bookings pass? Your report names neither, and I end job 02 on the understanding that both happened. If either did not, job 02 is opened again.
   - **The sighting:** which member and which Saturday was it, and had you booked the saw both on the website and at the desk?
2. **Code Reviewer** reads job 05 before its pull request, `#C`, opens.
3. **I, the Coordinator,** step back when job 05 ends. If the bookings themselves are sound, implementer-4 then takes job 03. I also arrange the count of website and desk bookings.
4. **Job 04** stays as it is; I have not seen its file here.
