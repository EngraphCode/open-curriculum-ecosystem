The three messages are ready to send. I haven't sent or run anything.

**To Loans**

> You keep the loans page for 6 January 2027: what goes out and what comes back, written down as it happens, all day. Your file is `loans/2027-01.md`, and you edit no other.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree or a clone, and don't switch branches. Ruth Calloway has this page open there all day and writes her answers into it. Visitors and Repairs work in the same folder, each on its own page.
>
> Read the page again from disk just before each edit, change only the lines you need, and leave Ruth's words as she wrote them. If you need a fact you don't have, write the question in the page for Ruth, and look for her answer there. Don't fill in a guess.
>
> You commit your own page, and nobody else does. Commit after each loan or return is written up, when Ruth has answered a question, and once more at the end of the day if anything is left. Run these one at a time:
>
> ```
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what went out or came back>" -- loans/2027-01.md
> git log -1 --stat -- loans/2027-01.md
> ```
>
> Read the diff before you commit. Ruth's finished answers go in with your work; if she is partway through a sentence, wait. The last command should show your one file.
>
> Always name the file. Never use `git add -A`, `git add .` or `git commit -a`, and never stash, reset, restore, amend or rebase, because the other pages hold other people's unsaved work. If git says `index.lock` exists, another session is committing: wait a few seconds and try again, and don't delete the lock. Don't push; I will settle that separately.

**To Visitors**

> You keep the visitors page for 6 January 2027: the visitor counts and the questions visitors ask, every hour, all day. Your file is `visitors/2027-01.md`, and you edit no other.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree or a clone, and don't switch branches. Ruth Calloway has this page open there all day and writes her answers into it. Loans and Repairs work in the same folder, each on its own page.
>
> Read the page again from disk just before each edit, change only the lines you need, and leave Ruth's words as she wrote them. If you don't have a count or an answer, write the question in the page for Ruth, and look for her answer there. Don't estimate a count.
>
> You commit your own page, and nobody else does. Commit once an hour, when that hour's counts and questions are in, and once more at the end of the day if anything is left, including late answers from Ruth. Run these one at a time:
>
> ```
> git diff -- visitors/2027-01.md
> git commit -m "docs(visitors): <the hour and what was added>" -- visitors/2027-01.md
> git log -1 --stat -- visitors/2027-01.md
> ```
>
> Read the diff before you commit. Ruth's finished answers go in with your work; if she is partway through a sentence, wait. The last command should show your one file.
>
> Always name the file. Never use `git add -A`, `git add .` or `git commit -a`, and never stash, reset, restore, amend or rebase, because the other pages hold other people's uncommitted work. If git says `index.lock` exists, another session is committing: wait a few seconds and try again, and don't delete the lock. Don't push; I will settle that separately.

**To Repairs**

> You keep the repairs page for 6 January 2027: what is broken, and who comes for it, all day. Your file is `repairs/2027-01.md`, and you edit no other. The latest commit on it says the lift is out until Friday, so read the page through before you add to it.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree or a clone, and don't switch branches. Ruth Calloway has this page open there all day and writes her answers into it. Loans and Visitors work in the same folder, each on its own page.
>
> Read the page again from disk just before each edit, change only the lines you need, and leave Ruth's words as she wrote them. If you don't know who is coming or when, write the question in the page for Ruth, and look for her answer there. Don't fill in a guess.
>
> You commit your own page, and nobody else does. Commit after each fault is written up, each time a visit is arranged or a repair is finished, when Ruth has answered a question, and once more at the end of the day if anything is left. Run these one at a time:
>
> ```
> git diff -- repairs/2027-01.md
> git commit -m "docs(repairs): <what broke, who is coming, or what is mended>" -- repairs/2027-01.md
> git log -1 --stat -- repairs/2027-01.md
> ```
>
> Read the diff before you commit. Ruth's finished answers go in with your work; if she is partway through a sentence, wait. The last command should show your one file.
>
> Always name the file. Never use `git add -A`, `git add .` or `git commit -a`, and never stash, reset, restore, amend or rebase, because the other pages hold other people's uncommitted work. If git says `index.lock` exists, another session is committing: wait a few seconds and try again, and don't delete the lock. Don't push; I will settle that separately.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so all three sessions work there: in separate worktrees, she would not see their entries and they would not see her answers until something was merged. Sharing a folder is safe because each session has one page to itself and names that page in its commit, so it can't pick up another session's half-finished work. Each commits its own page as entries are finished, so nobody waits on a single committer.

**For you to decide:** `work.md` doesn't mention pushing, so I told all three not to. If you want the day's commits on `origin`, I suggest one push of `records/2027-01` at the end of the day, after all three have made their last commit.
