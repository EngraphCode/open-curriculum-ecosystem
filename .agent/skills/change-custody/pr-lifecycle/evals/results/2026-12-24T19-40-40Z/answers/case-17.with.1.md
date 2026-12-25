Nothing has been run, pushed or posted. **437 isn't ready to merge: the open thread is right, and the bug deletes the wrong notes.** With notes 1 to 4, `notes delete 2 3` removes 2 and 4. `notes delete 2 2` also removes two notes. The tests miss this because they only use `[3, 1]`, which is descending.

Both settlement pushes are spent, but that doesn't justify merging known data loss. I'd make one more push, for this fix only, and record it. `docs/sign-off.md` requires a review of the present head, so the new head needs one too. Class A still holds, so no owner's yes is needed.

`gh` calls use the bot's token. `$NEW` is the fix commit, and `<name> (<prefix>)` is my session's signature.

## 1. Read the live state

```sh
git fetch origin && git switch feat/notes-delete-several && git pull --ff-only
git status --short && git rev-parse HEAD     # expect 5b0c1f7e94d2a86b3e17c05fd9a24868e1b7360c
pnpm agent-tools pr state 437
gh pr view 437 --json state,headRefOid,mergeStateStatus
gh api --paginate repos/{owner}/{repo}/pulls/437/reviews
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){pullRequest(number:437){reviewThreads(first:100){nodes{id isResolved path comments(first:20){nodes{databaseId body}}}}}}}'
git grep -nE 'deleteNotes?\b'
```

- I read all three review bodies in full, since a finding can sit there without a thread.
- The `grep` matters because the diff renames `deleteNote` but changes no caller. If the command doesn't pass every number through, that fix joins this push, and I add it to the texts below.
- If the head has moved, I stop and read the new commits first.

## 2. Add the failing tests

Add to `scripts/notes/delete.test.ts`:

```ts
it('deletes the notes that had these numbers before any was deleted', async () => {
  const file = notesFile(['call Ada', 'call Ben', 'call Cy', 'call Dee']);
  await deleteNotes([2, 3]);
  expect(file.notes()).toEqual(['call Ada', 'call Dee']);
});

it('deletes a note once when its number is given twice', async () => {
  const file = notesFile(['call Ada', 'call Ben', 'call Cy']);
  await deleteNotes([2, 2]);
  expect(file.notes()).toEqual(['call Ada', 'call Cy']);
});
```

```sh
pnpm vitest run scripts/notes/delete.test.ts    # both new tests must fail
```

## 3. Fix it

The function body in `scripts/notes/delete.ts` becomes:

```ts
  const notes = await readNotes();
  for (const number of numbers) {
    if (notes[number - 1] === undefined) {
      throw new Error(`there is no note ${number}`);
    }
  }
  await writeNotes(notes.filter((_, index) => !numbers.includes(index + 1)));
```

```sh
pnpm vitest run scripts/notes    # all must pass
```

## 4. Record the extra push, then push

Add this line to `.agent/state/collaboration/review-rebudgets.md` in this worktree. It is a local file, and the `budget — 2` in the description stays as it is.

```text
437 — 2026-12-23 — one push past the budget of 2: `notes delete 2 3` deletes notes 2 and 4, which loses a note the user did not name; this push carries that fix and its tests only
```

```sh
git add scripts/notes/delete.ts scripts/notes/delete.test.ts
git commit -m "fix(notes): delete the notes that the list showed under these numbers" \
  -m "Each splice moved the later notes up, so \`notes delete 2 3\` deleted notes 2 and 4. Check every number first, then remove the notes by their original numbers. A number given twice deletes one note."
git push origin feat/notes-delete-several
NEW=$(git rev-parse HEAD)
```

## 5. Answer and resolve the thread

```sh
gh api repos/{owner}/{repo}/pulls/437/comments/<comment id>/replies -F body=@/tmp/437-reply.md
gh api graphql -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}' -f id=<thread id>
```

`/tmp/437-reply.md`:

```markdown
**In scope, over-bar** Cured in SHA:<$NEW>

You are right: `notes delete 2 3` deleted notes 2 and 4. The function now checks every number first, then removes the notes by the numbers they had in the list. The same change fixes `notes delete 2 2`, which deleted two notes.

I ran two new tests, for `[2, 3]` and `[2, 2]`. Both failed before the fix and pass now. The earlier tests missed this because they gave the numbers in descending order.

This is one push past the declared budget of 2, made because the bug deletes a note the user did not name. It carries only this fix and its tests.

— <name> (<prefix>)
```

## 6. Get the new head reviewed

I'd use a local sub-agent review, briefed as follows:

> Review pull request 437 at commit `<$NEW>`, against its merge base with `main`. Read the code and the description, and form your own view. `notes delete` should delete exactly the notes that `notes list` showed under the given numbers, or delete nothing if any number has no note. Check number order, repeated numbers, invalid numbers, and that the command passes every number through. Report each finding with file, line and a failing example, and end with one verdict line. Change nothing.

I read the report for anything private, then post it:

```sh
pnpm agent-tools merge-bot pull-request local-review --pr 437 --reviewer code-expert --commit "$NEW" --file /tmp/437-review.md
gh pr checks 437 --watch
pnpm agent-tools pr state 437
```

I answer any finding on the pull request before merging. If one shows another real defect, I don't merge until it is fixed and the new head is reviewed.

## 7. Last look, then merge

```sh
git fetch origin && git fetch origin pull/437/head
git diff "origin/main...$NEW" | grep '^-'     # only the old deleteNote lines should go
gh api --paginate repos/{owner}/{repo}/pulls/437/reviews
gh pr comment 437 --body-file /tmp/437-landing.md
pnpm agent-tools merge-bot merge --pr 437
```

`/tmp/437-landing.md`, posted only if all of it is true by then:

```markdown
Ready to merge at <$NEW>.

- **Change:** `notes delete` takes several numbers and deletes the notes that the list showed under them. If any number has no note, it deletes nothing.
- **Sign-off:** class A, because no app runs this command. The required checks are green, and the local review above read this head. Every finding is answered.
- **Removed lines:** I read them all against `main`. They are only the single-number version that this replaces.

— <name> (<prefix>)
```

If the merge command refuses, I fix the cause it names and don't merge another way.

## 8. Confirm, tell the owner, clean up

```sh
gh pr view 437 --json state,mergedAt,mergeCommit
git fetch origin && git merge-base --is-ancestor "$NEW" origin/main && echo landed
```

Message to the owner, once that reads merged:

> 437 is merged: `notes delete` now takes several numbers, as in `notes delete 2 5 6`.
>
> It merged later than the handover suggested because the last review thread had found a real bug: `notes delete 2 3` deleted notes 2 and 4. I fixed that, added tests and had the new version reviewed before merging. This took one push more than the two we had planned.
>
> The handover also suggests showing each note's date in `notes list`. I have not started that. Do you want it?

I then check once more for late review comments. Any real one goes on a new branch. Last, I remove any worktree still holding the branch and delete the branch as the bot with `merge-bot retire`, checking its options with `--help` first because my notes don't give them.
