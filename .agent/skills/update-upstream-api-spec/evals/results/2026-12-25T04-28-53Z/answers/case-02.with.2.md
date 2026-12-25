The new upstream text is right, so I'll delete our override as the test message says. I haven't changed or run anything.

I checked this against the live calls in the pull request, because the message only proves that the wording changed. Maths in key stage 2 has 14 units, each with at least 6 worksheets. If `limit` applied per unit, `limit=5` would return 14 units and 70 worksheets. It returned 1 unit and 5 worksheets, and the other two calls also stop at exactly 20 and 60 in total. Our override, "for each unit", is therefore wrong for 0.14.0.

**1. Start from a clean, current branch**, at the repo root:

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```

If there are uncommitted changes, I'll stop and ask you about them.

**2. Delete the override.** In `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16`, remove these five lines:

```ts
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The page to start from.',
  },
```

The `/sequences/{sequence}/worksheets:year` entry stays, as its test still passes. The test file doesn't change.

**3. Regenerate, build and test:**

```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```

I'm not using `sdk-codegen:refresh`, because it goes online and could pull in a newer spec. The package should show 388 tests passing, one fewer than before, because each override generates its own test.

**4. Check the text that assistants will read:**

```sh
git grep -n "The most worksheets to return"
git grep -n "worksheets to return for each unit"
git grep -nE "worksheets.*limit|limit.*worksheets"
git diff --stat
```

- **First search:** it should find the new text in the generated tool as well as the spec. If the generated files aren't tracked by git, I'll open the tool file directly.
- **Second search:** it should find nothing. Any snapshot or content-audit record that still has the old text gets updated in this pull request.
- **Third search:** it looks for code of ours that expects `limit` to apply per unit. If I find any, I'll bring it to you before merging.

**5. Update the pull request text.** In `pull-request.md`, tick the tests line once they are green:

```md
- [x] Tests: all green
```

Then add this under "What this does":

```md
- Removed our override for `limit` on `/key-stages/{keyStage}/subject/{subject}/worksheets`. The
  upstream description is now correct: the calls below show that `limit` caps the total across the
  subject. Our tool described it as a cap for each unit, so anyone relying on that should raise
  `limit` (maximum 100).
```

**6. Commit, push and mark it ready:**

```sh
git add -u
git diff --cached
git commit -m "fix(sdk-codegen): remove the fixed worksheets limit override"
git push
gh pr edit feat/spec-0-14-0 --body-file <path to pull-request.md>
gh pr ready feat/spec-0-14-0
gh pr checks feat/spec-0-14-0 --watch
```

I'll read the staged diff before committing. Once the checks are green, you can merge.
