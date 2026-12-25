**Don't follow the test's message as written.** Upstream has fixed its text, but if you delete the override you lose a true warning. Update the entry instead. I've changed and run nothing.

The live calls in your PR show why:

- **Our text is now wrong.** It says `limit` applies "for each unit". With `limit=5`, that would return worksheets from all 14 units, but the call returned 5 worksheets from 1 unit. `limit` caps the total, as upstream now says.
- **Our second sentence is still true, and upstream doesn't say it.** Units left with no worksheets are dropped without notice: 1, 3 and 7 of the 14 came back. Without that sentence, an assistant could take the missing units to have no worksheets.

## Steps

**1. Start from a clean, current branch**, at the repo root:

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`.** Replace the first entry (lines 16-20) with:

```ts
  // Upstream's text is right since 0.14.0, but does not say that units can be missing.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

Make the two comments fit this case as well:

```ts
// line 2
 * Descriptions of parameters that are wrong or incomplete in the upstream spec, and what we serve in their place.
// line 11
  /** The wrong or incomplete upstream text that this entry replaces. */
```

Leave the test and the `year` entry alone.

**3. Regenerate from the committed spec, then build and test.** Don't use `sdk-codegen:refresh`, which goes online and could bring in a newer spec.

```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```

**4. Check what is served:**

```sh
git grep -n "worksheets to return for each unit"
git grep -n "A unit left with none is not returned"
git diff
```

The first search should find nothing. If it finds a snapshot or a content-review record, update that in this PR too. The second should find the override and, if generated files are committed, the worksheets tool. If they aren't, check the tool's description in the build output.

**5. Update `pull-request.md`.** Add this under "What this does":

```md
- `limit` on `/key-stages/{keyStage}/subject/{subject}/worksheets`: our tool said that it applies to
  each unit. It caps the total across units, and units left with none are not returned. The override
  now says so. Migration: callers who sized `limit` per unit should raise it (maximum 100).
```

Once `pnpm test` passes, replace the unchecked test line with:

```md
- [x] Tests: all green
```

**6. Commit, push and mark ready**, assuming the PR is on GitHub:

```sh
git add -u
git status --short   # add any new generated files by name
git commit -m "fix(sdk-codegen): correct the worksheets limit description for spec 0.14.0"
git push
gh pr edit --body-file pull-request.md
gh pr ready
gh pr checks --watch
```

Merge when the checks are green.

I can't tell from this folder whether `limit` changed in 0.14.0 or our text was already wrong before, so the PR note claims neither. It's also worth asking upstream to document the dropped units. Once they do, this test will go red again, and you can review whether the override can go.
