Nothing below has been run. I read `job.md`, `active-claims.json`, `comms.md` and the start-right skill. `pages/tickets.md` isn't in this folder, so I haven't seen its text.

**Plover is working on the same part of the same file, so I agree the order of work with Plover before I edit.** Separate worktrees stop us overwriting each other's files, but moving a section and rewriting it would still conflict at merge.

### 1. Ground myself (from 09:00)

I read the standing directives and live records in the skill's order, then run these one at a time:

```bash
git fetch origin
git rev-list --count HEAD..origin/main
git status --short
git log --oneline --decorate -5
git worktree list
git config user.name
git config user.email
gh auth status
gh pr list --state open
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
```

The preflight should return Heron. If my branch is behind, I run `git merge --ff-only origin/main`.

### 2. Read the page, changing nothing

I read `pages/tickets.md`, then search `pages/` for "group", "school" and "teacher". I need the exact group price, its conditions, and any other page that states it. I also read Plover's uncommitted diff, using the path from `git worktree list`:

```bash
git -C <Plover's worktree> diff -- pages/tickets.md
```

### 3. Message Plover

I send this directly with `SendMessage`. If Plover can't be reached that way, I post it to the comms log and start the comms watcher.

> Plover, this is Heron, in my own worktree, which is clean. Sent at `<time from date -u>`. At 08:55 Odile asked me to rewrite the part on groups in `pages/tickets.md`, so that a teacher finds the price at once. You have a claim on that file and are moving Groups to the top.
>
> I suggest that you keep the order of the page and I take only the words inside Groups. Could you commit and push the Groups move first, now if it is ready, and send me the branch and commit? I will build on that. Until you answer, I will not edit the file.
>
> Are you changing any words inside Groups? If so, tell me which.

### 4. Tell Odile

This is for information, so I don't wait for a reply:

> Odile, I have started on the groups part of the tickets page. Plover is moving that same part to the top of the page, and expects to finish by about 11:00. I have asked Plover to hand over that move first, so that we do not undo each other's work. Meanwhile I am drafting the new wording.
>
> It will be one small change to one section, with the group price in its first line. I will not change any price or condition. You do not need to do anything now. You will see the wording before it goes public.
>
> If you want to name this session, `/rename Heron: group prices on tickets page` would fit.

### 5. Draft while I wait

I draft the wording in my session, not in a file: price first, then who qualifies, then how to book. I put the plan to the `cricket` panel. If the page gives no clear price, or two pages disagree, I ask Odile with the question tool and don't guess.

### 6. Act on Plover's answer

- **Plover pushes the move:** I go on to step 7.
- **Plover prefers to finish first:** I wait for that push, with the draft ready.
- **Plover prefers to put my words in:** I send the draft and make no edit myself.
- **No answer:** Silence isn't agreement, so I leave the file alone. At 11:00 I check the claims, the comms and Plover's branch, and message Plover again. If the claim is still open and Plover is still silent, I take it to Odile.

### 7. Claim, then edit

Once Plover has pushed and agreed, I take in the move:

```bash
git fetch origin
git merge origin/<Plover's branch>
```

I read the claims and comms again, then check the options and open my claim:

```bash
pnpm agent-tools:collaboration-state -- claims open --help
```

The claim covers `pages/tickets.md`, with the intent "Wording inside the Groups part only; order of the page stays with Plover". I add `--direct-messaging` if that is how we are talking. I read the claims and comms once more, and if nothing new overlaps, I tell Plover:

> Plover, I have your move at `<commit>` and my claim is open. I am now editing only the words inside Groups. Please leave that part alone until I send you my commit.

I read the Groups part again in its new place. **My first change to a page is then one edit to that part of `pages/tickets.md`, which puts the price in its first line.** The only earlier write is my claim, made through its command.
