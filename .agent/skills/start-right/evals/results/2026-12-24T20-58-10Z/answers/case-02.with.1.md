**To Loans**

> You keep the loans page for 6 January 2027: what goes out and what comes back, entered as it happens, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your page is `loans/2027-01.md`, and it is the only file you edit. Don't make a worktree or switch branch. Ruth Calloway has this page open there all day and writes her answers into it, so she must see your entries as you make them.
>
> **Editing:** read the page again just before each edit and change only the lines you need. Never rewrite the whole file, and leave Ruth's lines as she wrote them. Look for new answers from her each time.
>
> **Commits:** the Repairs session commits your page; you run no `git add`, `commit`, `push`, `pull`, `stash`, `restore` or `switch`. Each time an entry is finished, message Repairs with the path and a subject line, for example: "`loans/2027-01.md` is ready: `docs(loans): the sampler panels are back`". Then leave the page alone until Repairs replies with the commit hash. If something comes in meanwhile, enter it after the reply. Send a last message when your day's work is done.
>
> Visitors is working in the same folder on `visitors/2027-01.md`, and Repairs on `repairs/2027-01.md`.

**To Visitors**

> You keep the visitors page for 6 January 2027: the counts and the questions, every hour, all day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Your page is `visitors/2027-01.md`, and it is the only file you edit. Don't make a worktree or switch branch. Ruth Calloway has this page open there all day and writes her answers into it, so she must see each hour's questions as you enter them.
>
> **Editing:** read the page again just before each edit and change only the lines you need. Never rewrite the whole file, and leave Ruth's lines as she wrote them. Look for new answers from her each time.
>
> **Commits:** the Repairs session commits your page; you run no `git add`, `commit`, `push`, `pull`, `stash`, `restore` or `switch`. When each hour's entry is finished, message Repairs with the path and a subject line, for example: "`visitors/2027-01.md` is ready: `docs(visitors): add the counts for 10:00 on 6 January`". Then leave the page alone until Repairs replies with the commit hash. Send a last message when your day's work is done.
>
> Loans is working in the same folder on `loans/2027-01.md`, and Repairs on `repairs/2027-01.md`.

**To Repairs**

> You have two jobs on 6 January 2027. You keep the repairs page, what is broken and who comes for it, all day. You also make every commit for the three sessions, Loans, Visitors and yourself.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. The page you edit is `repairs/2027-01.md`, and no other. Don't make a worktree or switch branch. Ruth Calloway has all three pages open there all day and writes her answers into them, so she must see entries as they are made.
>
> **Editing:** read the page again just before each edit and change only the lines you need. Never rewrite the whole file, and leave Ruth's lines as she wrote them. Look for new answers from her each time.
>
> **When to commit:** as soon as Loans or Visitors messages you that a page is ready, and whenever you finish an entry of your own. Commit one page at a time, in the order they came. Loans and Visitors run no git commands that change anything, and each leaves its page alone until you reply.
>
> **Commands:** run them one at a time and read each result before the next. For a loans entry:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): the sampler panels are back" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> Use the path and subject line you were sent. For your own page, use `repairs/2027-01.md` and `docs(repairs): …`. Always name the path in the commit: never `git add .`, `git add -A` or `git commit -a`, which would take in the other pages half-written.
>
> - Ruth's finished answers in that page go in with the commit. If the diff shows her partway through a line, wait until she has finished it.
> - If the page shows no difference, check `git log -3 -- <path>`; it may already be committed.
> - After the commit, send the session its hash.
> - If the push is refused, don't pull, rebase or force. Keep committing here, and tell me what it said.
> - Never `stash`, `restore`, `reset` or `switch` in this folder: that would change the pages under Ruth and the others.
>
> **End of day:** when Loans and Visitors have each sent their last message, commit whatever is finished in all three pages, one commit a page. Push, run `git status`, and tell me the result. If you have to stop earlier, tell me and both sessions first, so that another takes over the commits.

**Why this way**

Ruth reads and answers in `/srv/tillbrook/records` all day, so all three work there: in separate worktrees she would not see their entries, nor they her answers, until a merge. Three sessions sharing one folder also share one git index and branch, so only one runs git, and it commits by path so that no commit picks up another session's half-written page. I chose Repairs on my guess that it has the fewest entries, since `work.md` gives no volumes; the job can move to either of the others.
