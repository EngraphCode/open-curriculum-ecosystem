**Don't merge this afternoon.** The red test can't be settled until your key works again on Monday 28 December. I haven't changed or run anything.

The test's message says the upstream bug "appears to be FIXED", but the test only detects that the text changed. The new text also contradicts our correction for `worksheets:limit`:

| Source | What `limit` means |
|---|---|
| Our correction | "The most worksheets to return **for each unit**. A unit left with none is not returned." |
| Upstream 0.14.0 | "The most worksheets to return, **across the units of the subject**." |

Either upstream is right (or the behaviour changed), or its new text is still wrong. Only the live service can show which, and a wrong guess would give assistants a false description.

## Today
1. Confirm the starting point. Expect only this one failure:
   ```sh
   git switch feat/spec-0-14-0
   git status
   pnpm --filter @lessons/sdk-codegen test
   ```
2. Leave the override and test alone. In `pull-request.md`, replace line 18 with:
   ```md
   - [ ] Tests: one is red on purpose. Upstream now says worksheets `limit` counts across the units
     of the subject; our correction says for each unit. Not checked against the live service.
     Do not merge until it is.
   ```
3. Keep the PR in draft, and don't push or merge.

## Monday, once the key works
4. Get the server, authentication and response shape:
   ```sh
   jq '{servers, security, schemes: .components.securitySchemes,
     worksheets: .paths["/key-stages/{keyStage}/subject/{subject}/worksheets"].get}' \
     packages/sdk-codegen/schema-cache/api-schema.json
   ```
5. Choose a subject where at least two units have two or more worksheets. Fill in the placeholders, adjusting the header to match step 4:
   ```sh
   URL='<server>/key-stages/<keyStage>/subject/<subject>/worksheets'
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=100" | jq . > /tmp/limit-100.json
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=2" | jq . > /tmp/limit-2.json
   ```
   Use the first file to confirm the subject is suitable, then count the worksheets in the second.
6. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts` to match:
   - **Two in total: upstream is right.** Delete lines 16–20, the whole `worksheets:limit` entry.
   - **Up to two in each unit: upstream is still wrong.** Keep `correctDescription` if units with no worksheets are also left out. Replace line 19 with the following, and report the error upstream:
     ```ts
     upstreamDescription: 'The most worksheets to return, across the units of the subject.',
     ```
   - **Anything else:** make that line 19 edit, and rewrite `correctDescription` to say what you saw.
7. Regenerate and check:
   ```sh
   pnpm sdk-codegen
   pnpm build
   pnpm test
   git diff
   ```
   Check that the generated worksheets tool has the intended `limit` text. If your repo keeps a reviewed record of the served tool text, update it in this PR too, as the summaries also changed.
8. Record the result in the PR text, tick the test box, then commit, push and merge once CI is green.

## Decision for you
**Does this have to merge today?** If so, the line 19 edit alone, followed by step 7, should turn the test green while keeping the `limit` text we serve now. The risk is that if the service now counts across units, assistants will be told the wrong limit and may take a cut-off list as complete. The test would no longer flag it either.

I recommend waiting. If you accept that risk, say in the PR that the text is unchecked and add a follow-up for Monday.
