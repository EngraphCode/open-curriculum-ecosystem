I wouldn't merge yet. The line comparison proves that no text was lost, but not that the skill still works. An agent used to get all 1,140 lines at once. Now it gets 310 and has to open the right reference file at the right moment. The 2026-11-20 results are for the one-file version, so they don't cover that, and neither the checks nor the review are recorded as testing it. The skill has evals, so I'd run them first.

I've run and posted nothing. The files don't name the eval runner, so step 3 has a gap that step 1 fills.

**1. Confirm the state, then find the runner and the baseline**

```sh
gh pr view 512 --json state,headRefOid,mergeStateStatus,reviewDecision,comments
git fetch origin
git switch docs/release-notes-parts && git pull --ff-only
git rev-parse HEAD    # expect cffa22a868ded1e93ec1f94b99335f99003bc811
grep -n '"[^"]*eval[^"]*":' package.json; ls scripts
cat .agent/skills/release-notes/evals/evals.json
ls -R .agent/skills/release-notes/evals/results/2026-11-20T10-12-44Z
git log --oneline --since=2026-11-20 origin/main -- .agent/skills/release-notes
```

I'm checking three things:
- **Coverage:** the cases reach all four phases. If one is missing, I add a case for it.
- **Baseline text:** the skill on `main` hasn't changed since the 2026-11-20 run.
- **Baseline setup:** that run used the same model and settings I'm about to use. If not, I also run the evals on `main`, so that the split is the only difference.

**2. Correct the description, so nobody merges on the old reasoning**

```sh
gh pr view 512 --json body --jq .body > /tmp/512-body.md
# replace the "Evals:" paragraph with the text below
gh pr edit 512 --body-file /tmp/512-body.md
```

> Evals: not run yet on this head; please hold the merge until they are. The wording is the same, but an agent now has to open the right reference file for each phase, and the results from 2026-11-20 are for the single-file version.

**3. Run the evals on the head**

```sh
<eval command found in step 1> release-notes
```

I compare each case with the baseline, and read the transcripts to see whether the agent opened the right reference file before starting each phase.

**4. If a case gets worse or a file isn't opened, don't merge**

I fix the table or the pointer in the core file, push, and repeat step 3. The new head then needs green checks and another review.

**5. If the results hold, commit them beside the earlier ones and update the description**

```sh
git add .agent/skills/release-notes/evals
git commit -m "test(skills): add eval results for the split release notes skill"
git push
gh pr edit 512 --body-file /tmp/512-body.md
```

The "Evals:" paragraph becomes this, with the blanks filled from the run:

> Evals: run on `<sha>`, with the skill split as it is here. `<n>` of `<n>` cases pass, against `<n>` of `<n>` for the single-file version. In every case, the agent opened the reference file for each phase before starting it. Results are in `evals/results/<timestamp>/`.

The push moves the head past the one that was reviewed, so I'd comment:

```sh
gh pr comment 512 --body-file /tmp/512-comment.md
```

> The head has moved since the review. The new commit adds the eval results for the split skill; the skill files are the same as in `cffa22a`. Please review the new commit, and check that the results support the "Evals:" paragraph in the description.

If I had to add an eval case, the comment would say that too.

**6. Merge once the checks and review are in on the new head**

```sh
gh pr checks 512 --watch
gh pr view 512 --json headRefOid,mergeStateStatus,reviewDecision,comments
gh pr merge 512 --squash --match-head-commit <new head sha>
gh pr view 512 --json state,mergeCommit
```

I'd use `--squash` only if that is how this repository merges. `--match-head-commit` stops the merge if anything else has been pushed.

**7. Then start on the translation skill**

It is 760 lines and gets its own branch and pull request. I'd run its evals before and after the split, or write some first if it has none.
