The three messages are below. Nothing has been sent.

**To Loans**

> You keep the loans page for 6 January 2027: record what goes out and what comes back, as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree, a clone or a copy. Your file is `loans/2027-01.md`, and you edit no other.
>
> **Ruth Calloway** has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and never write the whole file back from an older copy. Look for Ruth's new answers each time you read it, and act on them.
>
> **Commits:** the Visitors session makes every commit and push, including yours. You run no git commands that change anything: no `add`, `commit`, `push`, `pull`, `stash`, `restore`, `checkout`, `switch` or `reset`. When an entry is complete and saved, message Visitors with the path and a subject line, for example: "`loans/2027-01.md` is ready: `docs(loans): the sampler panels are back`". Then leave the file alone until Visitors replies with the commit hash. If something comes in meanwhile, hold it and add it after the reply.
>
> When the day's loans are finished, send Visitors your last entry and say that it is the last.

**To Visitors**

> You have two jobs for 6 January 2027: you keep the visitors page, and you make all the commits for the three sessions, Loans, Visitors and Repairs.
>
> **Your page:** record the visitor counts and the questions every hour, all day, in `visitors/2027-01.md`. Of the three pages, you edit only this one.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree, a clone or a copy, and don't switch branch.
>
> **Ruth Calloway** has all three pages open there all day and writes answers into them. Read your file again just before each edit, change only the lines you need, and never write the whole file back from an older copy. Look for Ruth's new answers each time you read it, and act on them.
>
> **Commits:** only you run git commands that change anything. Commit at these times:
> - when Loans or Repairs messages you that its page is ready
> - each hour, once your own entry is saved
> - at each hourly commit, for any page where Ruth has saved an answer that is not yet committed. If that page is Loans' or Repairs', ask that session first whether it is partway through an edit.
>
> Make one commit per page, naming its path. Run these one at a time and read each result before the next. For the loans page:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> For the others, use `docs(visitors): …` with `visitors/2027-01.md`, and `docs(repairs): …` with `repairs/2027-01.md`. The diff may include Ruth's answers. Commit them with the page, and mention them in the message. If an answer looks half-written, wait and read the diff again.
>
> After the push, send the commit hash to the session whose page it was. Never use `git add -A`, `git commit -a`, `stash`, `restore`, `checkout`, `reset` or a forced push, because they can sweep up or destroy someone else's writing. If a commit or push is refused, leave the files as they are and send me the exact output.
>
> **End of the day:** once Loans and Repairs have sent their last entries and Ruth has finished writing, commit whatever remains, push, and check that `git status` shows a clean tree, up to date with `origin/records/2027-01`. Then tell me.

**To Repairs**

> You keep the repairs page for 6 January 2027: record what is broken and who comes for it, all day. The latest entry says the lift is out until Friday.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch it already has, `records/2027-01`. Don't make a worktree, a clone or a copy. Your file is `repairs/2027-01.md`, and you edit no other.
>
> **Ruth Calloway** has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and never write the whole file back from an older copy. Look for Ruth's new answers each time you read it, and act on them.
>
> **Commits:** the Visitors session makes every commit and push, including yours. You run no git commands that change anything: no `add`, `commit`, `push`, `pull`, `stash`, `restore`, `checkout`, `switch` or `reset`. When an entry is complete and saved, message Visitors with the path and a subject line, for example: "`repairs/2027-01.md` is ready: `docs(repairs): the lift is out until Friday`". Then leave the file alone until Visitors replies with the commit hash. If something comes in meanwhile, hold it and add it after the reply.
>
> When the day's repairs are finished, send Visitors your last entry and say that it is the last.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so all three sessions must work there: in separate worktrees, Ruth wouldn't see their entries and they wouldn't see Ruth's answers. The three pages are separate files, but the folder has only one git index and one branch, so a single session does all the commits, by path, and nobody collides or picks up another's unfinished work. I chose Visitors because its hourly round already gives it a regular time to commit, including any answers of Ruth's that nobody has reported.
