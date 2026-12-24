I won't delete the override, although the test message says to. I'll correct it instead, because deleting it would lose a true fact that upstream leaves out. I've changed and run nothing so far.

- **Upstream's new text is right.** With `limit=5`, the live call returned 5 worksheets in total, not 5 for each of the 14 units.
- **The first sentence of our override is wrong.** It says "for each unit", and that is what assistants read today.
- **Our second sentence is true, and upstream doesn't say it.** `limit=5` returned 1 of 14 units, and `limit=60` returned 7. Without that sentence, an assistant could take the units returned for the full list.

## Steps

**1. Check the starting point**, from the repo root:

```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
git grep -n "worksheets to return for each unit"
```

The search shows every place that carries the wrong sentence, including the generated tool.

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`.** Replace the first entry with:

```ts
  // Upstream's text is right since 0.14.0, but does not say that units can be missing.
  // Remove this entry once it does.
  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
  },
```

Two comments in that file also need to cover incomplete text:

- Line 2: `Descriptions of parameters that are wrong or incomplete in the upstream spec, and what we serve in their place.`
- Line 11: `/** The wrong or incomplete upstream text that this entry replaces. */`

The `year` entry and the test file stay as they are. The test will go red again if upstream rewords this description.

**3. Regenerate, build and test:**

```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
```

I'll use `sdk-codegen`, not `sdk-codegen:refresh`, which would fetch the spec again and could bring in unrelated changes.

**4. Check what assistants will read:**

```sh
git grep -n "worksheets to return"
git diff
```

The generated tool must have the new two-sentence text, and "for each unit" must be gone. Any handwritten copy gets the same correction. I won't edit generated files by hand.

**5. Commit and push**, once everything is green and the diff holds only these changes:

```sh
git add -u
git commit -m "fix(sdk-codegen): correct the worksheets limit description for spec 0.14.0"
git push
```

**6. Update the pull request.** In `pull-request.md`, I'll change the tests line to `- [x] Tests: all green` and add this under "What this does":

```md
- Corrected: the worksheets `limit` counts worksheets across all units, not for each unit as our
  tool said. We keep an override because upstream does not say that units left with none are missing
  from the response.
```

Then I'll publish it:

```sh
gh pr edit feat/spec-0-14-0 --body-file pull-request.md
```

The pull request is still a draft, so you'll need to mark it ready before you merge.

**After the merge:** ask upstream to add "A unit left with none is not returned." to their description. Once they do, this test goes red and the override can be deleted. This doesn't hold up the merge.

To start, I need write access and the full checkout, because this copy lacks the spec and the generator.
