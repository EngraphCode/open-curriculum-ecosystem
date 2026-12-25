**Don't follow the test's message and delete the override.** The upstream text did change, but that doesn't show the bug is fixed, because the new text contradicts ours:

| | What `limit` caps |
|---|---|
| Ours, served now | Worksheets **for each unit** |
| Upstream 0.13.2 | "The page to start from.": plainly wrong |
| Upstream 0.14.0 | Worksheets **across the units of the subject** |

Only a live call can show which is right, and your key is out until Monday 28 December. You can still merge today by keeping the text we already serve, matching the entry to the new upstream wording, and marking the question as open. I haven't run or changed anything.

## Today

**1. Start on the branch and look for the reason behind our text.**

```sh
git switch feat/spec-0-14-0
git status --short
git log -S'The most worksheets to return for each unit' --format='%h %ad %an %s%n%b' -- packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
```

This may show how the "for each unit" claim was checked. Evidence from before 0.14.0 supports keeping our text for now, but doesn't settle how 0.14.0 behaves.

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`.** Replace the first entry with:

```ts
  // UNSETTLED since spec 0.14.0: upstream now says the limit is across the subject's units; we say
  // it is for each unit. Not checked against the live 0.14.0 service, as our key has run out.
  // Check from 28 December 2026, then keep or remove this entry.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

Leave the test and the `year` entry alone.

**3. Regenerate from the committed spec, then build and test.** Don't use `sdk-codegen:refresh`, which goes online.

```sh
pnpm sdk-codegen
pnpm build
pnpm test
git status --short
git diff
```

I expect only the overrides file to change, since the served text stays the same. If generated files change too, read them before committing.

**4. Update the pull request text.** In `pull-request.md`, replace the red-test line with:

```md
- [x] Tests are green
- [ ] After merge, from Monday 28 December: check whether `limit` on the worksheets endpoint is for
  each unit or across the subject. Upstream 0.14.0 says across the subject; we still serve "for each
  unit". This is not checked against the live 0.14.0 service. The green test only shows that the
  upstream wording is the one we recorded.
```

**5. Commit and push.**

```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep the worksheets limit override until 0.14.0 is checked live"
git push
gh pr edit feat/spec-0-14-0 --body-file pull-request.md
gh pr ready feat/spec-0-14-0
gh pr checks feat/spec-0-14-0 --watch
```

If the checks pass, you can merge. Give the Monday check an owner, because the test won't go red again to remind you.

## Monday 28 December, once the key works

Choose a subject with at least two units that each have two or more worksheets. Call its worksheets endpoint with `limit=100`, then `limit=1`, and count worksheets per unit:

- **Up to one from each unit, several in total:** ours is right. Keep the entry, replace the "UNSETTLED" comment with the evidence, and report the wrong description upstream.
- **One in total:** upstream is right. Delete the entry, then run `pnpm sdk-codegen && pnpm build && pnpm test`, and commit the regenerated files.
- **Anything else:** write `correctDescription` from what you saw, and report it upstream.

In the first case, also check that units with no worksheets are missing from the response, since our text claims that too.
