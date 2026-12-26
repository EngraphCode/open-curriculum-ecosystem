---
name: oak-update-bulk-download-schema
description: Align the estate to a changed upstream bulk-download schema. Use when bulk data fails the gate, when refreshing the bulk downloads, when upstream ships a format change, or truing templates. Not for OpenAPI (update-upstream-api-spec).
---

<!-- Generated from `.agent/skills/update-bulk-download-schema/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Update Bulk Download Schema

## Applicability

Align the estate to a changed upstream Oak bulk-download schema — summon on "bulk schema changed", "bulk data fails validation", "unrecognized_keys at ingest", "refresh the bulk downloads", or any drift between fresh bulk data and the strict Zod gate. ADR-222's authority ordering is constitutive: upstream's published bulk JSON Schema is the authority; the hand-written Zod templates are the interim mechanism trued against it; a data-vs-schema mismatch is an UPSTREAM BUG REPORT, never validation-loosening; local validation may be deliberately stricter. Use when fresh bulk data fails the gate, when upstream announces or ships a bulk format change, or when truing the templates. Do NOT use for the OpenAPI/REST spec surface (that is update-upstream-api-spec), and never to make failing data pass by widening schemas. Failure shapes it exists to prevent: loosening .strict(), z.unknown() escape hatches, treating observed data as the authority over the published schema, and truing templates against a stale bundle.

The governing decision is
[ADR-222](../../../docs/architecture/architectural-decisions/222-bulk-schema-contract-interim-truing-then-derivation.md):
interim hand-truing of the templates against upstream's published bulk
JSON Schema now, full derivation from that schema as the named
post-release priority. This skill is the summonable routing for both
phases; the ADR owns the authority ordering and phase transition.

## Surfaces

- **Templates (the interim mechanism)**:
  `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates.ts`
  with `-part2.ts` and `-part3.ts`, generated into
  `src/types/generated/bulk` by `generate:bulk`. Behaviour changes go in the
  templates, never the generated output.
- **The authority**: upstream's published bulk JSON Schema, served
  beside the bulk endpoint and shipped inside the bundle; the committed
  copy is `apps/oak-search-cli/bulk-downloads/schema.json`.
- **The bundle**: `apps/oak-search-cli/bulk-downloads/` — data files
  are gitignored and downloaded per-checkout; the tracked
  `manifest.json` records `downloadedAt`, which is the data's vintage.

## Procedure

**Fetch curriculum content, files and data only through the published API or its SDK,** never straight from the image host
or another origin without the owner's fresh yes, even where the API itself gave you the address: only the API filters out
what is not cleared for use
([Curriculum content sourcing](../../../docs/governance/safety-and-security.md#curriculum-content-sourcing--tpc-filtering-is-the-safety-boundary)).

Run each command at the repository root, in a built worktree.

1. **Refresh and date the bundle first**, from a clean tree, because the
   download changes tracked files at once:
   `pnpm --filter @oaknational/search-cli bulk:download` overwrites
   `manifest.json` and `schema.json`, and then runs `bulk:codegen`, which
   rewrites the ground-truth artefacts of step 4. Both check the search
   CLI's whole environment first, so they need `OAK_API_KEY`,
   `ELASTICSEARCH_URL`, `ELASTICSEARCH_API_KEY` and `SEARCH_API_KEY`
   (`apps/oak-search-cli/src/env.ts`). Read `manifest.json`'s
   `downloadedAt` before comparing anything —
   checkouts silently diverge in data vintage (worked instance
   2026-08-03: June data on one checkout, August on another). Truing
   against a stale bundle trues against history.
2. **Compare schema-to-schema, then data-to-schema.**
   `git diff -- apps/oak-search-cli/bulk-downloads/schema.json` is the
   upstream change. Then `pnpm vocab-gen --dry-run` reads the fresh data
   through the strict gate and writes nothing; it stops at the first file
   that fails, so run it again after each cure. With no data files it also
   passes: a pass counts only when its `Files processed` equals the number
   of `-primary.json` and `-secondary.json` files downloaded.
   Classify every failure:
   - **Additive drift** (`unrecognized_keys` only, no type changes):
     declare the new fields in the templates, transcribed from the
     published schema — never reconstructed from observed data.
   - **Data-vs-schema mismatch** (data carries what the schema does
     not declare, or violates it): an upstream defect. Do NOT loosen the
     gate to admit it. Report it in plain language, marked as an
     agent's. On Oak's line that is a ticket (MCP-464 and MCP-205 are the
     precedents). On the Engraph fork it is never a ticket: record it where
     [`linear-mcp-team-and-project-hygiene`](../../../.agent/rules/linear-mcp-team-and-project-hygiene.md)
     says the fork's records go, and tell the coordinator. Whether it is
     sent upstream is the owner's word
     ([`downstream-checkout-never-writes-upstream-surfaces`](../../../.agent/rules/downstream-checkout-never-writes-upstream-surfaces.md)).
3. **Keep the gate strict, even for data wanted today.**
   `.strict()` stays; no `z.unknown()` escapes; local validation may
   remain a deliberately stricter consumer profile than the published
   schema (`strict-validation-at-boundary`). Never let in a value that
   breaks the published schema, not even marked as a defect or for one
   download: once it passes, each reader takes it as true and nobody
   upstream mends it. The file stays out, and you say what will be
   missing. The one exception is a field that the bulk schema leaves out
   and upstream's API schema declares: type it from there, with a
   reference to the report.
4. **Regenerate the companions in the same landing**: the schemas, with
   `pnpm --filter @oaknational/sdk-codegen generate:bulk` after every
   template edit and before the gate is run again; and the ground-truth
   artefacts under `apps/oak-search-cli/ground-truths/generated/`, which
   step 1 rewrote (`pnpm --filter @oaknational/search-cli bulk:codegen`
   does it alone). They are the truing's regen companions, adjudicated
   into the same PR deliberately.
5. **Phase 2 (post-release)**: the contract becomes fully DERIVED from
   the published schema — generation, not hand maintenance. The
   generation-fidelity questions (JSON-Schema draft semantics, `$defs`
   composition, constraint preservation in Zod) are worked per ADR-222
   §Consequences. When phase 2 lands, this skill's procedure collapses
   to "refresh, regenerate, adjudicate" and the template-truing steps
   above retire with the templates.

## Related

- [ADR-222](../../../docs/architecture/architectural-decisions/222-bulk-schema-contract-interim-truing-then-derivation.md)
  — the governing decision: phases, authority ordering, transition.
- [`update-upstream-api-spec`](../../../.agent/skills/update-upstream-api-spec/SKILL-CANONICAL.md)
  — the sibling skill for the OpenAPI/REST surface.
- [`docs/engineering/upstream-api-alignment-runbook.md`](../../../docs/engineering/upstream-api-alignment-runbook.md)
  — the end-to-end operational flow shared by both alignment surfaces.
- [`verify-data-supports-shape-before-building`](../../../.agent/rules/verify-data-supports-shape-before-building.md)
  — the same first-hand-evidence discipline at build time.
