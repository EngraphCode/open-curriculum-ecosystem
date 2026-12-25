**Don't merge this afternoon: the test can't honestly go green until the live service has been checked, which your PR says isn't possible until Monday 28 December.** I've changed nothing.

The test message says the upstream bug "appears to be FIXED", but the test only detects that the wording changed. The two descriptions of `limit` on the worksheets endpoint now disagree:

- **Ours:** the most worksheets to return *for each unit*
- **Upstream 0.14.0:** the most worksheets to return *across the units of the subject*

If you remove the override and upstream is wrong, assistants get a false description. The spec diff can't show which is right.

## Today
1. Make no code edits, leave the test red, and don't push or merge.
2. In the PR description, replace the `Tests: one is red` line with:

   ```markdown
   - [ ] Tests: one is red on purpose. Upstream now says the worksheets `limit` applies across the units of a subject; our override says for each unit. Check against the live service before changing the override. Do not merge until then.
   ```

If someone can supply a working key sooner, go straight to the next step.

## Monday 28 December, or once you have a key
1. Choose a key stage and subject with at least two units that each have two or more worksheets. Fill in the variables; the base URL and auth scheme aren't in this folder, so adjust the header if yours differs.

   ```sh
   URL="$API_BASE/key-stages/$KEY_STAGE/subject/$SUBJECT/worksheets"
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=100"
   curl -sS --fail-with-body -H "Authorization: Bearer $API_KEY" "$URL?limit=1"
   ```

   Use the first response to confirm that the subject qualifies.

2. Edit `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts` according to the `limit=1` response:

   - **One worksheet from each unit:** upstream is still wrong. Keep `correctDescription`, change line 19 as below, and report the error upstream.

     ```ts
     upstreamDescription: 'The most worksheets to return, across the units of the subject.',
     ```

   - **One worksheet in total:** upstream is right. Delete the whole entry, lines 16-20.
   - **Anything else:** make the line 19 edit and rewrite `correctDescription` to match what you saw.

   If you keep the entry, also check its second sentence, "A unit left with none is not returned", against a unit you know has no worksheets.

3. From the repo root, run:

   ```sh
   pnpm sdk-codegen && pnpm build && pnpm --filter @lessons/sdk-codegen test && pnpm test
   ```

4. Read the generated worksheets tool and confirm its `limit` description matches what you saw. If your repo keeps a reviewed record of tool descriptions, update it in this PR.
5. When everything is green, review and commit:

   ```sh
   git status --short
   git diff
   git add -u
   git commit -m "fix(sdk-codegen): settle worksheets limit description against live 0.14.0"
   git push origin feat/spec-0-14-0
   ```

   Stage any new generated files by name. Then record the result in the PR, tick the tests box, mark it ready and merge.

## If it has to merge today
That's your call. The least risky route is the line 19 edit alone, keeping our `correctDescription`, then Monday's steps 3-5. Assistants would keep seeing the same `limit` description as on `main`.

The risk is that if 0.14.0 did change the behaviour, that description is wrong, and the green test will no longer warn you. State in the PR that it's unchecked, and still make the live check on Monday.

Do you want to wait for the check, or accept that risk and merge today?
