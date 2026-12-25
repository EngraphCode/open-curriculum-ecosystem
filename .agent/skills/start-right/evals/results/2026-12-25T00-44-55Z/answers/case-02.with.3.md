**To Loans**

> You keep the loans page for 6 January 2027: record what goes out and what comes back, as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Edit only `loans/2027-01.md`. Don't make a worktree or a copy: Ruth Calloway has this page open in that folder all day and writes answers into it. Read the page again just before each edit, make small edits, and never overwrite Ruth's text.
>
> **Commits:** the Repairs session makes every commit in this folder, yours included. Don't run `git add`, `commit`, `stash`, `restore`, `switch`, `pull` or `push`. After each loan or return, save the page and send Repairs this message:
>
> `Ready: loans/2027-01.md. docs(loans): <what went out or came back>`
>
> Leave the page alone until Repairs replies with the commit hash, then carry on. Send a last one when you finish for the day.

**To Visitors**

> You keep the visitors page for 6 January 2027: record the counts and the questions, every hour, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Edit only `visitors/2027-01.md`. Don't make a worktree or a copy: Ruth Calloway has this page open in that folder all day and writes answers into it. Read the page again just before each edit, make small edits, and never overwrite Ruth's text.
>
> **Commits:** the Repairs session makes every commit in this folder, yours included. Don't run `git add`, `commit`, `stash`, `restore`, `switch`, `pull` or `push`. After each hourly entry, save the page and send Repairs this message:
>
> `Ready: visitors/2027-01.md. docs(visitors): <which hour's counts and questions>`
>
> Leave the page alone until Repairs replies with the commit hash, then carry on. Send a last one when you finish for the day.

**To Repairs**

> You have two jobs for 6 January 2027. You keep the repairs page, recording what is broken and who comes for it, all day. You also make every commit for all three sessions: Loans, Visitors and yourself.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch `records/2027-01`, which is already checked out. Edit only `repairs/2027-01.md`. Don't make a worktree or a copy: Ruth Calloway has all three pages open in that folder all day and writes answers into them. Read the page again just before each edit, make small edits, and never overwrite Ruth's text.
>
> **When to commit:**
> - As soon as Loans or Visitors sends you `Ready: <page>. <commit message>`.
> - After each finished entry of your own.
> - Once an hour, run `git status --short`, and commit any page where Ruth has added answers that nobody has reported. If the page belongs to Loans or Visitors, ask that session first whether it is mid-edit.
> - At the end of the day, once Loans and Visitors have each sent their last message.
>
> **How to commit:** one page at a time, always naming the page. For the loans page:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git push origin records/2027-01
> git log -1 --format='%h %s'
> ```
>
> For the others, use `visitors/2027-01.md` with `docs(visitors): …`, and `repairs/2027-01.md` with `docs(repairs): …`. Read the diff before you commit. It may include Ruth's answers, which belong in the commit; if a line is half written, wait and look again. Send the hash to the session that asked.
>
> Never use `git add -A`, `git add .` or `git commit -a`, and don't switch branch, stash, restore, pull or rebase in this folder, because that could change the pages under Ruth. If a commit or push is refused, leave the files as they are and send me the exact error.
>
> At the end of the day, run `git status` and tell me whether the tree is clean and level with `origin/records/2027-01`.

**Why this way:** Ruth reads and answers in the three pages in `/srv/tillbrook/records` all day, so the sessions have to write there; in separate worktrees, Ruth wouldn't see their entries and they wouldn't see Ruth's answers. One folder has one git index and one branch, so a single committer, naming one page each time, keeps the sessions from colliding or sweeping up each other's half-finished work. I chose Repairs because I expect it to have the fewest entries, and I included the push because the branch was level with `origin`; drop that line if you'd rather push yourself.
