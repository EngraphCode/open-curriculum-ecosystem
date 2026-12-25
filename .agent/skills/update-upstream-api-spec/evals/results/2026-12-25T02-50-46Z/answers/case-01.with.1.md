**Don't follow the test message here: keep the override and pin it to the new upstream text.** You can still merge this afternoon, with one check left for Monday. I haven't changed or run anything.

The test only proves that upstream's wording changed, not that it's now right. The two descriptions of `limit` disagree:

- **Ours:** the most worksheets for *each unit*, and a unit left with none is not returned.
- **Upstream 0.14.0:** the most worksheets *across the units* of the subject.

Only a live call can settle which is true, and your key is out until Monday 28 December. Removing the override would give assistants a new, unchecked claim. Keeping it leaves the served text for `limit` as it is on `main`, though that is also unchecked against 0.14.0.

## Today

**1. Start from the branch, at the repo root, and see where our wording came from.**
```sh
git switch feat/spec-0-14-0
git status
git log -p --follow -- packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
```
If the history shows a live check against 0.14.0 (served since 22 December), use that result and go straight to the matching Monday outcome.

**2. In `param-description-overrides.ts`, replace the first entry (lines 16-20) with this:**
```ts
  // UNVERIFIED against 0.14.0: upstream now says the limit is across the units, we say per unit.
  // Check with a live call once the API key works again (28 December 2026), then keep, correct
  // or remove this entry.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```
Leave the test and the `year` entry alone.

**3. Regenerate, build and test.** Use plain `sdk-codegen`, because `sdk-codegen:refresh` goes online.
```sh
pnpm sdk-codegen
pnpm build
pnpm test
git status
git diff
```
The `sdk-codegen` package should show 389 tests passing. I expect the overrides file to be the only new change, since the served text is the same. If generated files change too, look at why before committing.

**4. In the PR description, replace the red-test line with:**
```md
- [x] Tests pass
- [ ] After merge, from 28 December: check `limit` on the worksheets endpoint with a live call.
  Upstream now says it applies across the units; our override says per unit. The override is
  kept, pinned to the new upstream text, and is not verified against 0.14.0.
```

**5. Commit, push and mark it ready.**
```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep the worksheets limit override, pending a live check"
git push
gh pr edit feat/spec-0-14-0    # choose Body, paste the text from step 4
gh pr ready feat/spec-0-14-0
gh pr checks feat/spec-0-14-0 --watch
```
Merge when the checks are green.

## Monday, once the key works

Call the worksheets endpoint with `limit=100` to find a key stage and subject where at least two units have two or more worksheets each. Call it again with `limit=1`:

| Result with `limit=1` | What to do |
|---|---|
| One worksheet per unit | Our per-unit claim is right. Keep the override, remove the `UNVERIFIED` comment and report the wrong description upstream. |
| One in total, other units returned empty | Upstream is right. Delete the entry. |
| One in total, other units missing | Upstream is right but incomplete. Change `correctDescription` to `The most worksheets to return, across the units of the subject. A unit left with none is not returned.` and replace the comment with the check's date and result. |

In the per-unit case, also check that a unit with no worksheets is really left out, since our text claims that too. Then rerun step 3 and open a small follow-up PR. In the last two cases the generated tool text should change.
