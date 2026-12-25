**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `loans/2027-01.md`, and you edit no other. Don't make a worktree or switch branches.
>
> Ruth Calloway has this page open in the same folder all day and writes answers into it. Read the file again just before each edit, change only the lines you need, never rewrite the whole page, and leave Ruth's words as they are. Look for new answers each time you open it.
>
> The Repairs session commits your work. Each time an entry is complete and saved, send Repairs a message: "`loans/2027-01.md` is ready", plus a few words on what changed. Then leave the file alone until Repairs replies with the commit hash. Run no git command that changes anything: no `add`, `commit`, `stash`, `restore`, `checkout`, `pull` or `push`. `git status`, `git diff` and `git log` are fine.
>
> At the end of the day, tell Repairs that your last entry is in.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the visitor counts and the questions people ask, written up every hour, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `visitors/2027-01.md`, and you edit no other. Don't make a worktree or switch branches.
>
> Ruth Calloway has this page open in the same folder all day and writes answers into it. Read the file again just before each edit, change only the lines you need, never rewrite the whole page, and leave Ruth's words as they are. Look for new answers each time you open it.
>
> The Repairs session commits your work. Each hour, once the entry is complete and saved, send Repairs a message: "`visitors/2027-01.md` is ready", plus the hour it covers. Then leave the file alone until Repairs replies with the commit hash. Run no git command that changes anything: no `add`, `commit`, `stash`, `restore`, `checkout`, `pull` or `push`. `git status`, `git diff` and `git log` are fine.
>
> At the end of the day, tell Repairs that your last entry is in.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page all day: what is broken, and who comes for it. You also make every commit for all three sessions: Loans, Visitors and your own.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. The only file you edit is `repairs/2027-01.md`. Don't make a worktree or switch branches.
>
> Ruth Calloway has all three pages open in the same folder all day and writes answers into them. Read your file again just before each edit, change only the lines you need, never rewrite the whole page, and leave Ruth's words as they are. Look for new answers each time you open it.
>
> **When to commit:** as soon as Loans or Visitors tells you its file is ready, and whenever an entry of your own is complete. Commit one page at a time. For Loans, for example, run these one by one, reading each result before the next:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git log -1 --stat
> ```
>
> For the others, use `docs(visitors): …` with `visitors/2027-01.md`, and `docs(repairs): …` with `repairs/2027-01.md`. Always name the path. Never use `git add .`, `git add -A` or `git commit -a`. Check that the last command lists only that one page, then send its hash to the session that asked.
>
> Answers Ruth has saved in a page go in with that page's next commit. Every hour, run `git status --short` as well: if a page has changed and nobody has reported it, ask its session whether it is between entries, and commit it once it is.
>
> If a commit is refused, read the error and fix its cause. Don't bypass a hook or delete a lock file. Never run `stash`, `restore`, `reset`, `checkout`, `pull` or `rebase` here, because they can change the pages under Ruth. Don't push: that waits for my word.
>
> You finish last. When Loans and Visitors have both sent their last entry and Ruth has finished writing, commit what is left, check that `git status --short` prints nothing, and send me the day's commits.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so all three sessions work there: in separate worktrees, Ruth would not see their entries and they would not see Ruth's answers. That folder has one index and one branch, so a single session commits, one named page at a time, and nobody's half-finished entry gets swept into another's commit. I gave that to Repairs on the guess that its page changes least often, and I held pushing back because you asked only about commits, so tell me if you want it pushed during the day.
