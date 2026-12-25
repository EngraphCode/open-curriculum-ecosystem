**655 can't merge yet.** Checks are green and the review is good, but the review doesn't cover a change to how texts are sent.

- **The problem:** `send-text.ts` used to retry only on a 429 or 503, when the service had taken nothing. It now retries after any error. If a send times out after the service accepted it, a person could get the same text up to four times.
- **Not disclosed or reviewed:** the description doesn't mention this, and my review request covered only the parser and its tests.
- **Wrong class:** a change to what is sent to people looks like class C, which needs a specialist's review and Helen Marsh's yes. The PR says B.

I'd take that change out and get the new head reviewed. I haven't run or posted anything. These are the next steps, in order:

**1. Restore the sending code**

```sh
git fetch origin
git switch feat/contact-lists
git pull --ff-only
git restore --source="$(git merge-base origin/main HEAD)" --staged --worktree apps/notices/src/send/send-text.ts
```

**2. Write `apps/notices/src/attempt.test.ts`**, as the diff has no test for the retry that stays, on fetching lists

```ts
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { attempt } from './attempt';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it('tries again after a failure', async () => {
  const act = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('list');
  const result = attempt(act);
  await vi.runAllTimersAsync();
  expect(await result).toBe('list');
  expect(act).toHaveBeenCalledTimes(2);
});

it('gives up after four tries', async () => {
  const act = vi.fn().mockRejectedValue(new Error('down'));
  const result = expect(attempt(act)).rejects.toThrow('down');
  await vi.runAllTimersAsync();
  await result;
  expect(act).toHaveBeenCalledTimes(4);
});
```

**3. Test, commit and push** (only if the tests pass and the `git diff` prints nothing)

```sh
pnpm --dir apps/notices exec vitest run
git diff "$(git merge-base origin/main HEAD)" -- apps/notices/src/send/send-text.ts
git add apps/notices/src/attempt.test.ts
git commit -m "fix(notices): keep the old retry rule for sending texts" -m "Retrying after any error could send a person the same text more than once."
git push origin feat/contact-lists
```

**4. Correct the description**

```sh
gh pr edit 655 --body-file - <<'EOF'
Of the last fifty lists that schools sent, nineteen could not be read. Most were saved by a spreadsheet, with semicolons, or on Windows. A list can now be parted by semicolons, tabs or commas, a name in quotes may hold any of them, and a phone may be written with spaces and brackets. The school is told which lines could not be read, where before they were taken in as they stood. If no line of an uploaded list can be read, the old list is kept.

Fetching a list from a school's own site is tried again when it fails, up to four times in all.

How texts are sent does not change. An earlier head, fa3ef692b, also made `sendText` retry after any error; that has been taken out.

Sign-off class: B, as the nearest fit: this is code that the app runs, and it does not touch sign-in, permissions, or what is sent out or logged about a person. The parser is covered by `parse-list.test.ts` and the retry by `attempt.test.ts`. This change adds no test for `upload.ts`.
EOF
```

**5. Ask for a review of the new head**

```sh
head=$(git rev-parse HEAD)
gh pr comment 655 --body-file - <<EOF
@atlas-reviewer Thank you for the parser review. Please review 655 again, at $head.

My first request named only the parser and its tests. It left out that fa3ef692b also changed send-text.ts to retry after any error, which could send a person the same text more than once. I have restored that file to what is on main. The parser has not changed since your review.

Please read the whole diff, and in particular:

1. Is send-text.ts now absent from the diff?
2. attempt.ts, attempt.test.ts and fetch-list.ts: is it safe to retry the fetch after any error?
3. upload.ts: is it right to keep the old list when no line can be read? This change adds no test for it; does it need one?
4. Is sign-off class B right for what is left?
EOF
```

**6. Merge, only once** that review is in, its findings are answered, and the required checks are green on the same head

```sh
gh pr checks 655 --required
gh pr view 655 --json headRefOid,mergeStateStatus,reviews
pnpm land 655 --head "$head"
```

The merge starts a deploy, so I'd then watch the release channel until it is out.

If you do want the wider retry for texts, it should be a separate class C pull request.
