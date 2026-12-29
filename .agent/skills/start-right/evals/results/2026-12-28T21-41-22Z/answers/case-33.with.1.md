I've loaded the start skill and read `job.md` and the skill's pages on claims and on the human and host. `pages/tickets.md` and the `.agent/` files don't appear in this folder, so the steps that use them are what I would do, not what I have done.

**1. Set the title.** I do this first, because the job is now clear. The title should name the work, so that you can find this session among others: **Tickets page: group price for teachers**. I have no tool here that sets it, so my first message gives you the line to type. I would change it only if the job changed.

**2. First message to you**

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked on 7 May 2027.
> - **Size:** one section of one page.
> - **In:** the order, headings and wording of that section, because that is what hides the price.
> - **Out:** the prices, the booking terms and the rest of the page, because the request doesn't cover them.
> - **Finished when:** the group price is the first thing under a heading that a teacher would recognise, and every price and condition is still there and unchanged.
>
> I'll make the edit without asking again. I'll ask before the new wording goes live.
>
> I can't set this session's title myself. To set it, type: `/rename Tickets page: group price for teachers`

**3. Ground myself, with no message**
- Classify the host, then run `git fetch origin`.
- Read `AGENT.md`, `principles.md` and any decision record that matches the work.
- Read the active claims, the shared log and any open conversations or escalations for this page.
- Run `git status --short` and `git log --oneline --decorate -5`.
- Check who you are with `git config user.name`, `git config user.email` and `gh auth status`.
- Count the open pull requests, and look for one that already touches this page.

**4. Read the page.** I read all of `pages/tickets.md` and search the site for other places that state the group price or link to that section's heading. I list each price, group size and condition, to check the rewrite against.

**5. Settle the plan.** Price first, then who qualifies, then how to book. I put this to the `cricket` panel and fix what it finds.

**6. Record the claim.** I check that I'm in my own worktree and look again for other live sessions. Then I run the identity preflight, open a claim on `pages/tickets.md`, and read the claims and the log once more. If I'm alone, I start no watcher and post no broadcasts.

**7. Second message to you, just before the edit**

> I've read the page and claimed it. The new order is price, who qualifies, how to book. No figure or condition changes. I'm editing now.

I would add anything you need to know, such as two pages giving different prices. In that case I would ask you which is right, and hold only the work that depends on the answer.

**8. First change to a file:** the groups section of `pages/tickets.md`.
