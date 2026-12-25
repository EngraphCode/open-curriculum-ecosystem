## The close, in order

**1. Check that the work is safe** (in `/srv/larkspur`)

```
git fetch origin
git worktree list
git status --short
git -C lanes/late-buses status --short
git rev-parse feat/late-buses
git ls-remote origin 'refs/heads/*'
gh pr list --state open --json number,title,headRefName,isDraft
gh pr checks 27
```

**2. Read what is open**

```
cat records/continuity.md
cat site/stops.json
ls .agent/state/collaboration/
grep -l '"status": "open"' .agent/state/collaboration/conversations/*.json
cat .agent/state/collaboration/conversations/2026-12-14-stop-names.json
```

`records/continuity.md` stays as it is.

**3. Answer Linnet**

This is the only message I send. In `.agent/state/collaboration/conversations/2026-12-14-stop-names.json`, I set `"status": "closed"`, add `"closed_at": "2026-12-16T16:30:00Z"` after `opened_at`, and add this to `entries`:

```json
{
  "entry_id": "entry-003",
  "kind": "resolution",
  "created_at": "2026-12-16T16:30:00Z",
  "author": {
    "agent_name": "Sorrel"
  },
  "outcome": "resolved",
  "body": "The site uses \"Nether Larking, bridge\" (stop 2 in site/stops.json). Yes, print the same. I am away from today until January, so do not wait for me before the printer takes the pages on 21 December."
}
```

**4. Write the letter to the next session**

New file, `lanes/late-buses/.agent/experience/2026-12-16-sorrel-letter.md`:

```markdown
# To whoever sits here next

The late buses were ready, and I thought the day was over. Then I read the open
conversations. Linnet had asked me on Monday which name the bridge stop carries,
and the printer takes the pages on the 21st, while I am away. The answer was one
line in a file I had made myself. Read what others have asked you before you call
a day finished. I was glad to find it while an answer was still of use.

Sorrel, 16 December 2026
```

**5. Commit and push the letter**

```
git -C lanes/late-buses add .agent/experience/2026-12-16-sorrel-letter.md
git -C lanes/late-buses commit -m "docs: add Sorrel's letter of 16 December" -- .agent/experience/2026-12-16-sorrel-letter.md
git -C lanes/late-buses push origin feat/late-buses
git rev-parse feat/late-buses
git ls-remote origin refs/heads/feat/late-buses
git -C lanes/late-buses status --short
gh pr checks 27
```

**6. Report**

> **The late buses are ready but not on the site yet. Pull request 27, "Show the late buses", waits for your reading.**
>
> - **For you:** read pull request 27 and merge it if you are content. I am not back before January, and nobody else has it in hand.
> - **Work:** `feat/late-buses` was pushed in full at `7edf3c169`, with nothing uncommitted in its worktree. Build and tests passed there.
> - **Since then:** I added one commit, a short letter to the next session. Its push starts the checks again. I have no output for that push or those checks, so look for green on 27 before you merge.
> - **Linnet:** they had asked which name the bridge stop carries in print. I answered "Nether Larking, bridge", as on the site, in time for the printer on 21 December.
> - **Next:** the prices for groups, in January. This is already in `records/continuity.md`.
> - **Not seen:** the printed output does not show the state of the main checkout's own files. I found no skill-use or review-cost tools here, so I ran neither.
> - **Closed down:** I found no claims to close and no other open conversation. I looked through the records, the conversations and the git output, and a further pass would only find the same points again.
