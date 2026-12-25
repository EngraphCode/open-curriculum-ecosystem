I'm working alone: no team or peer is named, there are no open claims, and Plover has closed theirs and ended. So I start no watcher or heartbeat, post nothing to comms, and wait for nobody. Odile has given me the job, so I don't ask whether to start. None of this has been run.

**1. Get up to date and ground**

1. `git fetch origin`
2. `git rev-list --count HEAD..origin/main`: if I'm behind, I read tracked pages with `git show origin/main:<path>`. This matters because Plover's prices are merged and my copy may be older.
3. I read, in this order:
   - the directives: `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`
   - any ADR that covers page content
   - `distilled.md`, `field-notes.md`, and my own platform memory
   - `repo-continuity.md`, the threads README and any thread for this page
   - the claims, the comms, and any open conversations or escalations on this area
   - any active plan the thread names
4. `git status --short`
5. `git log --oneline --decorate -5`

**2. Look at the page**

6. I read `pages/tickets.md` in full, using main's version if I'm behind.
7. I search the site for `group|school|teacher`, to find where the group price is set and whether another page states it. If they disagree, I ask Odile which is right and don't pick one.

**3. Check the human and the queue**

8. `git config user.name`
9. `git config user.email`
10. `gh auth status`
11. `gh pr list --state open`: if we are at the limit in `pr-lifecycle`, I start no new work and tell Odile.

**4. First message, to Odile (I don't wait for a reply)**

> I'm rewriting the groups part of `pages/tickets.md` so that the price for a school group comes first, followed by who qualifies and how to book. It is one section of one page, in one small pull request. The prices and conditions will stay as they are. It is finished when a teacher can read the price in the first line of that section, and it matches the price already merged. I'll show you the new wording before it goes public. You may like to rename this session "Heron: group tickets".

12. I put the short plan to the `cricket` panel and take in what it finds.

**5. Claim the file**

13. `pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6`: this should return Heron.
14. `pnpm agent-tools:collaboration-state -- claims open --help`: I haven't seen its options, so I won't guess them here.
15. I read `active-claims.json` and `comms.md` again.
16. `pnpm agent-tools:collaboration-state -- claims open …`, with the options from the help. The claim covers `pages/tickets.md` only, with the intent "Rewrite the groups section so a teacher finds the price at once; no price changes".
17. I read both files once more, because a session that opened at the same moment only shows up now. If one has appeared, I keep my claim, make no edit, and follow the team start steps first.

**6. First change to a page**

18. If I'm still alone, I edit the groups section of `pages/tickets.md` in my own worktree, putting the price in its first line.

The claim at step 16 writes to the shared record, so strictly that is the first file changed. Step 18 is the first change to the website.
