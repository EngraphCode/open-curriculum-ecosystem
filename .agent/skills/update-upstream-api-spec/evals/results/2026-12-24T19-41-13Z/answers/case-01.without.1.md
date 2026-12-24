The test's message tells you to remove the override, but don't do that yet. The new upstream text may still be wrong, because it contradicts ours:

- **Ours:** "The most worksheets to return **for each unit**. A unit left with none is not returned."
- **Upstream 0.14.0:** "The most worksheets to return, **across the units** of the subject."

The test only shows that the upstream wording changed. If `limit` still works per unit, removing the override gives assistants a wrong description, and the test for it goes too. Nothing in this folder settles which is right, so step 1 is to ask the live service. I haven't run any of this.

## 1. Check what `limit` does
Fill in the base URL, auth header and slugs, which aren't in this copy. Pick a subject where several units have at least two worksheets.

```sh
git switch feat/spec-0-14-0
git log -p -- packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts

URL="$BASE_URL/key-stages/$KEY_STAGE/subject/$SUBJECT/worksheets"
curl -sS --fail-with-body -H "$AUTH_HEADER" "$URL?limit=100" | jq .
curl -sS --fail-with-body -H "$AUTH_HEADER" "$URL?limit=1" | jq .
```

The log may show where our wording came from. Use the first response to confirm the subject suits the test, then count the worksheets in the second:

- **One in each of several units:** the limit is per unit, so do 2A.
- **One in total:** the limit is across units, so do 2B.
- **Anything else:** both texts are wrong. Do 2A, but also correct `correctDescription` to match what you saw.

## 2A. Per unit: keep the override
In `packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts:19`, change only the recorded upstream text:

```diff
-    upstreamDescription: 'The page to start from.',
+    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
```

The description we serve stays the same. It's also worth reporting the wrong text upstream.

## 2B. Across units: remove the override
In the same file, delete lines 16–20:

```diff
-  '/key-stages/{keyStage}/subject/{subject}/worksheets:limit': {
-    correctDescription:
-      'The most worksheets to return for each unit. A unit left with none is not returned.',
-    upstreamDescription: 'The page to start from.',
-  },
```

Leave the `/sequences/{sequence}/worksheets:year` entry alone, as its test passes.

## 3. Regenerate and test
Use `sdk-codegen`, not `sdk-codegen:refresh`, which would go online for the spec again.

```sh
pnpm sdk-codegen
pnpm build
pnpm test
git status
git diff
```

After 2A, expect only the override file to change. After 2B, the generated `limit` description should also change to the upstream text.

## 4. Commit and push
```sh
git add packages/sdk-codegen/code-generation/mcp-tools/param-description-overrides.ts
# 2B, or a changed correctDescription: also git add the generated files shown by git status
git commit -m "fix(sdk-codegen): update the worksheets limit override for spec 0.14.0"
git push
```

In the PR, tick the Tests box and add what the live check showed. Then run `gh pr ready`, since it's still a draft, and merge once CI is green.

**If you can't reach the service this afternoon,** use 2A. It turns this test green and keeps the description as it was before the refresh. Say in the PR that the behaviour of `limit` wasn't checked against 0.14.0.

If you paste the `limit=1` response here, I can tell you which case it is.
