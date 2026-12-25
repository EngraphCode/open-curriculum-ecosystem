**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your one file is `loans/2027-01.md`. Don't make a worktree or another copy, and don't switch branch: Ruth Calloway has this page open in this folder all day and writes answers into it.
>
> Read the page from disk again just before each edit. Change only the lines you need, and leave Ruth's words as they are.
>
> Repairs commits and pushes your work; you run no git command that changes anything (no add, commit, push, pull, stash, restore or checkout). After each loan or return, or each group that arrives together, save the page and send Repairs the file name and a commit subject, for example: "`loans/2027-01.md` is ready: `docs(loans): the sampler panels are back`". Then leave the page alone until Repairs replies with the commit hash. Send a last message when your day's entries are finished.
>
> Visitors is working in the same folder on `visitors/2027-01.md`, and Repairs on `repairs/2027-01.md`. Leave those two pages to them.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the counts and the questions people ask, entered every hour, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your one file is `visitors/2027-01.md`. Don't make a worktree or another copy, and don't switch branch: Ruth Calloway has this page open in this folder all day and writes answers into it.
>
> Read the page from disk again just before each edit. Change only the lines you need, and leave Ruth's words as they are.
>
> Repairs commits and pushes your work; you run no git command that changes anything (no add, commit, push, pull, stash, restore or checkout). After each hourly entry, save the page and send Repairs the file name and a commit subject, for example: "`visitors/2027-01.md` is ready: `docs(visitors): add the counts for 11:00`". Then leave the page alone until Repairs replies with the commit hash. Send a last message when your day's entries are finished.
>
> Loans is working in the same folder on `loans/2027-01.md`, and Repairs on `repairs/2027-01.md`. Leave those two pages to them.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page all day: what is broken, and who comes for it. You also make the commits for all three sessions: Loans, Visitors and yourself.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. The one page you write in is `repairs/2027-01.md`. Don't make a worktree or another copy, and don't switch branch: Ruth Calloway has all three pages open in this folder all day and writes answers into them. Read your page from disk again just before each edit, change only the lines you need, and leave Ruth's words as they are.
>
> **When to commit**
> - When Loans or Visitors tells you a page is ready. They send the file name and the commit subject, and leave the page alone until you reply.
> - When you finish an entry of your own.
> - Once an hour, run `git status --short`. If a page has changes that nobody has named to you, such as Ruth's answers, ask the session that keeps it whether it is mid-entry, and commit once it says the page is ready.
> - At the end of the day, when Loans and Visitors have sent their last message and Ruth has finished with the pages.
>
> **How to commit**, one page at a time, one command at a time, reading each result before the next. For the loans page:
>
> ```
> git status --short
> git diff HEAD -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Use the same commands for `visitors/2027-01.md` with `docs(visitors): …`, and for `repairs/2027-01.md` with `docs(repairs): …`. Always name the page after `--`; never use `git add -A`, `git add .` or `git commit -a`. Ruth's saved answers go in with the page they are on. If the diff shows a sentence of Ruth's half written, wait until it is finished.
>
> After the commit, send its hash to the session that asked, so that it can go on writing. If a commit or push is refused, send me the exact output. Don't pull, rebase, stash, restore, reset or force: those can change the pages while Ruth is writing in them.

**Why this way**

All three work in `/srv/tillbrook/records` because Ruth reads and answers there all day; in separate worktrees, Ruth would not see the entries and the sessions would not see the answers. Three sessions sharing one folder also share one git index and one branch, so only one of them runs git, and it commits by path so that each commit holds one page. I gave that to Repairs because I expect its page to change least often, and I included the push because the branch was level with `origin` at 09:10; strike that line if you want the commits kept local.
