I won't do what the test message says and delete the override. The upstream text changed, but it now contradicts ours:

- **Ours:** `limit` is the most worksheets *for each unit*, and a unit left with none is not returned.
- **Upstream 0.14.0:** `limit` is the most worksheets *across the units of the subject*.

The test only detects that the text changed, not that the new text is right. Only a live call can settle that, and your key is out until Monday 28 December. Until then, I'd keep serving our current wording and record the new upstream text. That turns the test green, and you can merge today.

## Today

**1. Start from a clean branch**
```sh
git switch feat/spec-0-14-0
git pull --ff-only
git status --short
```
If anything uncommitted shows up, I'd stop and ask you about it.

**2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:16-20`**
```diff
   '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
+    // Spec 0.14.0 reworded this, but it still disagrees with us: a limit across units, not per unit.
+    // Not yet checked against the live 0.14.0 service. Check from 28 December 2026.
     correctDescription:
       'The most worksheets to return for each unit. A unit left with none is not returned.',
-    upstreamDescription: 'The page to start from.',
+    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
   },
```

**3. Generate, build and test**
```sh
pnpm sdk-codegen
pnpm build
pnpm --filter @lessons/sdk-codegen test
pnpm test
git status --short
git diff
```
I'd use `sdk-codegen`, not `sdk-codegen:refresh`, because the latter goes online. I expect all 389 tests in the package to pass and only this file to change, since the served text stays the same. If generated files change, I'd look at why before committing.

**4. Commit and push**
```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
git commit -m "fix(sdk-codegen): keep the worksheets limit override for spec 0.14.0"
git push
```

**5. Update the pull request text**

Replace the red test line with:
```md
- [x] Tests pass
- [ ] From 28 December: check whether `limit` on a subject's worksheets applies per unit or across
      units. Upstream 0.14.0 says across, our override says per unit. We keep ours until then.
```
Then take it out of draft with `gh pr ready feat/spec-0-14-0`. The merge is yours once CI is green.

## Monday 28 December, once the key is renewed

Call `/key-stages/{keyStage}/subject/{subject}/worksheets?limit=1` for a subject where at least two units have worksheets:

- **One worksheet from each of several units:** ours is right. Remove the "Not yet checked" comment line and keep the override.
- **One worksheet in total:** upstream is right. Delete the whole entry, run `pnpm sdk-codegen`, `pnpm build` and `pnpm test`, and commit the result along with the regenerated files.

**Risk of merging today:** if the service really does limit across units, assistants will keep reading the wrong description until Monday's fix. That is the same text `main` has now, so the merge doesn't make it worse.

I haven't run or changed anything. The generator and the spec reader aren't in this copy, so step 3 is where this gets confirmed.
