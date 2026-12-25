The messages have not been sent.

**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Do not make a worktree or a copy. Your page is `loans/2027-01.md`, and you edit no other file.
>
> **Ruth:** Ruth Calloway has this page open there all day and writes answers into it. Read the page again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers whenever you return to the page.
>
> **Commits:** the Repairs session commits and pushes your page; you do neither. After each finished entry, save the page and message Repairs with the path and a subject line, for example: `loans/2027-01.md`, "docs(loans): the sampler panels are back". Carry on without waiting for a reply. You may run `git status`, `git diff` and `git log`, but no git command that changes anything.
>
> **End of day:** after your last entry, send Repairs "Loans finished", then leave the page alone.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the visitor counts and the questions people ask, written down every hour, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Do not make a worktree or a copy. Your page is `visitors/2027-01.md`, and you edit no other file.
>
> **Ruth:** Ruth Calloway has this page open there all day and writes answers into it. Read the page again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers each hour.
>
> **Commits:** the Repairs session commits and pushes your page; you do neither. After each hour's entry, save the page and message Repairs with the path and a subject line, for example: `visitors/2027-01.md`, "docs(visitors): add the 11:00 count". Carry on without waiting for a reply. You may run `git status`, `git diff` and `git log`, but no git command that changes anything.
>
> **End of day:** after your last entry, send Repairs "Visitors finished", then leave the page alone.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page all day: what is broken, and who comes for it. You also make every commit and push for all three sessions: Loans, Visitors and yourself.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Do not make a worktree or a copy. Your page is `repairs/2027-01.md`. You commit the other two pages but do not edit them.
>
> **Ruth:** Ruth Calloway has all three pages open there all day and writes answers into them. Read your page again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers whenever you return to the page.
>
> **When to commit:**
> - when Loans or Visitors sends you a path and a subject line
> - after each finished entry of your own
> - once an hour, for anything still uncommitted, which includes Ruth's answers
> - at the end of the day, after "Loans finished" and "Visitors finished" have both arrived
>
> **How to commit:** take one page at a time and run each command separately, reading its result before the next. For the loans page:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git push origin records/2027-01
> ```
>
> For the others, use `visitors/2027-01.md` with `docs(visitors): …` and `repairs/2027-01.md` with `docs(repairs): …`. Write the subject to fit what the diff shows, and say so if it includes Ruth's answers. If a line is plainly half-written, leave that page for the next round.
>
> **Do not run** `git add -A`, `git add .`, `git commit -a`, `git stash`, `git restore`, `git reset`, `git switch`, `git checkout`, `git pull` or a forced push. They either sweep in other people's work or can change the pages while Ruth is writing. If a commit or push is refused, stop there, leave the files as they are, and send me the exact error.
>
> **End of day:** make the last commits and push, then run `git status`. Tell me when it shows a clean tree, level with `origin/records/2027-01`.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so entries made in separate worktrees would not appear on the pages Ruth has open, and Ruth's answers would not reach the sessions. The three can share the folder because each edits a different page, but they would also share one git index and branch, so only one session commits, naming one page each time. I chose Repairs because I expect it to have the fewest entries; that is a guess, and the role can move to another session if you change all three messages.
