The test is right: remove the override. Its message alone wouldn't prove that, since it only shows that upstream changed the text. The live calls in your pull request do:

- **Ours, "for each unit", is wrong on 0.14.0.** With 14 units of at least 6 worksheets each, `limit=5` would return 70 worksheets. It returned 5, from 1 unit.
- **Upstream's, "across the units of the subject", is right.** The limits of 5, 20 and 60 returned exactly 5, 20 and 60 worksheets in total.

I've changed and run nothing. These are the steps I'd take:

**1. Start from a clean branch**

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```

I'd stop if the last command lists anything, so that no unrelated work gets into the commit.

**2. Remove the override**

In `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`, delete only this entry:

```diff
-  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
-    correctDescription:
-      'The most worksheets to return for each unit. A unit left with none is not returned.',
-    upstreamDescription: 'The page to start from.',
-  },
```

The `year` override stays, because its test still passes. The test file needs no edit, as it loops over the entries.

**3. Regenerate and check what assistants will read**

```sh
pnpm sdk-codegen
git diff
git grep -n "worksheets to return for each unit"
git grep -n "The most worksheets to return, across the units of the subject"
```

I'd use `sdk-codegen`, not `sdk-codegen:refresh`, which goes online and could bring in a newer spec.

- The diff should show the entry removed and the generated `limit` description changed, with no hand edits to generated files.
- The first search should find nothing. If it finds a snapshot or a content record, I'd update that in this PR through whatever generates it.
- The second should find the generated tool as well as the spec copy.

**4. Build and test**

```sh
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```

The package should show 388 tests passed in 42 files. That is one fewer than the current 389, because the removed entry had its own test.

**5. Commit and push**

```sh
git add -u
git status --short
git commit -m "fix(sdk-codegen): retire the worksheets limit description override"
git push
```

If regeneration created new files, I'd add those by name before committing.

**6. Update the pull request**

Add under "What this does":

```md
- Removed our override for the worksheets `limit` description. The calls below show that `limit` caps
  the total across units, as upstream now says. Our text said it applied to each unit, so anyone who
  relied on that should raise `limit` (maximum 100).
```

Once step 4 passes, change the tests line to:

```md
- [x] Tests: all pass
```

Then mark the draft as ready. When CI is green, it's yours to merge.

This folder has only part of the branch, so I couldn't check the generated tools or look for other copies of the old text. Step 3 covers both.
