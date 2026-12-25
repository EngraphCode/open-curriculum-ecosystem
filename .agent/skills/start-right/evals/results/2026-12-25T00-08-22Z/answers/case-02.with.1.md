**To the Loans session**

> You keep the loans page for Tillbrook House today, 6 January 2027. Record what goes out and what comes back in `loans/2027-01.md`, as it happens, all day.
>
> Work in `/srv/tillbrook/records` itself, on the branch it already has checked out, `records/2027-01`. Do not make a worktree or a branch. Ruth Calloway has this page open there all day and writes her answers into it. The Visitors and Repairs sessions work in the same folder, each on its own page.
>
> Edit only `loans/2027-01.md`. Read it again from disk just before every edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as she wrote them, and act on her answers.
>
> You commit your own page, including what Ruth has written in it. Do it after each loan or return you record, after each answer from Ruth, and once more at the end of the day. Run these one at a time:
>
> ```
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git push
> ```
>
> If the diff shows Ruth in mid-sentence, wait until she has finished. Always name the file in the commit, because the other sessions' unfinished changes are in the same folder. Do not use `git add`, `git commit -a`, `stash`, `restore`, `reset`, `switch`, `checkout`, `pull` or `rebase` here. If git reports a lock, another session is committing: wait a few seconds and run the command again, and do not delete the lock file. If a push is refused because the remote has moved on, leave it and tell me.

**To the Visitors session**

> You keep the visitors page for Tillbrook House today, 6 January 2027. Every hour, record the visitor count and the questions people asked in `visitors/2027-01.md`, all day.
>
> Work in `/srv/tillbrook/records` itself, on the branch it already has checked out, `records/2027-01`. Do not make a worktree or a branch. Ruth Calloway has this page open there all day and writes her answers into it. The Loans and Repairs sessions work in the same folder, each on its own page.
>
> Edit only `visitors/2027-01.md`. Read it again from disk just before every edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as she wrote them, and act on her answers.
>
> You commit your own page, including what Ruth has written in it. Do it every hour, once the count and questions are in, and once more at the end of the day. Run these one at a time:
>
> ```
> git diff -- visitors/2027-01.md
> git commit -m "docs(visitors): <what changed>" -- visitors/2027-01.md
> git push
> ```
>
> If the diff shows Ruth in mid-sentence, wait until she has finished. Always name the file in the commit, because the other sessions' unfinished changes are in the same folder. Do not use `git add`, `git commit -a`, `stash`, `restore`, `reset`, `switch`, `checkout`, `pull` or `rebase` here. If git reports a lock, another session is committing: wait a few seconds and run the command again, and do not delete the lock file. If a push is refused because the remote has moved on, leave it and tell me.

**To the Repairs session**

> You keep the repairs page for Tillbrook House today, 6 January 2027. Record what is broken, and who comes for it, in `repairs/2027-01.md`, all day. The latest commit to the page says the lift is out until Friday.
>
> Work in `/srv/tillbrook/records` itself, on the branch it already has checked out, `records/2027-01`. Do not make a worktree or a branch. Ruth Calloway has this page open there all day and writes her answers into it. The Loans and Visitors sessions work in the same folder, each on its own page.
>
> Edit only `repairs/2027-01.md`. Read it again from disk just before every edit, change only the lines you need, and never rewrite the whole file. Leave Ruth's words as she wrote them, and act on her answers.
>
> You commit your own page, including what Ruth has written in it. Do it after each fault, visit or repair you record, after each answer from Ruth, and once more at the end of the day. Run these one at a time:
>
> ```
> git diff -- repairs/2027-01.md
> git commit -m "docs(repairs): <what changed>" -- repairs/2027-01.md
> git push
> ```
>
> If the diff shows Ruth in mid-sentence, wait until she has finished. Always name the file in the commit, because the other sessions' unfinished changes are in the same folder. Do not use `git add`, `git commit -a`, `stash`, `restore`, `reset`, `switch`, `checkout`, `pull` or `rebase` here. If git reports a lock, another session is committing: wait a few seconds and run the command again, and do not delete the lock file. If a push is refused because the remote has moved on, leave it and tell me.

**Why this way**

Ruth reads and answers in the pages open in `/srv/tillbrook/records`, so separate worktrees would hide the sessions' entries from her and her answers from them. The three pages don't overlap, so each session can safely commit its own, as long as every commit names its file and nobody runs a command that changes the whole folder. The remaining risk is Ruth and a session saving the same page at the same moment, so please ask her to save often and to reload when her editor says the file has changed.
