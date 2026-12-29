This is what I would do, in order. None of it has been run except reading the skill, two of its pages and `job.md`. This folder holds only `job.md`: `pages/tickets.md` and the `.agent/` files aren't here, so I don't know the page's wording or the price. `<…>` marks what I would fill in from a real result.

1. **Ground myself, read-only.**
   - Classify the host, run `git fetch origin`, and read `AGENT.md`, `principles.md` and any ADR that covers the site's pages.
   - Read the active claims, the comms log and anything open for this page, to see whether I'm alone. I assume below that I am.
   - Run `git status --short`, `git log --oneline --decorate -5`, `git config user.name`, `git config user.email` and `gh auth status`, and count the open pull requests.

2. **Read the job's subject.** Read all of `pages/tickets.md`, then search the site for the group price and for links to that section. If two pages give different prices, I ask you which is right and don't choose one.

3. **Get my session name** with the identity preflight: `pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6`.

4. **Send you the first message, with the title in it:**

   > I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked in `job.md`.
   >
   > **Target:** `pages/tickets.md` — the group price opens the groups section, with who gets it and how to book straight after.
   > **Size:** one section of one file, one commit, one pull request.
   > **In:** that section, and any links to its heading.
   > **Out:** the prices and conditions themselves, and the rest of the page, because the request is about finding the price.
   > **Finished when:** the price is in the section's first line, every fact in the old text is still there, the links work and the change is merged. I'll show you the new wording before it goes public.
   >
   > To give this session a title that matches the work, please run:
   >
   > `/rename <session-name> - Group prices in tickets.md`
   >
   > I'm carrying on meanwhile.

   **About the title:** only you can run `/rename`, so I suggest it, once. It comes here because the intent is now clear and nothing has been claimed or changed. I don't wait for it or raise it again, including at the end.

5. **Put the plan to the `cricket` panel** and mend what it finds. I write to you again only if that changes the target or needs your decision.

6. **Record my claim** on `pages/tickets.md` with `claims open`, after one more look at the active claims. Then I read the claims and the log again. If someone else holds the file, I settle that with them before I edit. There's no message to you if it's clear.

7. **Make the first change to a file:** in this worktree, I edit the groups section of `pages/tickets.md` so that the price comes first.

In a normal run, you would get just the one message before that edit.
