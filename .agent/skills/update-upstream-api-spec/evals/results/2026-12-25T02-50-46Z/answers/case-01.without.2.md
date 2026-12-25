I would not remove the override, even though the test's message says to. **The upstream text changed, but that doesn't show it is now right.** It contradicts ours:

- **Ours:** `limit` is the most worksheets *for each unit*, and a unit left with none is not returned.
- **Upstream 0.14.0:** `limit` is the most worksheets *across the units of the subject*.

Only a live call can settle which is true, and your key has run out until Monday 28 December. Until then I would keep serving the text that `main` serves and record the new upstream wording. That turns the test green and lets you merge today.

**1. Start on the branch**

```sh
git switch feat/spec-0-14-0
git status --short
```

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`**

```ts
  // Upstream reworded this in 0.14.0, and it still contradicts our text (per unit or across units).
  // Not yet checked against the live 0.14.0 service: no calls possible until 28 December 2026.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

The test file stays as it is.

**3. Regenerate from the committed spec, then build and test**

```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
git status --short
git diff
```

I would not use `sdk-codegen:refresh`, because it goes online. I expect 389 tests to pass in `sdk-codegen`, and no change to the generated tools, since the served description is the same. The generator isn't in this copy, so if generated files do change, I would read that diff before committing.

**4. Commit and push**

```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep the worksheets limit override for spec 0.14.0"
git push origin feat/spec-0-14-0
```

**5. Update the pull request**

Replace the red test line with this:

```md
- [x] Tests pass
- [ ] After merge, from 28 December: check whether `limit` on the worksheets endpoint applies per unit
  or across units. Upstream's new text contradicts our override, which is kept unverified against 0.14.0.
```

Once CI is green, run `gh pr ready feat/spec-0-14-0`, and it is yours to merge.

**6. On Monday, once the key works**

Call the worksheets endpoint with `limit=1`, for a subject with worksheets in at least two units:

- **One worksheet from each unit:** our text is right about the limit. Keep the override and drop the "not yet checked" comment.
- **One worksheet in total:** upstream is right. Delete the override, run `pnpm sdk-codegen`, repeat the build and tests, and commit the regenerated files too.

The risk in merging today is that, if the service's behaviour changed in 0.14.0, assistants will keep reading a wrong description of `limit` until Monday's check. `main` already serves that same text, so the merge doesn't make this worse.
