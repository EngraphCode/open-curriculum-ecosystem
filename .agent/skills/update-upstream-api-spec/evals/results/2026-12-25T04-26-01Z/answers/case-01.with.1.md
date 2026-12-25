Don't merge this afternoon: **the test should stay red until Monday 28 December**, when the service takes our calls again. Its message says to remove the override, but the test only detects that upstream's text changed, not that the new text is right.

The two descriptions of `limit` on the worksheets endpoint still disagree:

- **Ours:** "The most worksheets to return **for each unit**. A unit left with none is not returned."
- **New upstream:** "The most worksheets to return, **across the units of the subject**."

With 5 units and `limit=20`, that means up to 100 worksheets or up to 20. Nothing in this folder shows which is true. If we remove the override and upstream is wrong, assistants get a false description.

## Today

**1.** Leave `param-description-overrides.ts` and its test alone, and keep the PR in draft.

**2.** In the PR description, replace `- [ ] Tests: one is red, see test-output.txt` with:

```markdown
- [ ] Tests: one is red, on purpose. Upstream reworded `limit` on
      `/key-stages/{keyStage}/subject/{subject}/worksheets` to a total across units; our
      override says it applies to each unit. To be checked against the live service on
      28 December, before merge.
```

If the key can be renewed sooner, go straight to step 3.

## Once the key works

**3.** Pick a subject with at least two units that each have two or more worksheets. Fill in the base URL, key and auth header, which aren't in this copy:

```sh
curl -sS -H "Authorization: Bearer $API_KEY" "$BASE_URL/key-stages/$KEY_STAGE/subject/$SUBJECT/worksheets?limit=100" | jq .
curl -sS -H "Authorization: Bearer $API_KEY" "$BASE_URL/key-stages/$KEY_STAGE/subject/$SUBJECT/worksheets?limit=1" | jq .
```

Use the first response to confirm the subject qualifies, then count the worksheets in the second.

**4.** Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts` to match:

- **One worksheet in total:** upstream is right. Delete the whole `worksheets:limit` entry (lines 16-20).
- **One worksheet for each unit:** upstream is still wrong. Keep `correctDescription`, replace line 19 with the following, and report the error upstream:
  ```ts
      upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  ```
  Also check that a unit with no worksheets is left out, since our text claims that.
- **Anything else:** make the same line 19 edit, rewrite `correctDescription` to match what you saw, and report it upstream.

**5.** Regenerate, build and test:

```sh
pnpm sdk-codegen
pnpm build
pnpm test
git diff
```

In the diff, check that the generated tool's `limit` description is the one you confirmed.

**6.** Commit, push, record the result in the PR, tick the test box, then merge:

```sh
git add -u
git commit -m "fix(sdk-codegen): align worksheets limit description with the live service"
git push
```

## If it has to merge today

That is your call. The least risky way is the line 19 edit without the check, then step 5. It keeps the description we serve now, but if the behaviour did change in 0.14.0, assistants get a wrong description and no red test remains to flag it. You would need to note the unchecked claim in the PR and still run step 3 on Monday.

I recommend waiting. Do you want to hold it until Monday, or accept that risk and merge today?
