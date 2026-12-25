These go out as they stand. Your copy has only `work.md`, `terminal.txt` and `README.md`, so I haven't seen the three record pages or any project rules beyond the README.

**To Loans**

> You keep the loans page today, 6 January 2027. Record what goes out and what comes back, as it happens, until the end of the day.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree or a clone, and don't switch branch. Your only file is `loans/2027-01.md`.
>
> **Ruth Calloway** has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and save straight away. Never rewrite the whole file or change Ruth's words. Look for new answers whenever you come back to the page.
>
> **Commits:** Repairs makes every commit and push, including yours. After each entry is saved, message Repairs with the path and a commit message, for example: `loans/2027-01.md`, `docs(loans): the sampler panels are back`. Then leave the page alone until Repairs replies with the commit hash. You may run `git status`, `git diff` and `git log`, but no git command that changes anything: no add, commit, stash, restore, checkout, pull or push.
>
> At the end of the day, send Repairs your last entry and say that you have finished.

**To Visitors**

> You keep the visitors page today, 6 January 2027. Every hour, record the visitor counts and the questions people asked, until the end of the day.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree or a clone, and don't switch branch. Your only file is `visitors/2027-01.md`.
>
> **Ruth Calloway** has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and save straight away. Never rewrite the whole file or change Ruth's words. Look for new answers at each hourly entry.
>
> **Commits:** Repairs makes every commit and push, including yours. After each hourly entry is saved, message Repairs with the path and a commit message, for example: `visitors/2027-01.md`, `docs(visitors): add the 10:00 count and questions`. Then leave the page alone until Repairs replies with the commit hash. You may run `git status`, `git diff` and `git log`, but no git command that changes anything: no add, commit, stash, restore, checkout, pull or push.
>
> At the end of the day, send Repairs your last entry and say that you have finished.

**To Repairs**

> You have two jobs today, 6 January 2027, until the end of the day: you keep the repairs page, and you make every commit for all three sessions.
>
> **Your page:** record what is broken and who is coming for it in `repairs/2027-01.md`. That is the only file you edit. Loans edits `loans/2027-01.md` and Visitors edits `visitors/2027-01.md`.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree or a clone, and don't switch branch.
>
> **Ruth Calloway** has all three pages open there all day and writes answers into them. Read your file again just before each edit, change only the lines you need, and save straight away. Never rewrite the whole file or change Ruth's words.
>
> **When to commit:**
> - as soon as Loans or Visitors messages you a path and a commit message
> - after each entry of your own
> - once an hour, for any of the three pages that still shows a change, so that Ruth's answers are committed too
> - at the end of the day, once Loans and Visitors have both said they have finished
>
> **How to commit:** one page at a time, each command on its own, reading the result before the next. For the loans page:
>
> ```
> git status --short
> git diff HEAD -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Use the same commands for the other two pages, with their path and `docs(visitors): …` or `docs(repairs): …`. Ruth's new answers in a page go in with that page's commit. Then send the commit hash to the session that asked.
>
> Always name the path. Never use `git add .`, `git add -A` or `git commit -a`, and never stash, restore, reset, checkout, pull or rebase in this folder, because Ruth's unsaved or uncommitted work is there. If any other file shows a change, leave it alone and tell me. If a commit or push is refused, stop committing and send me the exact output; the pages can still be edited meanwhile.

**Why this way:** Ruth reads and answers in the pages in `/srv/tillbrook/records`, so entries made in separate worktrees would not appear there, and the sessions would not see Ruth's answers. Each session has its own page, so they can safely share the folder, but they also share one git index and one branch, so a single session commits, by path, to keep commits from colliding or picking up another page's changes. I gave that to Repairs on the guess that its page changes least often; any of the three could do it.
