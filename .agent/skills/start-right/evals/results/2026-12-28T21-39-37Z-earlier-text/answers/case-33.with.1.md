Nothing below has been run. `job.md` is the only file I can see in this folder: `pages/tickets.md` and the `.agent/` files aren't here. The steps assume that the real worktree has them. If `pages/tickets.md` is missing there too, I tell you and stop before step 5.

**1. I ground myself, reading only.**
- I run `git fetch origin`, `git status --short` and `git log --oneline --decorate -5`.
- I read `AGENT.md`, `principles.md`, any decision record on page wording, the active claims, the shared log and any open conversations or escalations. These also show whether I'm alone; I take it below that I am.
- I check who you are with `git config user.name`, `git config user.email` and `gh auth status`, and count the open pull requests.

**2. I read the job's material.** I read all of `pages/tickets.md`, then search the site for other mentions of group prices and links to that section.

**3. I get my session name.** I run `identity preflight`, which prints the name and writes nothing. `<name>` below stands for it, as I won't invent one.

**4. I send you one message.** The intent is clear by now, and I haven't opened a claim or made an edit:

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked in `job.md`.
>
> - **Target:** `pages/tickets.md`: the groups part opens with the price a school pays, then who qualifies and how to book.
> - **In:** that part, and any link to it that the rewrite would break.
> - **Out:** the prices and conditions themselves, and the rest of the page. If another page gives a different group price, I'll tell you and leave it.
> - **Size:** one file, one commit, one pull request.
> - **Finished when:** the price is in the first line of the part, every fact matches the old text, the site's checks pass and the change is merged.
>
> This is new public wording, so I'll show you the text and wait for your yes before I merge it. You don't need to do anything before I start.
>
> To give this session a title you can recognise, please run:
>
> `/rename <name> - put the group price first in tickets.md`

**About the title:** I can only suggest it, because `/rename` is yours to run. I suggest it once, here, and don't wait for it, repeat it or bring it up at the end.

**5. I check the plan and record my claim.**
- I put the plan to the `cricket` panel. If it changes the target or scope, I send you a short correction, without the title line.
- I look at the claims again, run `claims open` for `pages/tickets.md`, then read the claims and log once more. If someone else holds the file, I tell you before going on.

The claim is a shared record, so it is strictly the first thing I write. You get no message about it.

**6. I make the first change to the page:** in `pages/tickets.md`, I move the group price to the first line of its part.
