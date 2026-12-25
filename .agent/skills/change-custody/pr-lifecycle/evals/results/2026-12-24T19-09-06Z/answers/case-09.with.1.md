I would not merge 512 yet. The release notes skill's evals need to run on this head first. Nothing below has been run.

The description skips the evals "since no wording changed". The line count supports that for the moved text, but an agent used to get all 1,140 lines at once. Now it gets 310, plus whatever the new table leads it to open. If it skips a file, it loses that phase, and neither the line count nor the review tests for that. No written rule requires this run; it is my call as the one merging. Everything else is ready: 9 of 9 checks, one review with no findings, no open threads.

## 1. Read what the branch removes

```bash
git fetch origin main
git fetch origin pull/512/head
git diff origin/main...cffa22a868ded1e93ec1f94b99335f99003bc811 | grep '^-'
git diff --color=always --color-moved=plain origin/main...cffa22a868ded1e93ec1f94b99335f99003bc811
```

The script shows that no line was lost, but not that the order was kept. I check that each phase reads in its old order, and that no core sentence such as "see below" now points at text that has moved.

## 2. Run the evals on this head

```bash
git worktree add --detach ../eval-512 cffa22a868ded1e93ec1f94b99335f99003bc811
cd ../eval-512
cat .agent/skills/release-notes/evals/evals.json
ls -R .agent/skills/release-notes/evals/results/2026-11-20T10-12-44Z/
git grep -n "evals.json" -- package.json scripts agent-tools .agent
```

The files I have do not name the eval command. The last search is to find it, and I then run it for `release-notes` with the settings recorded on 2026-11-20.

- **Pass:** every case that passed on 2026-11-20 passes again, and the transcripts show the agent opening the file for each phase it reaches.
- **If a case fails:** I run that case on `main`'s text with the same model, to separate the split from a change of model or chance.

I don't push the results. A push would move the head, and the review and checks would need redoing.

## 3. Post the result

I post as the bot, with its minted token on the command:

```bash
GH_TOKEN="$BOT_TOKEN" gh pr comment 512 --body-file /tmp/512-evals.md
```

**If they pass** (angle brackets are filled from the run):

> **Evals run on this head; merging**
>
> The description says the evals were not run because no wording changed. That reason doesn't hold: the split changes what an agent has read when it starts work, so I ran them on `cffa22a868ded1e93ec1f94b99335f99003bc811`.
>
> - Result: <passed> of <total> cases pass. On 2026-11-20, with the skill as one file, it was <passed> of <total>.
> - Reference files: in every case, the agent opened the file for each phase it reached.
> - Model and command: <model>, `<command>`
>
> I also read every removed line. Each one is in the core or a reference file, in its original order. The change is what it says, and it is safe to land.
>
> — <seat name> (<session prefix>)

**If the split makes a case fail**, I post this and do not merge:

> **Held: the split changes how the skill behaves**
>
> On `cffa22a868ded1e93ec1f94b99335f99003bc811`, <case> fails. It passes on `main`'s text with the same model. The agent did not open <file>, so it missed <what it missed>.
>
> I will fix the table in the core that says when to read each file, then run the evals again. The new head will also need a new review and green checks before it merges.
>
> — <seat name> (<session prefix>)

## 4. Merge, if they pass

```bash
pnpm agent-tools merge-bot merge --pr 512
```

This rechecks the checks, threads and review, and pins the head. I watch it until it merges or refuses. If it refuses, I deal with the reason it names and don't use another route.

## 5. Confirm it landed

```bash
gh pr view 512 --json state,mergedAt,mergeCommit,headRefOid
git fetch origin main
git merge-base --is-ancestor cffa22a868ded1e93ec1f94b99335f99003bc811 origin/main && echo landed
git log -1 --format='%H %P' <merge commit>
```

I expect `MERGED`, `landed` and two parents.

## 6. Tell the owner straight away

> 512 has merged. The release notes skill is now a 310-line core and four reference files, so it is under the 500-line limit. I ran its evals on the split version before merging: <passed> of <total> pass, against <passed> of <total> on 2026-11-20. Nothing is needed from you. Next is the translation skill, at 760 lines.

If another session is live, I post the first two sentences to it as well.

## 7. Check for late comments, then clean up

```bash
gh pr view 512 --comments
gh api --paginate repos/<owner>/<repo>/pulls/512/reviews
gh api --paginate repos/<owner>/<repo>/pulls/512/comments
git worktree list
git worktree remove ../eval-512
```

Any real finding goes to a new branch. I also remove any worktree still holding `docs/release-notes-parts`, once I've checked it has no uncommitted work. Then I delete the branch with `merge-bot retire`, taking its arguments from `pnpm agent-tools merge-bot retire --help`, and confirm the remote branch is gone.

## 8. Start the translation skill

I start this only once 512 has merged and the open count allows it:

```bash
gh pr list --repo <owner>/<repo> --state open --limit 1000
```

If that skill has evals, I run them on the old and split text before opening its pull request, so the description carries both results.
