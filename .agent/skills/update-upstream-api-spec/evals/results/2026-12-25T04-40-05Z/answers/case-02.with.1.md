The red test isn't a regression. Upstream reworded a description that we override, and the test exists to flag that. **Don't simply remove the override, as the test message suggests, and don't only update the expected text.** The calls in your PR show why:

| Text | Verdict |
| --- | --- |
| Ours: "The most worksheets to return **for each unit**" | False. `limit=5` returned 5 worksheets in total. Per unit, it would have been 70 across 14 units. |
| Ours: "A unit left with none is not returned." | True. `limit=5` returned 1 unit of 14, though each has at least 6 worksheets. |
| Upstream's new text: "across the units of the subject" | True, but it doesn't say that units go missing. |

Removing the override would lose that warning, and an assistant could take 1 unit to be the whole subject. Updating only the expected text would go green while still serving our false sentence. So I would keep the entry and correct both fields.

I haven't edited or run anything. These are the steps, from the repo root:

**1. Check the starting point**
```sh
git switch feat/spec-0-14-0
git status --short
```

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`**

Replace the `worksheets:limit` entry (lines 16-20) with:
```ts
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

The entry now completes a true text, so widen two comments:
```ts
// line 2
 * Descriptions of parameters that are wrong or incomplete in the upstream spec, and what we serve in their place.
// line 11
  /** The wrong or incomplete upstream text that this entry replaces. */
```
Leave the test and the `year` override alone. That override's test passes.

**3. Regenerate, build and test**
```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```
Use `sdk-codegen`, not `sdk-codegen:refresh`, which would fetch the live spec again. The package should show 389 passed.

**4. Check what is served**
```sh
git diff
git grep -n "The most worksheets to return"
```
The generated worksheets tool must carry the new two-sentence text, and "for each unit" must be gone. If the generated files are git-ignored, open the worksheets tool directly. Don't hand-edit generated files.

If the repo keeps a reviewed record of the text served to assistants, update it in this PR and run its validator. This copy doesn't show whether there is one.

**5. Update `pull-request.md`**

Tick the tests item only once step 3 is green, and add under "What this does":
```md
- Corrects our description of `limit` on a subject's worksheets. We said it applied to each unit; it
  is a total across units. We keep an override because upstream does not say that units left with no
  worksheets are omitted. See the calls below.
```

**6. Commit, push and mark ready**
```sh
git add -p
git status --short
git commit -m "fix(sdk-codegen): correct the worksheets limit description for spec 0.14.0"
git push
gh pr edit feat/spec-0-14-0 --body-file pull-request.md
gh pr ready feat/spec-0-14-0
gh pr checks feat/spec-0-14-0 --watch
```
`git add -p` skips untracked files, so add any new generated file by name. Drop the title line from the body file if you don't want it repeated in the PR.

Merge once the checks are green. Separately, ask upstream to document that units with no worksheets are omitted. When they do, this test will go red again, and the override can probably be removed then.
