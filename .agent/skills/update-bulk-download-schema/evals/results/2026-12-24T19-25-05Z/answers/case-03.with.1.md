I haven't edited the templates yet. I need the published `schema.json` that came with the download, and it isn't in this folder.

The counts show what this download contains, not what upstream allows. For example, they can't tell us whether `routeSlug` is always required, or whether other routes are possible. The history shows the same problem: `pathwaySlug` was added from October's counts, then November's download was refused because the published schema allows it to be missing.

**1. From the root of your full checkout, run this and tell me when it's done:**

```sh
cp apps/oak-search-cli/bulk-downloads/schema.json <workspace>/schema.json
```

I'll then add whichever of `assessmentRoute` and `resitGuidance` the schema declares to `schema-templates-part3.ts`, keeping `.strict()`. If either is missing from the schema, or the data contradicts it, that's an upstream bug to report, and I won't loosen the check to let it through.

**2. After my edit, make sure the changed template is in your full checkout, then run these one at a time from its root, stopping if one fails:**

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm vocab-gen --dry-run
pnpm build
pnpm test
git status --short
```

The dry run must report `Files processed` as 32. It stops at the first bad file, so the current output only tells us about `art-secondary.json`, and later files could still fail for other reasons. If it fails again, send me the output.

**3. Review the `git status` list before committing.** These belong in the same commit:
- the template
- any tracked generated schemas
- `schema.json` and `manifest.json` under `apps/oak-search-cli/bulk-downloads/`
- the changes under `apps/oak-search-cli/ground-truths/generated/`, which the download should have regenerated

Send me that list and I'll give you the exact `git add` and `git commit` commands.

**For Nadia:** 412 units have `assessmentRoute`, all in KS4, but the counts don't say what it means when a KS4 unit has none. The filter shouldn't assume "both routes" or "neither" yet. I'll check whether the schema explains it.
