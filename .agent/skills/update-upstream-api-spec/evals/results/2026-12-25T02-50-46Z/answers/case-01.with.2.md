**Don't delete the override, even though the test message says to.** The test only shows that upstream's text changed, not that it's now right:

| Source | What `limit` counts |
|---|---|
| Our override | worksheets "for each unit" |
| New upstream text | worksheets "across the units of the subject" |

With a limit of 20, those give very different results. Only a live call can settle it, and your key is out until Monday 28 December.

You can still merge this afternoon by keeping the text we serve today and marking it as unconfirmed. The risk is that if 0.14.0 did change the behaviour, our text is already wrong on `main` and stays wrong until Monday. I haven't run or changed anything.

## Today

**1. Check where our wording came from**, from the repo root:

```sh
git switch feat/spec-0-14-0
git status --short
git log -S'for each unit' --format='%h %ad %s%n%b' -- packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
```

Also look for `limit` in the upstream 0.14.0 changelog, if there is one. If it says the limit now applies across units, stop: deleting the entry is then correct.

**2. Edit `param-description-overrides.ts`, lines 16-20.** `correctDescription` stays the same:

```ts
  // UNCONFIRMED against 0.14.0. Upstream replaced "The page to start from." with the text below,
  // which says the limit is across units; ours says it is for each unit. Check with a live call
  // when the API key works again (28 December 2026), then keep or remove this entry.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return for each unit. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

I'd leave the test file alone.

**3. Regenerate and test:**

```sh
pnpm sdk-codegen
pnpm build
pnpm test
git status --short
```

Use plain `sdk-codegen`, not `:refresh`, which goes online. The served text doesn't change, so I expect no new changes in generated files. If there are any, look at them before committing.

**4. Edit `pull-request.md`.** Once the tests pass, replace the red test line with:

```md
- [x] Tests pass
- [ ] After merge, from 28 December: confirm what `limit` counts on the worksheets endpoint.
  Upstream now says "across the units of the subject"; we still serve "for each unit".
  This is not confirmed against 0.14.0. The override was kept, with its upstream text updated.
```

**5. Commit, push and update the PR:**

```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep worksheets limit override pending live check of 0.14.0"
git push
sed -n '/^## What this does/,$p' pull-request.md | gh pr edit feat/spec-0-14-0 --body-file -
gh pr checks feat/spec-0-14-0 --watch
gh pr ready feat/spec-0-14-0
```

If `pull-request.md` is tracked, add it to the commit too. The merge is then yours to make.

## Monday 28 December, once the key works

Call the worksheets endpoint with `limit=1`, for a subject where at least two units have worksheets:

- **One worksheet from each unit:** our text is right about the limit. Remove the `UNCONFIRMED` comment and report the wrong description upstream.
- **One worksheet in total:** upstream is right. Delete the whole entry, run the step 3 commands, and ship it as a small follow-up PR.
- **Anything else:** neither text is right, so rewrite `correctDescription` to match what you see.

Also check that a unit with no worksheets is left out of the response. Upstream's new text doesn't mention that, so if you delete the entry, that detail goes too.
