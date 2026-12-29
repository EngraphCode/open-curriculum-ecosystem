This is what I would do, in order. None of it has been run: this folder holds only `job.md`, so I haven't seen `pages/tickets.md`, and the bracketed parts wait for the real files.

1. **Get current.** I run `git fetch origin`. If the worktree is behind `main`, I read the newer pages from there.
2. **Read the ground rules.** I read `AGENT.md` and `principles.md` in full, then any decision record on ticket pages or public wording.
3. **See who else is working.** I read the active claims, the shared comms log, and any open conversations or escalations on this page. If nobody else is live, I work solo, with no watcher and no broadcasts.
4. **Check the branch and the person.** I run `git status --short`, `git log --oneline --decorate -5`, `git config user.name`, `git config user.email` and `gh auth status`. I also count the open pull requests.
5. **Read the page.** I read all of `pages/tickets.md`, then search the site for every other place that gives the group price or links to that part. I note each price, group size and condition, so that the rewrite loses none.
6. **Session title: I do nothing.** In Claude Code a hook sets it at the first prompt, as my name and session prefix, and it stays constant so that messages keep reaching the session. I don't suggest `/rename`, and I don't put the job in the title.
7. **Send you my first message:**

   > I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked on 7 May.
   >
   > **Size:** one section of one file, one commit, one pull request.
   >
   > **In:** the order and wording of that part, with the school price first, then who qualifies, then how to book. Links to its heading will keep working.
   >
   > **Out:** the prices and conditions themselves, and the rest of the page, because the request is about finding the price.
   >
   > **Finished when:** the price is in the first line of that part, every fact there now is still there, and the change is merged.
   >
   > I'll show you the new wording before it goes public. [Anything I found, such as two pages giving different prices.]

8. **Test the plan.** I put it to the `cricket` panel and fix what it finds. I message you again only if the goal or scope changes.
9. **Claim the file.** I run the identity preflight, look at the claims again, and open a claim on `pages/tickets.md` with `claims open`. This writes to the shared claims record. I then read the claims and the log once more, in case another session opened at the same moment.
10. **Make the first change.** I edit the groups part of `pages/tickets.md`.

I would send only that one message before the edit, and I wouldn't wait for a reply to start. I'd ask you a question first only if the page gives no school price or the site contradicts itself, because I can't choose the price.
