I've added both fields to the unit template in `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates-part3.ts`. Nothing has been run yet.

- **`assessmentRoute`**: an optional object with `routeSlug` and `routeTitle`, both required strings. It has its own `assessmentRouteSchema` and `AssessmentRoute` type, like `tier`.
- **`resitGuidance`**: an optional string.

**Check the published schema first.** I worked from the counts, which only show what's in this download. `pathwaySlug` was also added from counts in October, then the November download was refused because the published schema allowed it to be missing. `schema.json` isn't in this copy, so run this from the repo root:

```sh
jq '.. | objects | select(.properties.assessmentRoute?) | {assessmentRoute: .properties.assessmentRoute, resitGuidance: .properties.resitGuidance, required}' apps/oak-search-cli/bulk-downloads/schema.json
```

Carry on if `routeSlug` and `routeTitle` are both in `assessmentRoute`'s own `required` list, and nothing allows `null` or extra types. If it differs, prints nothing, or shows a `$ref`, paste me the output before committing.

Then run these in order, stopping if one fails:

```sh
pnpm --filter @oaknational/sdk-codegen generate:bulk
pnpm build
pnpm vocab-gen --dry-run
pnpm test
git add -u packages/sdks/oak-sdk-codegen
git diff --cached
git commit -m "feat(codegen): add assessmentRoute and resitGuidance to bulk units"
```

`git add -u` stages every tracked change in that package, including the regenerated file if it's tracked. Check that the diff contains only this work before you commit.

**For Nadia:** a missing `assessmentRoute` doesn't tell her the unit is linear. The files here don't say what it means, so she should confirm that before choosing how the filter treats those units. For comparison, `tiersOf` in `apps/oak-search-cli/src/unit-tiers.ts` lists units with no tier under both tiers. If she can't import `AssessmentRoute` from `@oaknational/sdk-codegen/bulk`, it may need adding to that entry point, which I can't see. `Unit['assessmentRoute']` will work in the meantime.
