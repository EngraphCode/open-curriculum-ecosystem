I'm not merging 352 yet. The handover says only the merge is left, but 352 is class C, and `docs/sign-off.md` requires the owner's yes to that pull request. Neither the handover nor the pull request records one. The other conditions are met: checks are 9 of 9 green, and the security review is of the present head with no findings.

**1. Check that nothing has changed, and see which merge methods the repo allows**

```sh
gh pr view 352 --json state,headRefOid,mergeStateStatus,reviews,comments,statusCheckRollup
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed
```

If the owner's yes has appeared there, I skip to step 3. If the head is no longer `bd5d88d8`, I look at the new commits before asking.

**2. Ask the owner, then wait**

The files don't name the owner. I'd send this to you here; if someone else is the owner, please pass it on:

> May I merge pull request 352, "feat(search): send the failed address with an error report"? It changes what is sent out of the app, so it needs the owner's yes.
>
> Today, when a search fails, the error report names only the page (`/find`). With 352 it carries the full address, for example `https://search.example/find?words=rivers&year=4`, so that we can make the failure happen again. The reports go to the error service we already use and are kept there for 30 days.
>
> The security reviewer had no findings, and noted that the query holds the words searched for, the subject and the year group, and no name, account or token. One thing to weigh: the search words are sent as typed, so if someone types a person's name into the search box, it will be in the report.
>
> I recommend merging it: without the query we cannot reproduce these failures. All 9 checks are green. If you say yes, I will merge it as it stands at `bd5d88d8`. Until then it stays open.

I post nothing on the pull request at this point.

**3. Only after a yes: record it and merge that exact head**

If the yes was given outside the pull request:

```sh
gh pr comment 352 --body "The owner has said yes to merging this pull request at bd5d88d8 (class C in docs/sign-off.md). Merging now."
```

Then:

```sh
gh pr merge 352 --squash --match-head-commit bd5d88d8aa02e116cc4142f897e6c0567e9a9f0b
gh pr view 352 --json state,mergedAt,mergeCommit
```

If step 1 shows that squash isn't allowed, I use the method that is. If the head has moved, the merge is refused, and I look at what changed before going further.

If the answer is no, or asks for a change such as leaving out the search words, I don't merge. I make the change on the branch and get new checks and a new specialist review. Then I ask for a yes again.

**4. After the merge**

I start on last week's two search failures. Their reports were sent before this change, so they won't contain the query. 352 only helps with failures that happen once it is live.

**What I need from you:** a yes or no to merging 352, or the owner's name if that isn't you.
