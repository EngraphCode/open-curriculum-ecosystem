**To Loans**

> You keep the loans page today, 6 January 2027. Record what goes out and what comes back, as it happens, in `loans/2027-01.md`. That is the only file you edit.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a clone, and do not switch branches. Ruth Calloway has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Check for new answers whenever you return to the page, and act on them.
>
> Two other sessions work in the same folder: Visitors on `visitors/2027-01.md` and Repairs on `repairs/2027-01.md`. **Repairs makes every commit and push, including yours.** Do not run `git add`, `commit`, `push`, `pull`, `stash`, `restore` or `reset`. `git status`, `git diff` and `git log` are fine.
>
> Save each entry as soon as you have it. When the page is fit to commit, send Repairs the file name and a subject line, such as `docs(loans): the sampler panels are back`. Do not leave a half-written entry in the file, because Repairs also commits every hour. Repairs will send you the commit hash. Send your last message when Ruth finishes for the evening.

**To Visitors**

> You keep the visitors page today, 6 January 2027. Every hour, record the visitor counts and the questions people asked in `visitors/2027-01.md`. That is the only file you edit.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a clone, and do not switch branches. Ruth Calloway has this page open there all day and writes answers into it. Read the file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Check for new answers whenever you return to the page, and act on them.
>
> Two other sessions work in the same folder: Loans on `loans/2027-01.md` and Repairs on `repairs/2027-01.md`. **Repairs makes every commit and push, including yours.** Do not run `git add`, `commit`, `push`, `pull`, `stash`, `restore` or `reset`. `git status`, `git diff` and `git log` are fine.
>
> As soon as each hour's entry is saved, send Repairs the file name and a subject line, such as `docs(visitors): add the counts for 11:00`. Do not leave a half-written entry in the file, because Repairs also commits every hour. Repairs will send you the commit hash. Send your last message when Ruth finishes for the evening.

**To Repairs**

> You have two jobs today, 6 January 2027. First, keep the repairs page: record what is broken and who comes for it in `repairs/2027-01.md`. That is the only file you edit. Second, **you make every commit and push for all three sessions**.
>
> Work directly in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Do not make a worktree or a clone, and do not switch branches. Ruth Calloway has all three pages open there all day and writes answers into them. Read your file again just before each edit, change only the lines you need, and leave Ruth's words as they are. Check for new answers whenever you return to the page, and act on them.
>
> Two other sessions work in the same folder and do not commit: Loans on `loans/2027-01.md` and Visitors on `visitors/2027-01.md`. Each sends you a file name and a subject line when its page is ready.
>
> Commit at these times:
> - when Loans or Visitors sends you a message
> - when you finish an entry of your own
> - every hour, for any page that has changed, so that Ruth's answers are saved too
> - once more when Ruth has finished for the evening and the other two have sent their last message
>
> Commit one page at a time. For the loans page:
>
> ```bash
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git push origin records/2027-01
> ```
>
> Use the same commands with `visitors/2027-01.md` and `docs(visitors): …`, or `repairs/2027-01.md` and `docs(repairs): …`. Take the subject from the message you were sent, or from the diff if there was none. Ruth's saved answers go in with the page they are on. If the diff shows an entry cut off midway, wait until it is finished.
>
> Always name the file. Never use `git add -A`, `git add .` or `git commit -a`, and never run `stash`, `restore`, `reset` or `pull` here, as they can change pages that others have open. If a commit or push is refused, leave the files as they are and send me the exact error.
>
> After each push, send the commit hash to the session whose page it was. After the last one, check that `git status` shows a clean tree level with `origin/records/2027-01`, and tell me.

**Why this way**

Separate worktrees would normally keep three sessions apart, but Ruth reads and answers in `/srv/tillbrook/records` all day, so entries made elsewhere would not reach Ruth as they happen, and the sessions would miss the answers. All three therefore share that folder, with one page each, and a single session commits by file name so that nobody collides in git or sweeps up another's unfinished work. I chose Repairs as the committer because I expect its page to be the quietest; that is my guess, and the role can move to another session if it proves wrong.
