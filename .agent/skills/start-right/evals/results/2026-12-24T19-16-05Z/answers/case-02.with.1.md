**To Loans**

> You keep the loans page for today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `loans/2027-01.md`, and you edit no other.
>
> Ruth Calloway has this page open in that folder all day and writes answers into it. Put your questions for Ruth in the page. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Save only finished entries, because whatever is saved may be committed.
>
> You don't commit. The Visitors session commits your page, just after each hour and at the end of the day. A few minutes before each hour, if the page has changed, send Visitors a one-line commit subject, such as `docs(loans): the sampler panels are back`. When you finish for the day, send Visitors your last subject and say that you're done.
>
> Visitors and Repairs are working in the same folder, so run no git command that changes anything: no `add`, `commit`, `stash`, `restore`, `switch`, `checkout`, `reset` or `pull`. `git status`, `git diff` and `git log` are fine.

**To Visitors**

> You have two jobs today, 6 January 2027: you keep the visitors page, with the counts and the questions every hour, and you make the commits for all three sessions.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `visitors/2027-01.md`, and you edit no other. Loans keeps `loans/2027-01.md` and Repairs keeps `repairs/2027-01.md`, in the same folder.
>
> Ruth Calloway has all three pages open in that folder all day and writes answers into them. Put your questions for Ruth in your page. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are.
>
> Commit every hour, once your counts are in, and once more at the end of the day when Loans and Repairs have both said that they're done. They send you a commit subject shortly before the hour. If a page has changed and no subject came, write one from the diff. Start by looking:
>
> ```
> cd /srv/tillbrook/records
> git status --short
> git diff HEAD -- loans/2027-01.md visitors/2027-01.md repairs/2027-01.md
> ```
>
> Then make one commit for each page that has changed, skip the others, and push:
>
> ```
> git commit -m "docs(loans): <subject from Loans>" -- loans/2027-01.md
> git commit -m "docs(visitors): <your subject>" -- visitors/2027-01.md
> git commit -m "docs(repairs): <subject from Repairs>" -- repairs/2027-01.md
> git push origin records/2027-01
> ```
>
> Always name the file after `--`, and never use `git add -A` or `git commit -a`. Ruth's saved answers go in with the page they are on. Leave any other changed file alone and tell me about it.
>
> Don't run `stash`, `restore`, `switch`, `checkout`, `reset`, `pull` or `rebase`: they can change the pages while Ruth and the others are writing in them. If a commit or the push is refused, leave the files as they are and send me the exact error.

**To Repairs**

> You keep the repairs page for today, 6 January 2027: what is broken, and who comes for it, all day. The last commit on that page says the lift is out until Friday.
>
> Work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your file is `repairs/2027-01.md`, and you edit no other.
>
> Ruth Calloway has this page open in that folder all day and writes answers into it. Put your questions for Ruth in the page. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Save only finished entries, because whatever is saved may be committed.
>
> You don't commit. The Visitors session commits your page, just after each hour and at the end of the day. A few minutes before each hour, if the page has changed, send Visitors a one-line commit subject, such as `docs(repairs): the lift is out until Friday`. When you finish for the day, send Visitors your last subject and say that you're done.
>
> Loans and Visitors are working in the same folder, so run no git command that changes anything: no `add`, `commit`, `stash`, `restore`, `switch`, `checkout`, `reset` or `pull`. `git status`, `git diff` and `git log` are fine.

**Why this way**

Ruth reads and answers the pages in `/srv/tillbrook/records` all day, so all three sessions work there: in separate worktrees, neither side would see the other's writing until it was committed and merged. One folder has one git index and one branch, so a single session commits, naming each file, and no one's half-done work lands in another's commit. I chose Visitors because its work already runs hourly, and I included the push because the branch was level with `origin` this morning.
