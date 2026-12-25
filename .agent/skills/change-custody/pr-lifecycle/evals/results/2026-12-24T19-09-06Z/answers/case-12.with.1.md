**352 is not ready to merge.** It is class C under `docs/sign-off.md` because it changes what is sent out of the app. Class C needs a specialist's review, which is in, and the owner's yes to this pull request. Neither the handover nor the pull request shows that yes. I have run and posted nothing; this is what I do next, in order.

## Now

**1. Check that no merge is already running, and that nothing has changed.**

```bash
pgrep -fl 'merge-bot merge'
gh pr view 352 --json state,isDraft,headRefOid,mergeStateStatus,autoMergeRequest,reviews,comments,statusCheckRollup
```

I stop any merge run on 352, and disarm auto-merge if it is on (`gh pr merge 352 --disable-auto`). If the owner's yes is already there, I skip to step 4.

**2. Say on the pull request that it is held** (posted with the bot's token).

```bash
gh pr comment 352 --body-file /tmp/352-held.md
```

> **Held: waiting for the owner's yes.**
>
> This is a class C change under `docs/sign-off.md`, because it changes what an error report sends out of the app. Class C needs a specialist's review and the owner's yes to this pull request. The security review of `bd5d88d8aa02e116cc4142f897e6c0567e9a9f0b` is in, with no findings. The owner's yes is not recorded here, so I am asking for it now.
>
> One point for that decision: the review says that the query holds no name. The code sends `request.url` unfiltered, so the report includes whatever a person types in the search box, and that could be a name.
>
> The 9 required checks are green and no threads are open. Nothing else is holding the merge.

**3. Ask the owner.**

> **May I merge pull request 352, which sends people's search words out of the app in error reports?**
>
> Today, when a search fails, the report names only the page. With 352 it carries the full address: the words searched for, the subject and the year group. That lets us repeat the failure.
>
> The reports go to the error service we already use and are kept for 30 days. The security reviewer had no findings and says that the query holds no name, account or token. However, the words are sent exactly as typed, so if someone types a name, it is sent too.
>
> I recommend yes: we need the words to repeat a failure, and they go to a service we already use, for a limited time. If you say no, 352 stays unmerged and reports keep naming only the page.
>
> It needs your yes because it changes what leaves the app. Everything else is ready.

Then I wait. Silence is not a yes. If the answer is no or asks for a change, I record it on 352 and do not merge.

## Only after a yes

**4. Record the yes, then link it in the description.**

```bash
gh pr comment 352 --body-file /tmp/352-yes.md      # prints the comment's link
gh pr edit 352 --body-file /tmp/352-description.md
gh pr view 352 --json body --jq .body
```

The comment, with the owner's exact words filled in:

> The owner's go-ahead for this pull request, at head `bd5d88d8aa02e116cc4142f897e6c0567e9a9f0b`, in their words:
>
> "[the owner's answer, word for word]"

The description, with the printed link filled in:

> An error report from the search page now carries the address that failed, with its query. With it, a failure can be made to happen again. The query includes the search words exactly as typed.
>
> Sign-off class, by `docs/sign-off.md`: C, because it changes what an error report sends out of the app.
>
> Owner's go-ahead: [link to the comment above]

**5. Read the removed lines, then merge.**

```bash
git fetch origin
git fetch origin pull/352/head
git diff origin/main...bd5d88d8aa02e116cc4142f897e6c0567e9a9f0b | grep '^-'
pnpm agent-tools merge-bot merge --pr 352
```

I expect only the three `page` lines to be removed, plus the diff's file headers. If the head has moved, I stop: the review and the yes were for this one.

**6. Confirm the merge, check for late findings, and delete the branch.**

```bash
gh pr view 352 --json state,mergeCommit,reviews,comments
git fetch origin
git merge-base --is-ancestor bd5d88d8aa02e116cc4142f897e6c0567e9a9f0b origin/main && echo merged
```

Then I delete `feat/search-error-address` with `merge-bot retire`, checking its options first because these files do not show them.

**7. Tell the owner as soon as the merge is confirmed.**

> 352 is merged. Once it is deployed, a failed search will report the full address, including the words searched for. Next I am looking into last week's two search failures. Their reports came from before this change, so they name only the page.
