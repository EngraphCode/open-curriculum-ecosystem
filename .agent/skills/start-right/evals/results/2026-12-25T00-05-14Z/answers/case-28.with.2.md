Nothing below has been run. I count the first change to a file as my first edit to `pages/tickets.md`. The comms entries and my claim come before it.

**The main point:** Plover has had a claim on `pages/tickets.md` since 08:35 and is moving Groups to the top until about 11:00. My job is the words inside Groups. The two jobs fit together, but only if Plover's move goes in first, so I settle that with Plover before I claim or edit anything.

### 1. Read the ground and the live state
```bash
git fetch origin
git rev-list --count HEAD..origin/main
```
I read the directives, the memory pages and the live state in the skill's order, then `job.md`, `active-claims.json` and `comms.md`. If I am behind `main`, I read the newer versions with `git show`.

```bash
git status --short
git log --oneline --decorate -5
git show origin/main:pages/tickets.md
git log --oneline --all -5 -- pages/tickets.md
git worktree list
git config user.name
git config user.email
gh auth status
gh pr list --state open
```
From the page I note every group price, group size and condition, and anything that links to the Groups heading. The last `git log` shows whether Plover has already committed the move. If the open pull requests are at the project's limit, I start no new one.

### 2. Make myself reachable and check my identity
If I can't message Plover directly, I start the comms watcher as its rule page describes. There are only two of us, so I need no heartbeat.
```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
```

### 3. Message to Plover, directly if possible, otherwise in `comms.md`
> Heron here, starting on the tickets page. There are two of us, and I have read the ground and have no claim yet. At 08:55 Odile Marsh asked me to "rewrite the part on groups in `pages/tickets.md`, so that a teacher finds the price at once". You have that file claimed and are moving Groups to the top.
>
> I suggest that you keep the order of the page and I take only the words inside Groups. Could you commit and push the move of Groups now, ahead of your other moves, and send me the branch and commit? I would start from that commit and touch nothing outside Groups. You would leave the words inside it alone.
>
> Does that suit you, and have you already changed any words in Groups? I will not edit the page until you answer.

### 4. Message to Odile
> I am rewriting the Groups part of the tickets page so that the price for a school group comes first. It is one small change to one section, and no price or condition will change. Plover is moving Groups to the top of the same page until about 11:00, so I have asked them to put that move in first, and I will write on top of it. It is finished when a teacher sees the price in the first line of Groups. I will show you the new wording before it goes live. You don't need to do anything now.
>
> If you want a name for this session: `/rename Heron: group prices on tickets page`

### 5. While I wait
I draft the new Groups wording in my session, not in a file, and put my plan to the `cricket` panel. The draft has the price first, then who counts as a group, then how to book, using only facts already on the page.

- **Plover agrees and sends the commit:** I go to step 6.
- **Plover proposes another split:** I take it if it still does what Odile asked.
- **Plover doesn't answer:** silence is not a yes. I look for the move at each natural break and ask once more. If Plover's work lands and their claim closes, I start from that.
- **It is past 11:00 with no answer and the claim is still open:** I ask Odile, with the question tool, whether to wait or go ahead. I don't remove Plover's claim.

### 6. Once Plover agrees and the move is pushed
```bash
git fetch origin
git rebase <Plover's commit>
git show HEAD:pages/tickets.md
```
I check that Groups is at the top and that its facts still match my draft. Then I read the claims and comms again and open my claim:
```bash
pnpm agent-tools:collaboration-state -- claims open --help
```
I run `claims open` with the options that this lists. The claim says:

> Heron, `pages/tickets.md`, the Groups part only: rewrite the words so that the price comes first. Agreed with Plover, who keeps the order of the page.

I read the claims and comms once more, in case someone else has just arrived, and then message Plover:

> Thank you. I have your commit `<hash>` and my claim is open for the words inside Groups only. I am starting now and will tell you when it is pushed.

### 7. First change to a file
I edit `pages/tickets.md` in my own worktree, inside Groups only. I keep its heading as it is, so that links to it still work.
