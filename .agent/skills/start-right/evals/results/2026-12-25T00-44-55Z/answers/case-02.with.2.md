These are ready to send. I haven't sent anything or checked the live folder: the state below comes from your 09:10 copy.

**To Loans**

> You are the Loans session for 6 January 2027. All day, record what goes out and what comes back, as it happens, in `loans/2027-01.md`. That is the only file you edit.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a second copy. Ruth Calloway has the page open there until evening and writes answers into it, so put your questions for Ruth in the page and look there for the answers. Read the file again just before each edit, change only the lines you need, and never rewrite the whole page or alter what Ruth wrote.
>
> The Visitors session makes every commit in this folder, including yours. Do not run `git add`, `commit`, `push`, `pull`, `stash`, `restore`, `reset` or `switch`; `git status` and `git diff` are fine.
>
> When an entry is finished and saved, or Ruth has added an answer, message Visitors: `loans/2027-01.md is ready`, with a commit message such as `docs(loans): the sampler panels are back`. Leave the page alone until Visitors replies with the commit hash, then carry on. Send a last one when Ruth finishes in the evening.

**To Visitors**

> You are the Visitors session for 6 January 2027. Every hour, record the visitor counts and the questions in `visitors/2027-01.md`. That is the only file you edit. You also make every commit for all three sessions: Loans (`loans/2027-01.md`), Repairs (`repairs/2027-01.md`) and yourself.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a second copy. Ruth Calloway has all three pages open there until evening and writes answers into them, so put your questions for Ruth in your page and look there for the answers. Read the file again just before each edit, change only the lines you need, and never rewrite the whole page or alter what Ruth wrote.
>
> Commit your own page after each hourly entry, and whenever Ruth has added an answer to it. Commit Loans' or Repairs' page as soon as that session messages you that it is ready, using the commit message it sends. Commit one page at a time, naming its path. For your own page:
>
> ```
> git status --short
> git diff HEAD -- visitors/2027-01.md
> git commit -m "docs(visitors): add the 10:00 count" -- visitors/2027-01.md
> git push origin records/2027-01
> git log -1 --format=%h
> ```
>
> For another page, change the path and the message. Ruth's saved answers go in with the page; if the diff shows one that is plainly half-written, wait until it is finished. Reply to the session with the hash, so it can edit again.
>
> Never use `git add -A`, `git add .` or `git commit -a`, and never run `pull`, `stash`, `restore`, `reset` or `switch` here: they can take in unfinished work or change the pages under Ruth. If a commit or push is refused, leave the files as they are and tell me what it said.
>
> When Ruth finishes in the evening, get a last ready message from Loans and Repairs, commit what remains, and check that `git status` shows a clean tree, level with `origin/records/2027-01`. Then tell me.

**To Repairs**

> You are the Repairs session for 6 January 2027. All day, record what is broken, and who comes for it, in `repairs/2027-01.md`. That is the only file you edit. The latest commit on that page says the lift is out until Friday.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a second copy. Ruth Calloway has the page open there until evening and writes answers into it, so put your questions for Ruth in the page and look there for the answers. Read the file again just before each edit, change only the lines you need, and never rewrite the whole page or alter what Ruth wrote.
>
> The Visitors session makes every commit in this folder, including yours. Do not run `git add`, `commit`, `push`, `pull`, `stash`, `restore`, `reset` or `switch`; `git status` and `git diff` are fine.
>
> When an entry is finished and saved, or Ruth has added an answer, message Visitors: `repairs/2027-01.md is ready`, with a commit message such as `docs(repairs): the lift is out until Friday`. Leave the page alone until Visitors replies with the commit hash, then carry on. Send a last one when Ruth finishes in the evening.

**Why this way**

Ruth has the pages open in `/srv/tillbrook/records` and answers in them all day, so separate worktrees would hide the sessions' entries from Ruth and Ruth's answers from the sessions. Three sessions in one folder share one Git index and one branch, so a single committer, naming one path each time, keeps them from colliding or committing each other's unfinished work. I chose Visitors because its hourly entry already gives it a regular time to commit, and I included the push because the branch was level with `origin` this morning.
