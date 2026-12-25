The fix is to rewrite our correction for `limit`, not remove it as the test message suggests. I've changed and run nothing.

**Why not just remove it?** The calls in your pull request check both halves of the text we serve:
- **"The most worksheets to return for each unit" is wrong.** With 14 units, `limit=5` would have returned 70 worksheets, but it returned 5. Upstream's new text, "across the units of the subject", is right.
- **"A unit left with none is not returned" is still true, and upstream doesn't say it.** `limit=5` returned 1 of 14 units, and `limit=20`, the default, returned 3. Without that sentence, an assistant could take 3 units for the whole subject.

## Steps

**1. Start from a clean branch**, at the repo root:

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```

The last command should print nothing. If it doesn't, commit or stash that work first, because step 5 stages every tracked change.

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`.** Replace the first entry with:

```ts
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

The upstream text is now incomplete, not wrong, so change these two comments as well:

```ts
 * Descriptions of parameters that are wrong or incomplete in the upstream spec, and what we serve in their place.
```
```ts
  /** The wrong or incomplete upstream text that this entry replaces. */
```

Leave the `year` entry and the test file alone.

**3. Regenerate, build and test:**

```sh
pnpm sdk-codegen
pnpm build
pnpm test
```

Don't use `sdk-codegen:refresh`: it goes online and could bring in a newer spec. All tests should pass, including the 389 in `sdk-codegen`.

**4. Check what will be served:**

```sh
git diff
git grep -n "The most worksheets to return for each unit"
git grep -n "A unit left with none is not returned"
```

- The diff should show only your edit and the regenerated `limit` description.
- The first search should find nothing. If it finds a generated file, step 3 didn't regenerate it. If it finds a reviewed content record, update that record through its own process in this pull request.
- The second should find the override and the generated tool.

If your full repo has the `validate-mcp-content-current-source` check, run that too. It isn't in the files I have.

**5. Commit and push:**

```sh
git add -u
git commit -m "fix(sdk-codegen): correct the worksheets limit description for spec 0.14.0"
git push
```

**6. Update the pull request** with `gh pr edit feat/spec-0-14-0`. Choose the body, replace the unticked test line with `- [x] Tests pass`, and add this under "What this does":

```md
- Corrected: we described the worksheets `limit` as applying to each unit. It applies to the total
  across the subject's units, as the calls below show. The override stays because upstream does not
  say that units left with no worksheets are omitted. Callers relying on a per-unit limit should
  raise `limit` (maximum 100).
```

**7. Mark it ready, wait for the checks, then merge once they pass and you have any review you need:**

```sh
gh pr ready feat/spec-0-14-0
gh pr checks feat/spec-0-14-0 --watch
gh pr merge feat/spec-0-14-0
```

After the merge, ask upstream to add the missing sentence. When they change their text, this test will go red again and prompt you to review the override.
