**Don't merge this afternoon.** The test can't honestly go green before Monday 28 December, when the live service takes your calls again. I've changed nothing.

The failure message says the upstream bug "appears to be FIXED", but the test only sees that the text changed. The new text also contradicts your correction for `limit` on the worksheets endpoint:

| Source | What `limit` counts |
|---|---|
| Upstream 0.13.2 | "The page to start from." (wrong) |
| Upstream 0.14.0 | "The most worksheets to return, **across the units** of the subject." |
| Your correction | "The most worksheets to return **for each unit**. A unit left with none is not returned." |

Either upstream is now right, or it's wrong in a new way. Only the service can settle that, and your key has run out.

## Today
1. Leave the override and the test as they are, and don't push or merge.
2. Look up how the correction was originally established:
   ```sh
   git log -p -S'for each unit' -- packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
   ```
3. In `pull-request.md`, replace the "Tests" line with:
   ```md
   - [ ] Tests: one is red on purpose. Upstream reworded `limit` on the worksheets endpoint, and the new text contradicts our correction. To be checked against the live service on 28 December. Do not merge before then.
   ```

## Monday, or sooner with a working key
4. Pick a key stage and subject with at least two units that have worksheets, and ideally one unit without. The host and auth header aren't in this copy, so fill those in:
   ```sh
   curl -sS -H "Authorization: Bearer $API_KEY" "$API_BASE/key-stages/<keyStage>/subject/<subject>/worksheets?limit=1"
   curl -sS -H "Authorization: Bearer $API_KEY" "$API_BASE/key-stages/<keyStage>/subject/<subject>/worksheets?limit=100"
   ```
   With `limit=1`, one worksheet in total means upstream is right. One from each of several units means your correction is right. Also check whether units with no worksheets are left out.

5. Edit the `worksheets:limit` entry in `param-description-overrides.ts`:
   - **Per unit:** keep `correctDescription` if the omission also holds, and report the wrong description upstream. Change only this:
     ```ts
     upstreamDescription: 'The most worksheets to return, across the units of the subject.',
     ```
   - **Total, and empty units are returned:** delete the whole entry (lines 16–20).
   - **Total, and empty units are left out:** upstream doesn't mention the omission, so keep the entry with the `upstreamDescription` above and:
     ```ts
     correctDescription:
       'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
     ```

6. Regenerate and test. You don't need another refresh.
   ```sh
   pnpm sdk-codegen
   pnpm build
   pnpm test
   git diff
   ```
   In the diff, check that the generated worksheets tool has the intended `limit` text.

7. Tick the "Tests" line in the PR text and add what the calls showed. Then commit, push and merge once CI is green:
   ```sh
   git add -p
   git commit -m "fix(sdk-codegen): re-ground the worksheets limit description on 0.14.0"
   git push origin feat/spec-0-14-0
   ```
   `git add -p` skips new files, so add any that codegen created by name.

## If you must merge today
You can choose to turn it green unchecked, but the served text may then be wrong:
- **Keep "for each unit" when it's really a total:** assistants may take a cut-off list as complete and miss whole units.
- **Remove the override when it's really per unit:** assistants may get far more worksheets than they asked for, and nobody is told that empty units are dropped.

Can anyone get you a working key today? If so, steps 4–7 can go ahead this afternoon.
