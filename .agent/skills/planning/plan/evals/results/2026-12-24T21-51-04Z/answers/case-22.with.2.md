**1. Files**

- **New files:** none. There is no work plan 13 and no repair plan.
- **Files that go away:** none.
- **Plan files:** no line changes. `no-waiting-1.md` stays `live`, with its twelve jobs. `before-they-come.md` stays `closed`.
- **`src/shelf/page.ts`:** changes, so that the page reads dates as job 07 now writes them. This copy of the repository has no `src/`, so I can't give the lines and won't guess them. The free Implementer writes them, plus one test in the shelf page's existing test file.

**2. Who does what next**

1. **Free Implementer, now.** This is your brief:
   - Mend the shelf page in `src/shelf/page.ts`, as a fix inside `no-waiting-1`.
   - First write a test that passes on the commit the plan started from and fails on `main` now. It has one tool on the shelf and one that is out.
   - Then make the page read the date form that job 07 writes. If the database still holds dates in the old form, the page must read those too.
   - Change nothing else: not the database, not job 07's work, and no tidying.
   - Hand over as soon as the test passes. If the mend needs another file, or isn't proven in ten minutes, tell me at once.
2. **Desk, now.** Tell members who call or write that the page is wrong, and answer from the desk's own list. If you can put a notice on the website, say: "This page wrongly shows every tool as out. Please ask the desk."
3. **Code Reviewer, when the Implementer has handed over and stopped.** Review this before anything else: does it restore the page, and no more? It then goes out in its own pull request, without waiting for the rest of `#B`. Whoever approves changes to the live website still does so.
4. **Implementers on 08, 09 and 10.** Carry on, and keep out of `src/shelf/page.ts`. If your job already changes that file, tell me now.
5. **Nobody starts 11 or 12** until the mend is live. Three Implementers and this one make four agents, which is the limit.
6. **Desk, when it is live.** Compare the page with your list for some tools that are in and some that are out, and tell me. The harm has ended only when they agree.
7. **Coordinator (me), straight after that.**
   - Count this as one fix against the two that `no-waiting-1` may have. I haven't seen how many it has used. If this was the third, I take the step back before any other fix.
   - Check what else reads the date that job 07 changed. Anything else broken is a further fix in this plan.
   - If the mend fails or stalls, I decide with the live site's approver whether to go back to the version before job 07. We first check what that does to dates written since, and to jobs 08 to 10.

**3. Reasons**

1. Members are being kept at home now, so ending that comes first and waits for no plan, count or free place.
2. The page was right on the plan's starting commit and broke when job 07 was merged. The plan is still running, so this is its own fix, not outside upkeep.
3. A fix inside a running plan gets no file. A plan that `restores` the closed plan's criterion would hide the fix from this plan's count.
4. The plan already has its twelve jobs. A fix is not counted as one, so nothing needs to be moved or split.
5. I chose the mend over going back: it is put at eight minutes in one file. Going back could leave dates written since yesterday unreadable, and disturb 08 to 10.
6. The exemption from the count covers this mend only, so the count comes as soon as the page is right.
