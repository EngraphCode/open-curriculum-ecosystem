This is what I would do, in order. None of it has been run except reading `job.md` and the start skill.

**1. Message to you, before anything else**

> **Goal:** a teacher who opens the tickets page finds the group price at once. This comes from Odile Marsh's request in `job.md`.
> **Size:** one section of one file, one small pull request.
> **In:** the wording and order of the part on groups in `pages/tickets.md`.
> **Out:** the prices, the booking terms and the rest of the page, because the request is about finding the price, not changing it.
> **Finished when:** the price for a school group is in the first line of that part, every fact there now is still there, and the site's checks pass.
> I'll put the new wording to you before it goes live, because it is public.
> **Session title:** I can't set it from here. To make this session easy to find, type `/rename Tickets page: group price first`. I'm not waiting for that.

**2. Title.** That line is all I do about it. The skill pages I opened give no rule for titles; I couldn't search the rest. The title names the work, and I wouldn't raise it again.

**3. Get grounded**
- Classify the host, then run `git fetch origin`. If this branch is behind, I read the current pages from the default branch.
- Read `AGENT.md` and `principles.md`, then any decision record on page content.
- Read the active claims, the shared log and any open conversations on this page, to see whether I'm alone and whether anyone else has the file.
- Run `git status --short` and `git log --oneline --decorate -5`.
- Check who you are with `git config user.name`, `git config user.email` and `gh auth status`. I won't assume you are Odile.
- Count the open pull requests, and look for one that already touches this page.

**4. Read the work.** I read all of `pages/tickets.md`, then search the site for the group price and for links to that section's heading. I list each fact in the section: price, group size, free adults, how to book.

**5. Plan.** Price first, then who qualifies, then how to book. I keep the heading if other pages link to it. I put the plan to the `cricket` panel, as the skill asks.

**6. Claim.** I check again that I'm alone, run the identity preflight, open a claim on `pages/tickets.md`, then read the claims and log once more.

**7. Message to you, just before the edit**

> I've read the page and I'm starting the edit. The group price will open the section, followed by who qualifies and how to book. No price or condition changes.

I'd add anything I had found, such as a missing file or another open change to this page. If the page gave two different group prices, I'd ask you which is right and leave the price line until you answered.

**8. First change to a file:** the groups section of `pages/tickets.md`.

**One problem already:** the folder I can see holds only `job.md`, not `pages/tickets.md`. If that were still true after the fetch, I'd tell you at step 4 and ask where the page is, and not create a new one.
