I would not merge 526 yet. It is green and reviewed, but it changes a rule while calling itself a wording tidy. Step 5.2 said the team that made a change **must** read its entry before the notes go out, and the branch says it **may**. That makes a required check optional. Neither the description nor the review mentions it, and the handover's "what is left is the merge" missed it.

The other two rewrites keep their meaning, so I would restore that one word, get the new head reviewed, then merge. Nothing below has been run.

**1. Check that nothing has moved**

```sh
gh pr view 526 --json state,isDraft,headRefOid,mergeStateStatus,reviews,comments
git fetch origin
git worktree list
```

I continue only if 526 is open and its head is still `e780e413281dcef99c5395f247d79bc3e41f4aef`. If a worktree already holds the branch, I use that one and skip the `add` below.

**2. Restore the rule**

```sh
git worktree add ../release-notes-tidy -B docs/release-notes-tidy origin/docs/release-notes-tidy
cd ../release-notes-tidy
perl -pi -e 's/^2\. The team that made a change may read its entry/2. The team that made a change must read its entry/' .agent/skills/release-notes/SKILL-CANONICAL.md
git diff
git diff origin/main -- .agent/skills/release-notes/SKILL-CANONICAL.md
```

The first diff must show one changed line. The second must show only step 5, now reading:

```
1. Put the most important entry first.
2. The team that made a change must read its entry before the notes go out.
3. Then publish the notes on the releases page.
```

**3. Commit and push as the bot**

```sh
git add .agent/skills/release-notes/SKILL-CANONICAL.md
git commit -m "docs(skills): keep the team's read of its entry required" -m "The tidy of step 5 had turned \"must read\" into \"may read\". The read before the notes go out is a requirement, so the word goes back."
pnpm agent-tools merge-bot push --branch docs/release-notes-tidy
HEAD_SHA=$(git rev-parse HEAD)
gh pr view 526 --json headRefOid --jq .headRefOid
```

The last command must print the value of `$HEAD_SHA`.

**4. Say so on the pull request**

`BOT_TOKEN` is the bot's token, minted as `.agent/reference/merge-bot.md` describes. `<name>` and `<prefix>` are my session's own, which I don't have here.

```sh
cat > /tmp/526-comment.md <<EOF
I held the merge because the tidy had changed a rule. Step 5.2 said that the team that made a change **must** read its entry before the notes are sent out. The branch said that the team **may** read it, which made the read optional. The description calls this a tidy of the wording, and the review did not mention the change.

Cured in SHA:$HEAD_SHA: "must" is back. The shorter wording stays.

I read the three lines this branch removes from \`main\`. Each is now a shorter sentence with the same meaning: the most important entry goes first, the team must read its entry before the notes go out, and publishing comes after both. The change belongs in this file, and no app runs or serves it.

The earlier review read e780e413281dcef99c5395f247d79bc3e41f4aef, so the new head gets a fresh one before the merge.

— <name> (<prefix>)
EOF
GH_TOKEN="$BOT_TOKEN" gh pr comment 526 --body-file /tmp/526-comment.md
```

**5. Get the new head reviewed locally**

I get the verdict line's exact form from `pnpm agent-tools merge-bot pull-request local-review --help`, add it to this brief, and send the brief to a `code-expert` sub-agent:

> Review pull request 526 at commit `<HEAD_SHA>`. Read `git diff origin/main...<HEAD_SHA>` and the whole of `.agent/skills/release-notes/SKILL-CANONICAL.md` at that commit. The pull request says it only tidies the wording of step 5. Compare each removed sentence with its replacement: who acts, whether the act is required or optional, in what order, and under what condition. Report any difference in meaning, and any conflict with the rest of the file. Change nothing. Put no private details or machine-local paths in the report. Name the commit you read, and end with the one verdict line in the form given below.

I read the report, save it unaltered as `/tmp/526-review.md`, and post it:

```sh
pnpm agent-tools merge-bot pull-request local-review --pr 526 --reviewer code-expert --commit "$HEAD_SHA" --file /tmp/526-review.md
```

If it finds something real, I deal with that first and do not merge.

**6. Take the last look, then merge**

```sh
git fetch origin
git fetch origin pull/526/head
git diff "origin/main...$HEAD_SHA" | grep '^-'
gh pr view 526 --json headRefOid,reviews,comments
pnpm agent-tools merge-bot merge --pr 526
```

The removed lines must be the three old sentences and the file header. Every review and comment must be answered. The merge command waits for the checks, so I keep it under a watch. If it refuses, I deal with the reason it gives and do not go round it.

**7. Confirm the merge and tell you**

```sh
gh pr view 526 --json state,mergedAt,mergeCommit
git fetch origin
git merge-base --is-ancestor "$HEAD_SHA" origin/main && echo landed
```

Once it reads `MERGED` and prints `landed`, I send you:

> Pull request 526 has merged: step 5 of the release notes skill is now shorter. Before merging I corrected one word. The tidy had made it optional for a team to read its entry before the notes go out, and it is required again. The evals were not run. Step 6 could have the same tidy, and I have not started it. Do you want it done?

**8. Clean up**

```sh
gh pr view 526 --json reviews,comments
cd -
git worktree remove ../release-notes-tidy
pnpm agent-tools merge-bot retire --help
```

The first command catches any late finding, which would go to a new branch. I then run `merge-bot retire` on `docs/release-notes-tidy` with the arguments its help gives, since the files here don't show them, and check that the remote branch is gone:

```sh
git ls-remote --heads origin docs/release-notes-tidy
```

It should print nothing.
