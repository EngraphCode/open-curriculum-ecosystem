The test message only half explains the failure. The upstream text did change, but that doesn't mean it's now right, so **I wouldn't remove the override yet**. The two texts disagree:

- **Our override:** the limit applies to *each unit*, and a unit left with none is not returned.
- **New upstream text:** the limit applies *across the units of the subject*.

If the service still limits per unit, removing the override turns the test green but gives assistants a false description. Nothing in this folder settles it, but the live service can, as it has served 0.14.0 since 22 December.

## 1. Check what the service does
From the repo root on `feat/spec-0-14-0`, I'd get the address, auth scheme and valid values:

```sh
SPEC=packages/sdk-codegen/schema-cache/api-schema.json
jq '.servers, .components.securitySchemes' "$SPEC"
jq '.paths["/key-stages/{keyStage}/subject/{subject}/worksheets"].get' "$SPEC"
```

Then I'd make two calls, for a subject where at least two units have two or more worksheets. The header assumes bearer auth, so I'd change it if the spec says otherwise.

```sh
# Set BASE, API_KEY, KS and SUBJECT first
URL="$BASE/key-stages/$KS/subject/$SUBJECT/worksheets"
for n in 100 1; do
  curl -fsS -H "Authorization: Bearer $API_KEY" "$URL?limit=$n" > "/tmp/limit-$n.json"
  jq -c '[.. | arrays | length]' "/tmp/limit-$n.json"
done
```

I'd read both responses, not just the counts.

## 2. Edit `param-description-overrides.ts` to match

**A. `limit=1` gives one worksheet in each of several units:** upstream is still wrong. Keep our description and change only line 19:

```ts
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
```

I'd also draft an upstream bug report with the two responses, for you to approve.

**B. It gives one worksheet in total, and the other units come back empty:** upstream is right and complete. Delete lines 16–20, the whole `worksheets:limit` entry.

**C. It gives one worksheet in total, and the other units are missing:** upstream is right but omits that. Replace lines 17–19:

```ts
    correctDescription:
      'The most worksheets to return, across the units of the subject. A unit left with none is not returned.',
    upstreamDescription: 'The most worksheets to return, across the units of the subject.',
```

The `year` override stays, as its test passes. The test file doesn't change.

## 3. Regenerate and test
I'd use plain `sdk-codegen`, because `:refresh` would fetch the spec again.

```sh
pnpm sdk-codegen
pnpm build
pnpm test
git status --short
git diff
```

I'd also check that the generated tool's `limit` description is the intended one.

## 4. Update the pull request and push
In `pull-request.md`, I'd tick the tests box once they pass and add the line that applies:

- **A:** "`worksheets` `limit`: upstream's new description is still wrong (checked live). Override kept and matched to the new text."
- **B or C:** "`worksheets` `limit` caps the total across units, not each unit as we documented. Callers relying on a per-unit limit may get fewer worksheets."

After reviewing the diff, I'd stage the override, the PR text and any regenerated files:

```sh
git add -p
git commit -m "fix(sdk-codegen): re-check the worksheets limit override against spec 0.14.0"
git push origin feat/spec-0-14-0
gh pr edit feat/spec-0-14-0 --body-file pull-request.md
gh pr ready feat/spec-0-14-0
```

Then it's yours to merge once CI is green.

## What I need from you
Run step 1 and paste both outputs, without the key, and I'll tell you which edit applies. If you can't reach the service this afternoon, hold the merge: until then, any of these edits is a guess.
