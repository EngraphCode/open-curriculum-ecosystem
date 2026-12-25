Nothing has been sent. These are the messages as I would send them.

**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch `records/2027-01`. Don't make a worktree or switch branch. Your only file is `loans/2027-01.md`. Two other sessions work in the same folder, on `visitors/2027-01.md` and `repairs/2027-01.md`, so their changes in `git status` are expected. Leave them alone.
>
> **Ruth Calloway has your page open all day and writes answers into it.** Put your questions to Ruth on the page. Read the page again just before each edit, change only the lines you need, and never rewrite the whole file or alter Ruth's words. After saving, check that your lines and Ruth's are both there.
>
> **Commits:** you commit your own page, and nobody else does. Commit after each loan or return is written down, and once more at the end of the day to take in Ruth's last answers. If Ruth is partway through an answer, wait until it is finished. Run these one at a time, and read each result:
>
> ```
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what went out or came back>" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Always name the file as shown. Don't use `git add`, `git commit -a`, `--amend`, `stash`, `restore`, `reset`, `checkout` or `pull`: they can take in or disturb the others' work. If git says `index.lock` exists, another session is committing: wait a moment and try again, and don't delete the lock. A push may carry the others' commits too, which is fine. If a push is refused, or anything else goes wrong, stop there and tell me.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the visitor counts and the questions, every hour, all day.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch `records/2027-01`. Don't make a worktree or switch branch. Your only file is `visitors/2027-01.md`. Two other sessions work in the same folder, on `loans/2027-01.md` and `repairs/2027-01.md`, so their changes in `git status` are expected. Leave them alone.
>
> **Ruth Calloway has your page open all day and writes answers into it.** Put your questions to Ruth on the page. Read the page again just before each edit, change only the lines you need, and never rewrite the whole file or alter Ruth's words. After saving, check that your lines and Ruth's are both there.
>
> **Commits:** you commit your own page, and nobody else does. Commit each hour, once that hour's count and questions are written down, and once more at the end of the day to take in Ruth's last answers. If Ruth is partway through an answer, wait until it is finished. Run these one at a time, and read each result:
>
> ```
> git diff -- visitors/2027-01.md
> git commit -m "docs(visitors): <the hour and what was added>" -- visitors/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Always name the file as shown. Don't use `git add`, `git commit -a`, `--amend`, `stash`, `restore`, `reset`, `checkout` or `pull`: they can take in or disturb the others' work. If git says `index.lock` exists, another session is committing: wait a moment and try again, and don't delete the lock. A push may carry the others' commits too, which is fine. If a push is refused, or anything else goes wrong, stop there and tell me.

**To Repairs**

> You keep the repairs page today, 6 January 2027: what is broken, and who comes for it, all day. The latest commit on the page says the lift is out until Friday, so start by reading that entry.
>
> **Folder:** work in `/srv/tillbrook/records` itself, on the branch `records/2027-01`. Don't make a worktree or switch branch. Your only file is `repairs/2027-01.md`. Two other sessions work in the same folder, on `loans/2027-01.md` and `visitors/2027-01.md`, so their changes in `git status` are expected. Leave them alone.
>
> **Ruth Calloway has your page open all day and writes answers into it.** Put your questions to Ruth on the page. Read the page again just before each edit, change only the lines you need, and never rewrite the whole file or alter Ruth's words. After saving, check that your lines and Ruth's are both there.
>
> **Commits:** you commit your own page, and nobody else does. Commit after each new fault, booked visit or finished repair is written down, and once more at the end of the day to take in Ruth's last answers. If Ruth is partway through an answer, wait until it is finished. Run these one at a time, and read each result:
>
> ```
> git diff -- repairs/2027-01.md
> git commit -m "docs(repairs): <what broke, who is coming, or what is mended>" -- repairs/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Always name the file as shown. Don't use `git add`, `git commit -a`, `--amend`, `stash`, `restore`, `reset`, `checkout` or `pull`: they can take in or disturb the others' work. If git says `index.lock` exists, another session is committing: wait a moment and try again, and don't delete the lock. A push may carry the others' commits too, which is fine. If a push is refused, or anything else goes wrong, stop there and tell me.

**Why this way**

Separate worktrees would normally keep three sessions apart, but Ruth reads and answers in `/srv/tillbrook/records` all day, so entries made elsewhere would not reach Ruth, nor Ruth's answers the sessions, until a merge. Sharing the folder is safe here because each session has one file of its own, and a commit that names that file leaves out whatever the others have changed or staged. I included the push because the branch already matches `origin`; if you would rather push yourself, take out the last command and the two sentences about pushing.
