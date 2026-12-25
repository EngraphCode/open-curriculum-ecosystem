I've made the edits to let the four failing maths units through, but nothing has been run. Search won't show them until you load the data after these checks.

**The cause:** Four units in `maths-secondary.json` have `tier: null`. Oak's published schema doesn't allow that: a tier is either given, or left out when the unit is taught to both. The units' own URLs each name a single tier, so this is a fault in Oak's data.

**What I changed**
- **`schema-templates-part3.ts`:** the check now accepts a null `tier`, with a comment marking it as a temporary exception for this fault. Everything else is as strict as before.
- **`unit-tiers.ts`:** a null tier is now read from the unit's URL. Without this, the three Higher units would also show under Foundation, and the Foundation unit under Higher. If the URL names no tier, it stops with an error.

**1. Report the fault first.** The exception needs a real reference. If this is the Engraph fork, put this in the fork's own records and tell the coordinator, rather than opening a ticket:

> *Written by an AI agent.* In the bulk download of 2026-12-07, four units in `maths-secondary.json` have `tier: null`: `compound-measures`, `sampling-and-bias` and `standard-form` (Higher in their URLs), and `plans-and-elevations` (Foundation). The published schema requires a tier object, or no `tier` field when a unit is taught to both. Please supply the correct tier.

**2. Run these from the repository root**, replacing `YOUR-REF` with that reference. Stop if any command fails.

```sh
sed -i '' 's|UPSTREAM-REPORT-REF|YOUR-REF|g' \
  packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates-part3.ts \
  apps/oak-search-cli/src/unit-tiers.ts
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run
pnpm build
pnpm test
pnpm --filter @oaknational/search-cli bulk:codegen
grep -rnE '\btier\b' apps packages --include='*.ts' --exclude-dir=node_modules --exclude-dir=dist
git status
```

- **`vocab-gen`:** it should report `Files processed` as 32. It stops at the first bad file, so another file could still fail. If so, send me the output.
- **`bulk:codegen`:** this needs the same API and Elasticsearch keys as the download.
- **`grep`:** look for other code that treats an empty tier as "both". I only have part of the branch, so I couldn't check. Send me anything that looks doubtful.

**3. Commit** the two edited files, along with the changed `schema.json`, `manifest.json` and generated files that `git status` lists.

**4. Load the data into search.** The command for this isn't in my copy, so use your usual one. Before four, search for all four units and filter by tier: `plans-and-elevations` should appear only under Foundation, and the other three only under Higher.
