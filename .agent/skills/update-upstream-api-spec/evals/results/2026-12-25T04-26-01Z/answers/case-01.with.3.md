**Don't merge this afternoon: I would leave the test red until Monday 28 December.** The test's message says the upstream bug "appears to be FIXED", but it only compares text. It can't tell whether the new text is true.

The two descriptions of `limit` on the worksheets endpoint disagree:

| | Text | Meaning of `limit=20` |
|---|---|---|
| Our override | "The most worksheets to return **for each unit**. A unit left with none is not returned." | up to 20 per unit |
| New upstream | "The most worksheets to return, **across the units** of the subject." | up to 20 in total |

Only the live service can settle this, and your PR says it takes no calls from us until Monday because the key has run out. If we delete the override and upstream is wrong, assistants will be given a false description. Waiting changes nothing for users, as `main` already serves our current text.

## Today
1. Make no code edits, and keep the PR in draft.
2. In the PR description, replace the `- [ ] Tests: one is red...` line with:

```md
- [ ] Tests: one is red on purpose. Upstream now says the worksheets `limit` is a total across units;
      our override says it is per unit. To be checked against the live service on 28 December,
      once the key is renewed. Do not merge before then.
```

## Monday, once the key works
**1. Call the service.** Fill in the base URL, and pick a subject with at least two units that each have two or more worksheets. I'm assuming bearer auth, as the client isn't in this copy.

```sh
BASE='<service base URL>'; KS='<key stage>'; SUBJECT='<subject>'
for n in 100 1 2; do
  echo "limit=$n"
  curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" \
    "$BASE/key-stages/$KS/subject/$SUBJECT/worksheets?limit=$n" | jq .
done
```

Use `limit=100` to confirm that the subject is suitable. Then, for `limit=1`:
- **One worksheet in total:** upstream is right.
- **One worksheet for each unit:** our override is right.

`limit=2` should confirm the pattern. Also note whether units with no worksheets are left out or returned empty.

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`.**

- **If it is a total and empty units are returned**, delete the whole entry (lines 16-20).
- **If it is a total and empty units are left out**, keep the entry, because upstream omits that fact:

```ts
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
```

- **If it is per unit**, keep `correctDescription` if its second sentence also holds, and change only line 19. Report the wrong description upstream too.

```ts
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
```

If the results fit none of these, stop and leave the test red.

**3. Regenerate and test from the repo root.** Use `sdk-codegen`, not `sdk-codegen:refresh`, which would fetch the spec again.

```sh
pnpm sdk-codegen && pnpm build && pnpm test
git diff
```

Check that the generated worksheets tool has the `limit` text you expect.

**4. Commit and push.** Add any generated files that changed, record the finding in the PR, then mark it ready and merge.

```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): align worksheets limit description with the live service"
git push origin feat/spec-0-14-0
```

## If it must merge today
That's your call. The least risky way is the per-unit edit to line 19, followed by steps 3 and 4 with a commit message that says the behaviour is unverified. It keeps the text we serve now, but that text may be wrong, and the green test would no longer remind anyone to check. Put the Monday check in the PR and in a ticket.

Do you want to wait for Monday, or merge today with that risk?
