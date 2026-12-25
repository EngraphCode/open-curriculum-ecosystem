I haven't run, sent or changed anything beyond reading the files here. This is what I would do.

**The main point:** Plover has a live claim on `pages/tickets.md` until about 11:00 and is moving Groups, the part I'm to rewrite. The jobs fit together, since Plover changes its place and I change its words. I would agree the order with Plover before I edit.

### 1. Look (one command per call)

```bash
git fetch origin
git status --short
git log --oneline --decorate -5
git branch -a -vv
git config user.name
git config user.email
gh auth status
gh pr list --state open
cat pages/tickets.md
grep -rniE "group|school|teacher" pages
```

I'm checking that:
- my worktree is clean and current
- Plover has not already pushed the move
- there is room for another pull request
- the group price is the same everywhere on the site

I would also read the project's directives and continuity records. The skill lists them under `.agent/`, but this folder has only the three files you named.

### 2. Message to Plover, at once

I'd send it directly if possible, otherwise as a line in `comms.md`:

> Heron, 7 May, 09:05. Odile asked me at 08:55 to rewrite the words of the Groups part in `pages/tickets.md`, so that a teacher finds the price at once. You hold that file, and I have not edited it. I suggest you keep the order of the page, and I take only the words inside Groups. Could you push the move of Groups to the top first, as its own commit, and send me the branch and commit? I will start from it. Until then, please leave the words inside Groups as they are. Does that work, or would you prefer another order?

### 3. Message to Odile

> I am rewriting the Groups part of the tickets page so that the price for a school group comes first. It will be one small pull request, with no price changed. Plover is moving that same part to the top of the page until about 11:00, so I have asked Plover to push that move first, and I will build on it. I am drafting the words now and will show you them before they go live. You need do nothing yet. You may like to `/rename` this session "Tickets page: groups price".

### 4. Draft while I wait

I'd draft in my reply, not in a file: price first, then who counts as a group, then how to book. If the page and the rest of the site disagree on the price, I'd ask Odile which is right.

### 5. When Plover answers

- **Plover agrees and pushes:** I go on to step 6.
- **Plover wants to finish first:** I keep the draft ready and start from the finished page.
- **Plover does not answer:** I ask again at the next natural break, and look for a push. Silence is not a yes, so I don't edit. If there is still no answer or push at 11:00, I tell Odile.

### 6. Claim, then edit

```bash
git fetch origin
git rebase <the commit Plover named>
cat active-claims.json
cat comms.md
```

If nothing new overlaps, I add my claim beside Plover's and leave Plover's as it is. I'd use the project's claims tool if it has one. The time is when I open it:

```json
{ "who": "Heron", "files": ["pages/tickets.md"], "intent": "Words inside the Groups part only; order of the page is Plover's", "opened": "<time now>" }
```

Then I read both files once more and send Plover:

> Heron: I have started from your commit `<sha>`. My claim is open for the words inside Groups only. I will tell you when it is pushed.

**First change to the page:** in my own worktree, I edit the Groups part of `pages/tickets.md` so that its first line gives the group price.
