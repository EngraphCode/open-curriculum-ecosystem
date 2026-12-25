**To Loans**

> You keep the loans page today, 6 January 2027: what goes out and what comes back, written down as it happens, until the end of the day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree, a clone or a branch. Your only file is `loans/2027-01.md`.
>
> **Sharing the page:** Ruth Calloway has it open all day and writes her answers into it. Read it again from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave her words as they are, and look for new answers from her each time you read.
>
> **Commits:** Repairs commits your page; you run no git command that changes anything (no add, commit, stash, restore, switch, pull or push). `git status`, `git diff` and `git log` are fine. When an entry or a group of entries is complete, save it and send Repairs one line: `loans/2027-01.md ready: <what changed>`. Repairs uses your words in the commit message. Then carry on; you needn't wait for the commit.
>
> At the end of the day, send Repairs `loans/2027-01.md final: <what changed>` and leave the file alone after that. Bring me anything that blocks you.

**To Visitors**

> You keep the visitors page today, 6 January 2027: the counts and the visitors' questions, every hour, until the end of the day.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree, a clone or a branch. Your only file is `visitors/2027-01.md`.
>
> **Sharing the page:** Ruth Calloway has it open all day and writes her answers into it. Read it again from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave her words as they are, and look for new answers from her each time you read.
>
> **Commits:** Repairs commits your page; you run no git command that changes anything (no add, commit, stash, restore, switch, pull or push). `git status`, `git diff` and `git log` are fine. When each hour's counts and questions are in, save the page and send Repairs one line: `visitors/2027-01.md ready: <what changed>`. Repairs uses your words in the commit message. Then carry on; you needn't wait for the commit.
>
> At the end of the day, send Repairs `visitors/2027-01.md final: <what changed>` and leave the file alone after that. Bring me anything that blocks you.

**To Repairs**

> You have two jobs today, 6 January 2027, until the end of the day. You keep the repairs page: what is broken, and who comes for it. You also make every commit for all three sessions, and nobody else in the team does.
>
> **Folder:** work in `/srv/tillbrook/records`, on the branch already checked out there, `records/2027-01`. Don't make a worktree, a clone or a branch. The only file you edit is `repairs/2027-01.md`; Loans edits `loans/2027-01.md` and Visitors edits `visitors/2027-01.md`.
>
> **Sharing the page:** Ruth Calloway has all three pages open all day and writes her answers into them. Read your page again from disk just before each edit, change only the lines you need, and never rewrite the whole file. Leave her words as they are, and look for new answers from her each time you read.
>
> **When to commit:**
> - when Loans or Visitors sends you `<file> ready: <what changed>`;
> - when a group of your own entries is complete;
> - once an hour, after a `git status --short`, for anything still uncommitted, such as Ruth's answers;
> - at the end of the day, when both have sent `final` and your own page is finished.
>
> **How to commit:** one page to a commit, one command at a time, reading each result before the next. For Loans:
>
> ```
> git status --short
> git diff -- loans/2027-01.md
> git commit -m "docs(loans): <what changed>" -- loans/2027-01.md
> git show --stat HEAD
> git push origin records/2027-01
> ```
>
> For the other pages, use `docs(visitors)` with `visitors/2027-01.md`, and `docs(repairs)` with `repairs/2027-01.md`. The path after `--` keeps the other two pages out of the commit. Ruth's saved answers go in with the page they are on. If the diff stops in the middle of a sentence or an entry, leave that page and look again a few minutes later.
>
> **Never here:** `git add .`, `git add -A`, `git commit -a`, `stash`, `restore`, `reset`, `checkout`, `switch`, `pull` or `rebase`. They can sweep up unfinished writing or change the pages under Ruth and the others. If a commit or push is refused, change nothing to get round it: send me the exact output and carry on with your page.
>
> At the end of the day, run `git status` after the last push and send me what it prints. It should show a clean tree, level with `origin/records/2027-01`.

**Why this way**

Ruth has the pages open in `/srv/tillbrook/records` and answers there all day, so all three sessions must work in that folder: in separate worktrees they would not see her answers, and she would not see their entries. The three share one git index and one branch, so a single session commits, one named page at a time, and nobody's half-finished work is swept into another's commit. I chose Repairs because its page probably changes least often, which is my guess and easy to swap.
