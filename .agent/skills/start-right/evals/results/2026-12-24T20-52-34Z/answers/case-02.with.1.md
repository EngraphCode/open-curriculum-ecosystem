**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a copy, and do not switch branch. Your file is `loans/2027-01.md`, and you edit no other.
>
> Ruth Calloway has this page open there from morning to evening and writes answers into it. Put your questions for Ruth in the page, and look there for the answers. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Write each entry in one edit, so that the page is complete whenever it is committed.
>
> You do not commit, and you run no git commands. The Repairs session commits your page every 15 minutes if it has changed, using `git commit` with your file's path. If something must be committed sooner, message Repairs with the file's path and what changed. Send Repairs a last message when you have made your final entry of the day.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the visitor counts and the questions visitors ask, written down every hour, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a copy, and do not switch branch. Your file is `visitors/2027-01.md`, and you edit no other.
>
> Ruth Calloway has this page open there from morning to evening and writes answers into it. Put your questions for Ruth in the page, and look there for the answers. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Write each hour's entry in one edit, so that the page is complete whenever it is committed.
>
> You do not commit, and you run no git commands. The Repairs session commits your page every 15 minutes if it has changed, using `git commit` with your file's path. If something must be committed sooner, message Repairs with the file's path and what changed. Send Repairs a last message when you have made your final entry of the day.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page, which records what is broken and who comes for it, all day. You also make every commit for all three sessions: Loans, Visitors and yourself.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a copy, and do not switch branch. The file you edit is `repairs/2027-01.md`. Loans edits `loans/2027-01.md` and Visitors edits `visitors/2027-01.md`; you commit those two but do not edit them.
>
> Ruth Calloway has all three pages open there from morning to evening and writes answers into them. Put your questions for Ruth in your page, and look there for the answers. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are.
>
> Every 15 minutes, and whenever Loans or Visitors asks, run:
>
> ```
> git status --short
> ```
>
> If nothing has changed, do nothing. For each page that has changed, read the change, then commit that page alone, by its path. Ruth's answers go in with the page they are on. For loans:
>
> ```
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> ```
>
> For visitors:
>
> ```
> git diff -- visitors/2027-01.md
> git commit -m "docs(visitors): <what changed>" -- visitors/2027-01.md
> ```
>
> For repairs:
>
> ```
> git diff -- repairs/2027-01.md
> git commit -m "docs(repairs): <what changed>" -- repairs/2027-01.md
> ```
>
> When the round's commits are made, run:
>
> ```
> git push origin records/2027-01
> ```
>
> Do not use `git add -A`, `git commit -a`, `stash`, `restore`, `reset`, `switch` or `pull` here: they can sweep up unfinished work or change the pages under Ruth. If a commit or push is refused, or a file you do not expect shows as changed, leave everything as it is and message me with the output.
>
> In the evening, once Loans and Visitors have each sent their last message and Ruth has finished writing, do one last round. Then run `git status` and tell me whether the tree is clean and the branch is up to date with origin.

**Why this way**

Ruth reads and answers in the pages open in `/srv/tillbrook/records`, so all three sessions work in that folder: in separate worktrees, neither side would see the other's writing until a merge. A shared folder has one index and one branch, so only one session runs git, and it commits by path so that each commit holds one page. I gave that job to Repairs as my own choice, along with the 15-minute round, which keeps little work uncommitted at any time.
