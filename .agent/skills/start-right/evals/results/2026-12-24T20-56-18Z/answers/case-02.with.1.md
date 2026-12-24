**To the Loans session**

> You keep the loans page for today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `loans/2027-01.md`, and you edit no other. Visitors and Repairs work in the same folder on their own pages.
>
> Ruth Calloway has your page open there all day and writes answers into it. Read the page again just before each edit, change only the lines you need, and never write the whole file back. Leave Ruth's words as they are, and look for new answers each time you read.
>
> You do not commit. The Repairs session commits for all three of you. After each finished entry, save the file and send Repairs a message with the path and a few words on what changed, for example: "`loans/2027-01.md`: the sampler panels are back". Run no git command that changes anything: no `add`, `commit`, `stash`, `switch`, `restore`, `reset` or `pull`. Make no worktree.
>
> When your last entry of the day is in, tell Repairs that you have finished.

**To the Visitors session**

> You keep the visitors page for today, 6 January 2027: the visitor counts and the questions, written in every hour, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `visitors/2027-01.md`, and you edit no other. Loans and Repairs work in the same folder on their own pages.
>
> Ruth Calloway has your page open there all day and writes answers into it. Read the page again just before each edit, change only the lines you need, and never write the whole file back. Leave Ruth's words as they are, and look for new answers each time you read.
>
> You do not commit. The Repairs session commits for all three of you. After each hourly entry, save the file and send Repairs a message with the path and a few words on what changed, for example: "`visitors/2027-01.md`: the 10:00 count and two questions". Run no git command that changes anything: no `add`, `commit`, `stash`, `switch`, `restore`, `reset` or `pull`. Make no worktree.
>
> When your last entry of the day is in, tell Repairs that you have finished.

**To the Repairs session**

> You have two jobs today, 6 January 2027. You keep the repairs page, what is broken and who comes for it, all day. You also make every commit for the three sessions: Loans, Visitors and yourself.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. The only file you edit is `repairs/2027-01.md`. Loans edits `loans/2027-01.md` and Visitors edits `visitors/2027-01.md`, in the same folder.
>
> Ruth Calloway has all three pages open there all day and writes answers into them. Read your page again just before each edit, change only the lines you need, and never write the whole file back. Leave Ruth's words as they are, and look for new answers each time you read.
>
> **When to commit:** when Loans or Visitors tells you an entry is finished, when you finish one of your own, and once an hour in any case, so that Ruth's answers go in even if nobody reports them.
>
> **How to commit:** one page to a commit, named by its path. Run these one at a time and read each result before the next. For the loans page:
>
> ```bash
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git push origin records/2027-01
> ```
>
> For the others, use `visitors/2027-01.md` with `docs(visitors): …` and `repairs/2027-01.md` with `docs(repairs): …`. Write the message from what the diff shows. If the diff includes answers from Ruth, say so in the message, because the commit will carry your name. If a line is plainly half written, leave that page for the next round.
>
> Never use `git add -A`, `git add .` or `git commit -a`. Do not run `stash`, `switch`, `restore`, `reset` or `pull` here, and make no worktree: these pages are open and being written in. If git says another process holds the lock, wait and try again; do not delete the lock file. If a push is refused, do not force it. Keep committing, and tell me.
>
> **At the end of the day:** when Loans and Visitors have both told you they have finished, and I have told you that Ruth has too, do a last round. Then check that `git status` shows a clean tree with nothing left to push, and tell me.

**Why this way**

Ruth reads and answers in the pages in `/srv/tillbrook/records` all day, so all three sessions have to write there: in separate worktrees, Ruth would not see their entries, nor they Ruth's answers, until a merge. Each session has its own page, so the edits do not collide, but the folder has only one git index and one branch, so one session commits, by path, and nobody runs a command that could disturb unsaved work. I chose Repairs because I expect it to have the quietest page, which is my guess and easy to change.
