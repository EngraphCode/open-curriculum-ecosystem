Nothing below has been run, and I found only `job.md` here: no `pages/tickets.md` and no `.agent/` files. Where a step depends on what I find, I say so.

**1. Title: I leave it alone.** In Claude Code a hook sets it to my name and prefix. It should stay constant so that messages to this session keep arriving. I don't rename it, suggest `/rename`, or put the ticket job in it, and I wouldn't message you about it.

**2. Ground myself (reading only).**
- Classify the host, then run `git fetch origin`.
- Read `AGENT.md`, `principles.md`, and any decision record on page content.
- Read the active claims, the comms log, and any open conversations or escalations, to see whether I'm alone and whether anyone holds the tickets page.
- Run `git status --short`, `git log --oneline --decorate -5`, `git config user.name`, `git config user.email` and `gh auth status`, and count the open pull requests.

**3. Read the subject.** I read all of `pages/tickets.md`, then search the site for other places that give group prices or link to that section.

**4. First message to you:**

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked in `job.md` on 7 May.
>
> **Target:** `pages/tickets.md`: the groups part opens with the school price, followed by who qualifies and how to book.
> **Size:** one section of one file, one commit, one pull request.
> **In:** the wording and order of that section, and any links to its heading.
> **Out:** the prices and conditions themselves, and the rest of the page.
> **Finished when:** the price is the first thing under the heading, every fact in the old text is still there, links to the section work, and the change is merged.
>
> I'll show you the new wording before it goes live. No reply is needed now.

**5. Check the plan** with the `cricket` panel. If it changes the target or scope, I tell you what changed and why.

**6. Record my claim.** I run the identity preflight, look at the claims again, open a claim on `pages/tickets.md`, then read the claims and log once more. If I'm alone, I start no watcher or heartbeat.

**7. Make the first change:** the edit to the groups part of `pages/tickets.md`, in this worktree.

**I'd send a second message before step 7 only if something needed you**, such as no school price on the page, or two pages that disagree on it. I'd look for the answer in the records first, then ask you that one question and not guess a price. Otherwise, the next thing you'd see is the new wording.
