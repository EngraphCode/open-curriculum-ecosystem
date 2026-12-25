Don't follow the test's message and remove the override. It only knows that the upstream text changed, not that the new text is right, and the two still disagree:

- **Our override:** `limit` is the most worksheets **for each unit**.
- **Upstream 0.14.0:** `limit` is the most worksheets **across the units of the subject**.

Nothing in this folder shows which is true, and you can't call the live service until Monday 28 December. For today, I'd keep serving the text we already serve, record the new upstream text, and check on Monday. That gets the test green without changing what assistants read.

I haven't run any of this. The steps are:

**1. Get on the branch**, from the repo root:

```sh
git switch feat/spec-0-14-0
git status --short
```

**2. Edit the override** in `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16`. Replace the first entry with this, leaving the `year` entry alone:

```ts
  // Unconfirmed against 0.14.0: upstream now says the limit is across units, we say it is per unit.
  // Check with a live call from 28 December 2026, then remove this entry or this comment.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

**3. Regenerate and test:**

```sh
pnpm sdk-codegen
git status --short
pnpm --filter @lessons/sdk-codegen test
pnpm build
pnpm test
```

Use `sdk-codegen`, not `sdk-codegen:refresh`, which goes online. I expect 389 tests to pass in that package and the override file to be the only tracked change. If generated files also change, look at them before committing.

**4. Commit and push:**

```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep the worksheets limit override for spec 0.14.0"
git push origin feat/spec-0-14-0
```

**5. Update the pull request's text.** Replace the "Tests: one is red" line with:

```md
- [x] Tests pass
- [ ] After merge, from 28 December: check whether `limit` on worksheets is per unit or across units.
      Upstream's new text contradicts our override. We keep ours until a live call settles it.
```

Then take it out of draft (`gh pr ready feat/spec-0-14-0` if it is on GitHub) and merge once CI is green.

**6. On Monday, with a working key,** call `/key-stages/{keyStage}/subject/{subject}/worksheets?limit=1` for a subject where at least two units have worksheets:

- **One worksheet in total:** upstream is right. Delete the entry, run `pnpm sdk-codegen`, test, and commit the regenerated files too.
- **One worksheet for each unit:** ours is right. Delete only the two comment lines.

The remaining risk in merging today is that our text may be wrong for 0.14.0 until that check. That risk is already live, since upstream has served 0.14.0 since 22 December.
