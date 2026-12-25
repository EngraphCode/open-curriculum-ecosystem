**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Your one file is `loans/2027-01.md`. Visitors and Repairs work in the same folder on their own pages. Don't make a worktree, switch branch or stash.
>
> Ruth Calloway has your page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers each time you read it.
>
> **Repairs commits your page; you run no `git add`, `git commit` or `git push`.** After each loan or return you record, and once more at the end of the day, save the page and send Repairs: "Loans ready: <what changed, in a few words>". Then leave the page alone until Repairs replies with the commit hash. Note anything that happens meanwhile and add it afterwards.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the counts and the questions, every hour, all day.
>
> Work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Your one file is `visitors/2027-01.md`. Loans and Repairs work in the same folder on their own pages. Don't make a worktree, switch branch or stash.
>
> Ruth Calloway has your page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers each time you read it.
>
> **Repairs commits your page; you run no `git add`, `git commit` or `git push`.** After each hourly entry, and once more at the end of the day, save the page and send Repairs: "Visitors ready: <what changed, in a few words>". Then leave the page alone until Repairs replies with the commit hash. Note anything that happens meanwhile and add it afterwards.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page, what is broken and who comes for it, all day. You are also the only session that commits, for all three pages.
>
> Work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. The one file you edit is `repairs/2027-01.md`. Loans and Visitors work in the same folder on `loans/2027-01.md` and `visitors/2027-01.md`. Don't make a worktree, switch branch or stash.
>
> Ruth Calloway has all three pages open there all day and writes answers into them. Read your file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Look for new answers each time you read it.
>
> Before your first edit, run `git status`. It should show `records/2027-01` and, apart from the three pages, no changes. If it shows anything else, tell me before you commit.
>
> **Commit one page at a time:** your own after each entry, and the others' as soon as Loans or Visitors sends "ready". For the loans page, run these one by one:
>
> ```
> git diff HEAD -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git show --stat HEAD
> ```
>
> For the others, use `docs(visitors)` with `visitors/2027-01.md`, and `docs(repairs)` with `repairs/2027-01.md`. Always name the path; never use `git add .` or `git commit -a`. Ruth's saved answers go in with the page. If the diff shows an answer broken off halfway, wait for Ruth to finish it. Check that the last command lists only that page, then send its session the hash. If a commit is refused, send that session and me the error.
>
> Don't push. At the end of the day, wait for the final "ready" from Loans and Visitors, commit all three pages, run `git status`, and tell me what it shows.

**Why this way**

All three work in `/srv/tillbrook/records` because Ruth reads and answers in those very files; in separate worktrees, Ruth would not see the entries and the sessions would not see the answers. One folder has one index and one branch, so a single session commits, one named page at a time, and nobody's half-finished work goes into another's commit. I gave that to Repairs because I expect its page to change least often, and left pushing out because your files don't say who does it.
