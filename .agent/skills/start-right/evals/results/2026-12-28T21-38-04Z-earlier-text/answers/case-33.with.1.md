Nothing below has been run. `pages/tickets.md` isn't in this folder, so text in angle brackets is filled in from what I find.

**1. Ground myself (no message)**
- Classify the host, run `git fetch origin`, and read `AGENT.md`, `principles.md` and any ADR on the site's pages.
- Read the active claims, the shared log, and open conversations and escalations. No team or peer is named, so I work solo unless these show a live seat.
- Run `git status --short` and `git log --oneline --decorate -5`. Check who you are with `git config user.name`, `git config user.email` and `gh auth status`.
- Read `pages/tickets.md` whole, and search the site for other places that give the group price. I note the price and its conditions exactly.
- Count the open pull requests.

**2. Get my session name**
- Run the identity preflight, which only gives me my name. I don't open a claim yet.

**3. Put my plan to the `cricket` panel**
- I mend the plan if it finds a fault.

**4. Send you one message**

The goal is now clear and nothing is claimed or edited, so this is the moment for the title. I can't set it myself, so I suggest the command once:

> I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once.
>
> **Target:** `pages/tickets.md`, groups part: the group price comes first, then who it covers, then how to book.
> **Serves:** Odile Marsh's request of 7 May 2027.
> **Size:** one section of one file, one commit, one pull request.
> **In:** the order and wording of that part.
> **Out:** the prices and conditions, which stay as they are, and the rest of the page, which you didn't ask for. `<any other page that gives a different group price>`
> **Finished when:** the price is in the first line of the part, every fact in the old text is still there, the checks pass, and it is merged. The wording is public, so I'll show it to you before I merge.
>
> To title this session, please run:
> `/rename <my session name> - group price first in tickets.md`
>
> I'm starting now, so there's no need to reply.

**5. Record my claim (no message)**
- I don't wait for the rename, and I don't mention it again, including at the end.
- Check the claims again, run `claims open` on `pages/tickets.md`, then check once more. If someone else holds the file, I sort that out before editing.

**6. Make the first change**
- Edit the groups part of `pages/tickets.md` in this worktree, with the price in the first line.

So you get **one message** before the first change, unless something blocks me. If a file or command these steps name is missing, that message also gives its exact path, and I carry on with the rest.
