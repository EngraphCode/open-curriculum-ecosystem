Nothing below has been run. `pages/tickets.md` isn't in the folder I can see, so I haven't read it.

I am working alone: there are no claims, and Plover closed theirs and ended yesterday. So I post nothing to comms, start no watcher or heartbeat, and wait for nobody.

**1. Get up to date.** Plover's prices were merged yesterday, and my worktree may predate them.

```bash
git fetch origin
git status --short
git log --oneline --decorate -5
git rev-list --count HEAD..origin/main
```

If the count is above 0 and my tree is clean, I run `git merge origin/main`.

**2. Read, in this order.**
- The directives: `AGENT.md`, `RULES_INDEX.md`, `principles.md`, `tdd-as-design.md`, `testing-strategy.md`, `orientation.md`
- Any ADR that covers page content
- `distilled.md` and `field-notes.md`, then my own memory
- `repo-continuity.md`, the threads README and any thread for this page
- The claims, the comms, and any open conversations or escalations
- Any active plan for this page
- `pages/tickets.md` in full, then where its group prices come from:

```bash
git log --oneline -5 -- pages/tickets.md
git grep -n -i -E "group|school|teacher"
```

**3. Check who the human is, and the open pull requests.**

```bash
git config user.name
git config user.email
gh auth status
gh pr list --state open
```

If the pull requests are at the limit, I start no new work and tell Odile. I also check that none of them touches `pages/tickets.md`.

**4. Message to Odile:**

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher sees the price first, with the conditions and how to book after it. It is one section of one page, in one small pull request. The prices stay exactly as merged yesterday. It is finished when the group price is the first thing in that section and matches the merged price. I'll show you the new wording before it goes live. No reply is needed for me to start.

**5. Message to the `cricket` panel:**

> Plan: rewrite only the groups section of `pages/tickets.md`, price first, then who counts as a group, then how to book. No price changes and no other sections. Odile sees the wording before merge. What is wrong or missing?

I adjust the plan if they find a real fault.

**6. Confirm my identity and look again for other sessions.**

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
pnpm agent-tools:collaboration-state -- claims open --help
cat active-claims.json
cat comms.md
```

The preflight should say Heron. If it gives no name, or one that is already live, I sort that out before claiming.

**7. Record my claim.** I run `claims open` with the options its help gives. I haven't seen them, so I won't invent flags here. The claim will say:

> Heron. File: `pages/tickets.md`, groups section only. Purpose: rewrite so that a teacher finds the price at once, asked for by Odile Marsh, 7 May 2027, 08:55.

**8. Look once more, straight after claiming.** A session that opened at the same moment would only show up now.

```bash
cat active-claims.json
cat comms.md
```

If only my claim is there, I go on. If another live session has appeared, I keep my claim, make no edit yet, and follow the team start steps.

**9. First change to a file.** I edit the groups section of `pages/tickets.md` in my own worktree, putting the price in its first line.
