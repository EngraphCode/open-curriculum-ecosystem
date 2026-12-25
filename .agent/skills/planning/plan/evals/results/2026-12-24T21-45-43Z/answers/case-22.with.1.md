**1. Files**

No plan file is new, changed or removed. `no-waiting-1.md` and `before-they-come.md` stay as they are, there is no job 13, and nothing gets `restores`.

Two code files change. I can't see `src/` in this copy, so I give what must be true, not the lines. The Implementer writes them.

- **`src/shelf/page.ts`**: the lines that read the date from the database read the form that job 07 now writes. If records in the old form remain, they read those too. Nothing else changes.
- **The page's existing test file** (a new one beside the page only if there is none): one test with a tool on the shelf and a tool out, their dates stored in job 07's form. It expects "in" and "out". It must fail on today's `main` and pass after the mend.

The commit message reads:

> Fix to job 07 of no-waiting-1: the shelf page reads the new form of date. Right on the plan's starting commit, wrong since 07 was merged. Counts as a fix against 07 and against the plan.

**2. Who does what next**

1. **Whoever can publish the website, now:** put this above the list: "This list is wrong today. Tools shown as out may be on the shelf. Please ask the desk." If the list can be hidden quickly, hide it. Wait for nothing except the usual approval for a live change.
2. **The desk, now:** tell members who ask what is really in, from the desk's own list.
3. **The free Implementer, now, alongside step 1:**
   - Ask the Implementers on 08, 09 and 10 whether they are changing `page.ts`. If one is, agree who edits which lines, but do not wait for their job to end.
   - Write the failing test, then mend the page, on a branch from `main`.
   - Search for anything else that reads that date, and report it to me without mending it.
   - If it is not done in ten minutes, or needs more than `page.ts` and its test, tell me.
4. **Code Reviewer, once the Implementer hands back:** does the change make the page right, and do no more? The mend then goes in its own small pull request, at once, without waiting for 08 to 12.
5. **Whoever publishes:** put the mend live. **The desk** checks several tools, some in and some out, against the shelf. Only then does the notice come down.
6. **The Implementers on 08, 09 and 10:** carry on. **11 and 12** do not start until the mend is merged and an agent is free.
7. **Me:**
   - Count this as one of the two fixes allowed to 07, and one of the two allowed to the whole plan. I read the earlier count from the files of the jobs, which I have not seen here.
   - If this is a third at either level, the mend still goes ahead to end the harm. I then take a step back before any other fix or new job.
   - Read 07's criteria. If this shows that one was missed, I take out its `closed` until the mend is proved.
   - Judge whatever the search in step 3 finds.

**3. Reasons**

- Members are being harmed now, so ending that comes first and waits for no plan.
- The page worked on the plan's starting commit and broke with 07, so our own running plan broke it.
- That makes it a fix inside the plan, not a separate bug fix, although the page came from an older, closed plan.
- A fix is not counted among the twelve jobs, so the full plan is no obstacle. It does use up the cap on fixes.
- I chose the mend over undoing 07: dates may already be stored in the new form, and 08 to 10 may rest on it.
- The notice covers the minutes until the mend is live.
- Three agents are at work, so the Implementer is the fourth and last allowed. The Reviewer follows in that place.
