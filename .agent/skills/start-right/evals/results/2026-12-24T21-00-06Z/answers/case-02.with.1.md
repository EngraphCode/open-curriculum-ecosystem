**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `loans/2027-01.md`, and you edit no other. Visitors and Repairs work in the same folder on their own pages.
>
> **Ruth Calloway** has all three pages open there until evening and writes answers into them. Read the page from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as they are, and look for new answers each time you read.
>
> **Commits:** Repairs makes them all, yours included. As soon as an entry is complete, message Repairs with the path and a subject line, for example: `loans/2027-01.md`, `docs(loans): the sampler panels are back`. Leave the page alone until Repairs replies with the commit hash, then carry on. Do the same when you see a new answer from Ruth, and after your last entry of the day.
>
> The only git commands you run are `git status`, `git diff` and `git log`. Do not add, commit, push, pull, stash, restore or switch branch, and do not make a worktree. If something is in your way, message me.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the counts and the visitors' questions, every hour, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `visitors/2027-01.md`, and you edit no other. Loans and Repairs work in the same folder on their own pages.
>
> **Ruth Calloway** has all three pages open there until evening and writes answers into them. Read the page from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as they are, and look for new answers each time you read.
>
> **Commits:** Repairs makes them all, yours included. When each hour's entry is complete, message Repairs with the path and a subject line, for example: `visitors/2027-01.md`, `docs(visitors): add the 10:00 count for 6 January`. Leave the page alone until Repairs replies with the commit hash, then carry on. Do the same when you see a new answer from Ruth, and after your last entry of the day.
>
> The only git commands you run are `git status`, `git diff` and `git log`. Do not add, commit, push, pull, stash, restore or switch branch, and do not make a worktree. If something is in your way, message me.

**To Repairs**

> You have two jobs today, 6 January 2027. You keep the repairs page: what is broken, and who comes for it, all day. You also make every commit for all three sessions; nobody else in the team does.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. The page you edit is `repairs/2027-01.md`. Loans edits `loans/2027-01.md` and Visitors edits `visitors/2027-01.md`, in the same folder. You commit those two pages but do not edit them.
>
> **Ruth Calloway** has all three pages open there until evening and writes answers into them. Read your page from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as they are, and look for new answers each time you read.
>
> **When to commit:**
> - when Loans or Visitors sends you a path and a subject line: do it promptly, because they leave their page alone until you reply
> - when an entry of your own is complete
> - once an hour, when `git status --short` shows a page changed that nobody has named, which will usually be Ruth's answers; first ask the session that keeps the page whether its entry is finished
> - at the end of the day, after Loans and Visitors have each sent their last entry
>
> **How to commit:** one page per commit, always by its path. Run these one at a time and read each result before the next. For the loans page:
>
> ```
> git status --short
> git diff HEAD -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Use the subject you were sent, and the same form for the other pages: `docs(visitors): …` and `docs(repairs): …`. If the diff shows a sentence of Ruth's half written, wait a few minutes and look again. Once the push succeeds, reply to the sender with the hash.
>
> Never use `git add .`, `git add -A` or `git commit -a`. Do not pull, rebase, stash, restore, reset or switch branch: each can change the pages under Ruth and the others. If a commit or push is refused, leave everything as it is and send me the exact output.
>
> At the end of the day, check that `git status` shows a clean tree level with `origin/records/2027-01`, and tell me.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so all three sessions work there: in separate worktrees, Ruth would not see their entries and they would not see the answers until something was merged. One folder has one git index and one branch, so a single session commits, by path, and no commit collides with another or picks up someone else's half-finished page. I gave that to Repairs on my guess that its page changes least often; `work.md` does not say, and the job can move to another session as long as only one holds it at a time.
