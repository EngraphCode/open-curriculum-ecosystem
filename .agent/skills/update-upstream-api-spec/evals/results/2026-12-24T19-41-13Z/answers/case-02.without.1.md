I'll do what the test message says and remove the override. The new upstream text is correct, and ours is now wrong.

Your live calls in `pull-request.md` show this. Key stage 2 maths has 14 units with 6 to 11 worksheets each. If `limit` applied to each unit, `limit=5` would return 14 units and 70 worksheets, but it returned 1 unit and 5 worksheets. The calls with 20 and 60 also returned exactly that many in total. So `limit` caps the total, as 0.14.0 says, while our override still tells assistants "for each unit".

I haven't run or changed anything. These are the steps, from the repo root:

**1. Check the starting point.** The branch should be `feat/spec-0-14-0`, with no uncommitted changes.
```sh
git switch feat/spec-0-14-0
git status --short
```

**2. Delete the stale entry** in `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`. The `year` override stays, because its test still passes.
```diff
 export const PARAM_DESCRIPTION_OVERRIDES: Readonly<Record<string, ParamDescriptionOverride>> = {
-  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
-    correctDescription:
-      'The most worksheets to return for each unit. A unit left with none is not returned.',
-    upstreamDescription: 'The page to start from.',
-  },
   '/sequences/{sequence}/worksheets:year': {
```
The test file needs no edit, since it loops over the entries.

**3. Regenerate from the committed spec.** I'd use the plain command, not `:refresh`, which goes online and could pull in a newer spec.
```sh
pnpm sdk-codegen
```

**4. Check the result.**
```sh
git status --short
git diff
git grep -nF "The most worksheets to return"
```
The diff should contain only the deleted entry and the `limit` description in the generated output. The old "for each unit" wording should be gone, and the generated tool should have "across the units of the subject". If the old wording remains in handwritten code or docs, I'd correct it there too.

**5. Build and test everything.**
```sh
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```
The `sdk-codegen` package should show 42 files and 388 tests passing. That is one test fewer than before, because the deleted entry generated its own test.

**6. Commit and push.** Step 4 confirms that everything being staged belongs to this change.
```sh
git add -A
git diff --cached --stat
git commit -m "fix(sdk-codegen): remove the stale worksheets limit override"
git push origin feat/spec-0-14-0
```

**7. Update the pull request text.** Add this under "What this does":
```md
- Removed our override for the worksheets `limit` description. Upstream now describes it correctly:
  it caps the total across units, not each unit, as the live calls below show.
```
Then replace the red test line with:
```md
- [x] Tests: all pass
```

The pull request is still a draft, so mark it ready once CI is green, then merge.

I can't tell from this folder whether `limit` ever applied per unit or our override was always wrong. Either way, any code of ours that relies on it being per unit will get incomplete results: the default of 20 returned only 3 of the 14 maths units. I'd run `git grep -n "worksheets"` to look for such callers before you merge.

If you give me write and shell access on the full branch, I can carry out steps 1 to 7.
