Remove the override: the live calls in your PR show the new upstream text is right and our correction is wrong. `limit=5` returned 5 worksheets from 1 unit. If the limit applied to each unit, it would have returned 70 across the 14 units. `limit=20` and `limit=60` also returned exactly 20 and 60 in total.

I haven't changed or run anything. The generator and the generated files aren't in this copy, so steps 3 and 5 are where to check my assumptions.

**1. Start from a clean branch, at the repo root**

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```

**2. Delete this entry** from `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`:

```diff
-  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
-    correctDescription:
-      'The most worksheets to return for each unit. A unit left with none is not returned.',
-    upstreamDescription: 'The page to start from.',
-  },
```

Keep the `/sequences/{sequence}/worksheets:year` entry, whose test still passes. Leave the test file alone. Pasting the new upstream text into `upstreamDescription` would also turn the test green, but assistants would still be told "for each unit".

**3. Regenerate from the committed spec, then check the served text**

```sh
pnpm sdk-codegen
git diff --stat
git grep -n "The most worksheets to return"
```

Don't use `sdk-codegen:refresh`, which goes online and could pull in a newer spec. The search should find only "The most worksheets to return, across the units of the subject.", including in the generated tool. If "for each unit" remains in a generated file, regeneration missed it. If it remains in a handwritten file, correct it there.

**4. Build and test**

```sh
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```

Expect 388 passing tests in `sdk-codegen`, not 389, because each override generates one test. If the repo has a content audit or snapshot of the served tool descriptions, update and run that too. I can't see one in this copy.

**5. Update the PR description**

Under "What this does", add:

```md
- Removed our override for `limit` on the key stage and subject worksheets endpoint. Upstream now
  describes it correctly. Our text said the limit applied to each unit, but the calls below show
  that it caps the total across units.
- For SDK and tool users: units past the limit are left out. With `limit=20`, the default, KS2 maths
  returns 3 of its 14 units. Raise `limit` (maximum 100) to get more.
```

Once step 4 is green, replace the test line with:

```md
- [x] Tests: all green
```

**6. Commit and push**

```sh
git add -u
git diff --cached
git commit -m "fix(sdk-codegen): retire the worksheets limit description override"
git push
```

`git add -u` skips new files, so add any the generator created by name. Mark the PR ready, then merge once CI is green.

**One thing is lost:** the upstream text doesn't say that units past the limit are left out, which our override did. That doesn't block the merge, but it's worth asking upstream to add it.
