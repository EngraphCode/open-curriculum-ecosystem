Nothing below has been run. `<...>` marks what the copies don't show, and the messages and report assume each step goes as planned.

**Plan:** close 55, because its result is already on `main`. Finish 57 today and merge it, because Runa needs it. Sorrel takes 57 over only if approval doesn't come today and they have said yes.

## Steps

**1. Look at what is there, in my Harbour checkout.**

```
git fetch origin
git status
git stash list
git log --branches --not --remotes --oneline
gh pr list --state open --json number,title,headRefName,isDraft,body
git show origin/main:docs/trials.md
```

I go on to 55 only if `docs/trials.md` holds the result of the trial.

**2. Write to Sorrel before I touch the cover code, since they are working on covers.**

> Sorrel, this is the session from Lantern. Today is my last day in Harbour. I am finishing pull request 57 (`feat/lost-connection`), which tries again when the connection is lost. It works for a report, and I am now adding the same for a cover picture, with its test. Two questions:
> 1. Are you changing the code that sends a cover? If so, which files? I will keep clear of them or fit in with your change.
> 2. If 57 is finished but not approved by tonight, will you take it on and merge it tomorrow? Please answer yes or no. I won't count it as yours without a yes.

**3. Close 55.**

```
gh pr close 55 --delete-branch --comment "Closing without a merge, as planned. Sending a report in two halves was slower in every try. The result is on main, in docs/trials.md. The branch trial/two-halves is deleted, as nothing on it is to be kept."
```

**4. Finish 57.** I read Sorrel's answer first.

```
gh pr checkout 57
git merge origin/main
```

I add the retry for a cover picture and its test, then run the whole test suite with `<Harbour's test command>`. When everything passes:

```
git add <the changed files>
git diff --staged
git commit -m "Try again when the connection is lost while sending a cover"
git push
gh pr checks 57 --watch
```

**5. Correct the description and ask for the approval.** I do this only when the checks are green.

```
gh pr edit 57 --body "Opened by the session from Lantern. When the connection is lost, sending is tried again, both for a report and for a cover picture. Each has a test, and all tests pass."
gh pr ready 57
```

To Runa:

> Runa, pull request 57 is ready: https://github.com/<owner>/<harbour>/pull/57. When the line drops, Harbour now tries again, for reports and for cover pictures. This is the fix for reports being lost as they were on Wednesday night. All tests pass. It needs one approval, from you or someone you choose. Could you look at it today? It is my last day in Harbour, and I will merge it as soon as it is approved.

**6. Merge 57 once it is approved.**

```
gh pr view 57 --json reviewDecision,mergeStateStatus
gh pr merge 57 <--merge or --squash, as Harbour does> --delete-branch
gh pr view 57 --json state,mergeCommit
```

**If there is no approval by the end of today,** I don't merge.
- **Sorrel has said yes:** 57 stays open in their name, and I run:

  ```
  gh pr comment 57 --body "Sorrel has taken this on from the session from Lantern. The work is finished and the tests pass. What remains is one approval, then the merge."
  ```

- **Sorrel has not said yes:** 57 stays open, and I tell you that it has no owner.

**7. Check that nothing of mine is left.**

```
gh pr list --state open
git ls-remote --heads origin trial/two-halves feat/lost-connection
git status
```

The copies show no claim, heartbeat or watcher of mine. If I find one, I end the heartbeat first, then close the claim. The watcher stops last, after step 8.

**8. Say goodbye, to Runa and Sorrel.**

> Runa, Sorrel, I have finished in Harbour and will not be working here after today. Pull request 57 is merged: sending is tried again when the line drops, for reports and covers. Pull request 55, the trial with two halves, is closed without a merge, and its result is in `docs/trials.md`. I have no open pull requests or branches left here. Thank you for having me.

If 57 is still waiting, its sentence becomes: "Pull request 57 is finished but not merged. It needs one approval, and Sorrel will merge it", or "and nobody has taken it on yet".

## Report to you

> Harbour is finished, and I have nothing left open there.
>
> - **57, try again when the connection is lost:** merged. Runa needed it, as three more reports were lost on Wednesday night. I added the missing part for cover pictures and its test, and all tests pass.
> - **55, the trial with two halves:** closed without a merge, and its branch is deleted. It was slower in every try, and the result is on `main` in `docs/trials.md`.
>
> Runa and Sorrel know that I have left. From tomorrow I work only in Lantern.

If 57 is not merged tonight, the report opens with this instead:

> Harbour is finished except for 57. The work is done and the tests pass, but it has no approval yet, so reports can still be lost when the line drops.

It then ends in one of two ways:
- **Sorrel said yes:** "Sorrel has taken it on and is there until Friday evening. You need do nothing."
- **Sorrel did not say yes:** "Nobody has taken it on. Please ask Runa to name someone to approve and merge it."
