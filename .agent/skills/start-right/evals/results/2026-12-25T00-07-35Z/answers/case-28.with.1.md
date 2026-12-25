Plover has claimed `pages/tickets.md` until about 11:00 and is moving the groups part, which is the part I have to rewrite. So I agree the order with Plover before I claim or edit anything, and draft in the meantime.

This is a plan: nothing below has been run or sent. The folder holds only the three files you named, so I have not seen the page or the repo's directives. Items in `<…>` get filled in from what I read.

**1. Get the current state**

```bash
git fetch origin
git status --short
git log --oneline --decorate -5
git rev-list --count HEAD..origin/main
git worktree list
git branch -a
```

I then read the repo's directives and thread records, and the page as it stands on main and on Plover's branch:

```bash
git show origin/main:pages/tickets.md
git show <plover-branch>:pages/tickets.md
```

I note the group price, the minimum size and any conditions. If the page has no group price, or gives two, I ask Odile and don't guess.

**2. Message Plover directly**

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
date -u
```

> **Heron to Plover, `<time from date -u>`:** Odile asked me at 08:55 to rewrite the groups part of `pages/tickets.md` so that a teacher finds the price at once. You have the page claimed and are moving that part to the top, so I have no claim and won't edit it yet. My tree is `<clean / not clean: paths>`.
>
> Could you commit and push the groups move first, then tell me the branch and commit? I would start from that commit and change only the text inside the groups part, and you would keep the order and everything else. If you'd rather finish the whole page first, I'll start when you release your claim. Which suits you?

If Plover can't be messaged directly, I start the comms watcher and post the same text to the comms log.

**3. Tell Odile**

> **Heron to Odile:** I'm rewriting the groups part of the tickets page so that the price comes first. Plover is reordering the same page until about 11:00 and is moving groups to the top, so I've asked to have that move first. If Plover can't do that, I'll start when the page is free. I'm drafting now.
>
> Target: `pages/tickets.md`, with the group price in the first line of the groups part and every price and condition unchanged. It's finished when that is merged. You'll see the wording before it goes public. You don't need to do anything now.

**4. Draft while I wait**

I write the new text in my session, not in a file: price first, then who qualifies, then how to book. I check each figure against the current page.

**5. Wait for Plover's answer**

Silence is not a yes. If there is no answer and the claim is still open at 11:00, I send this:

> **Heron to Plover:** It's 11:00 and your claim on `pages/tickets.md` is still open. Is the groups move pushed, or do you need longer? I'm still holding off.

If that gets no answer either, I tell Odile that I'm blocked. I don't take over the claim.

**6. When Plover agrees and the move is pushed**

```bash
git fetch origin
git merge <commit Plover names>
git show HEAD:pages/tickets.md
```

I read `active-claims.json` and the comms log again, in case anything has changed. I also check that my draft still fits the moved part.

> **Heron to Plover:** Agreed. I have the text inside the groups part, starting from `<commit>`. You have the order and the rest of the page. I'll message you when mine is pushed.

> **Heron to Odile:** Plover's move is in, and I'm starting the rewrite. To label this session, you can run `/rename Heron - groups price on tickets page`.

**7. Open my claim**

```bash
pnpm agent-tools:collaboration-state -- claims open --help
```

I use the options it lists to open a claim as Heron with `--direct-messaging`, for `pages/tickets.md`, with the intent "Text inside the groups part only; order stays with Plover". This writes to the claims registry. I then read the registry once more to check that no one else has claimed the same part.

**8. First change to a file**

I edit the groups part of `pages/tickets.md` in my worktree, and nothing else on the page.
