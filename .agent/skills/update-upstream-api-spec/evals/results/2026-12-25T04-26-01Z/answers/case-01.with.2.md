I would not turn this test green today, so **this shouldn't merge this afternoon** unless you accept the risk below. The test's message says the upstream bug "appears to be FIXED", but the test only detects that the wording changed. The new wording contradicts our correction:

| | What `limit` means on `/key-stages/{keyStage}/subject/{subject}/worksheets` |
|---|---|
| Our override | Most worksheets **for each unit**; a unit left with none is not returned |
| New upstream text | Most worksheets **across the units of the subject** |

If the service still limits per unit, removing the override gives assistants a wrong description. Only a live call can settle it, and `pull-request.md` says our key has run out until Monday 28 December.

## Today
1. Leave `param-description-overrides.ts` and its test unchanged.
2. In `pull-request.md`, replace the `- [ ] Tests: ...` line with this, then update the PR's text and keep it a draft:
   ```
   - [ ] Tests: one is red on purpose. Upstream now says the worksheets `limit` applies across
     the units; our override says for each unit. Not checked against the live service: our key
     has run out until Monday 28 December. Do not remove the override before that check.
   ```

## Monday, or sooner with a working key
3. Pick a key stage and subject with at least two units that each have two or more worksheets. The base URL and authentication aren't in this folder, so set those first; I've assumed a bearer token:
   ```sh
   URL="$API_BASE/key-stages/$KEY_STAGE/subject/$SUBJECT/worksheets"
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=100"
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=1"
   ```
   The first call confirms the choice of subject; the second decides.

4. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts`:
   - **One worksheet in total: upstream is right.** Delete the whole `worksheets:limit` entry (lines 16-20).
   - **One worksheet from each unit: upstream is still wrong.** Keep `correctDescription`, change line 19 as below, and report the error upstream.
     ```ts
     upstreamDescription: 'The most worksheets to return, across the units of the subject.',
     ```
   - **Anything else:** leave the test red and rewrite the correction from what the service does.

5. After either of the first two edits, run:
   ```sh
   pnpm sdk-codegen && pnpm build && pnpm test
   ```
6. Check the `limit` description in the generated worksheets tool, record the result in the PR, commit, and merge once green.

## Your decision
Do you want to wait for the check? I recommend it. If you must merge today, the option I'd choose is the line 19 edit, then step 5, with the PR saying it is unverified. That keeps the description we serve now, but it will be wrong if the service really limits across units, and the green test will no longer flag it. You'd still need to do the check on Monday.
