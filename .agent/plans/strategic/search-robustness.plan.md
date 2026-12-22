---
id: search-robustness
node_type: strategic
name: "Search robustness — search is operated without silent failure or avoidable loss"
overview: "Operating curriculum search never reports a failure as success, never changes a target the operator did not mean, and always leaves a version to go back to."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: TOOLS-5
impact_areas:
  - served-surface
depends_on: []
tickets: []
last_updated: 2026-12-22
---

# Search robustness

## Initiative

### Outcome

An operator who runs any search admin command knows what it did, to which target, and how to go
back. A command that fails says so, and leaves the version being served as it was.

### User groups and value

- **People searching Oak's curriculum**, in an assistant or through the SDK, keep getting results
  from a complete, correctly built index while the next one is prepared.
- **Operators of the search indexes** can trust a success message, and can run a sandbox without
  touching what people use.
- **The owner** can see what is fragile, in order, and choose what to allow.

### The bet

Search is rebuilt by hand-run commands, so its weak point is the moment an operator acts. Making
each command honest and bounded, one small change at a time, costs less than recovering from one
that was not. Not done here: new search capability, relevance work, or a new operating design.

[`oce-search-delivery-design`](../delivery/oce-search-delivery-design.plan.md) holds the design
question of which names two instances may share; the rows below that depend on it say so.
[`maintenance`](maintenance.plan.md) holds analyser findings; none of these is one.

### Success looks like

Each row below is cured, or kept by the owner's decision. This node claims nothing about faults not
yet found, or about the state of any running service.

## Known fragilities

Read in the code on 2026-12-22; nothing was run. The order is the proposed order of work. "Remote
change" asks whether a cure must alter a running Elasticsearch instance; merging any other cure
alters only what a later hand-run command does. `SDK/` is `packages/sdks/oak-search-sdk/src/` and
`CLI/` is `apps/oak-search-cli/`.

| # | Fragility, and who it hurts | Evidence | Remote change | Owner's word |
| --- | --- | --- | --- | --- |
| 1 | The docs mislead operators: they show options the CLI refuses, say to rerun `es:setup` after a mapping change, omit the build that makes new mappings take effect, say "here" for a directory they do not name, and claim a mapping check before the swap that the code lacks. | `CLI/docs/INGESTION-GUIDE.md:100`; `CLI/README.md:256`; `CLI/docs/INDEXING.md:40` and the typegen search `README.md:154`; `CLI/operations/ingestion/README.md:117`; ADR-130 | No | No |
| 2 | Any 400 or 409 on creating an index is read as "exists", and `setup` prints "complete" even when an index failed. An ingest could then write to a missing index, which Elasticsearch by default creates with guessed mappings, and move live search onto it. Whether every document would index that way is not established. | `SDK/admin/es-error-guards.ts:24-27`; `SDK/admin/create-admin-service.ts:95`; `CLI/src/cli/admin/admin-sdk-commands.ts:68`; `CLI/src/lib/indexing/retry/http-retry.ts:88` | No | Yes |
| 3 | The mapping for `oak_meta`, the index that records the live version, names a normaliser it does not define, so a new cluster is not expected to get that index. | generated `oak-meta.ts:39`; `es-mapping-generators-minimal.ts:115` | No, for an index that exists | Yes |
| 4 | Commands that write act on the primary target unless told otherwise, and most ask for no confirmation, so one forgotten setting changes live search. | `CLI/src/env.ts:47` | No | Yes |
| 5 | `versioned-ingest` checks the record against the live aliases only after ingesting. With versioned aliases live and no record it refuses before the swap, after a full ingest, and leaves the new indexes behind. | `SDK/admin/index-lifecycle-service.ts:183,189`; `SDK/admin/lifecycle-ingest-swap.ts:41` | No | Yes |
| 6 | With no record, the swap goes ahead only when no alias is bound to a version. If plain indexes then hold the alias names, the swap deletes them; if writing the record also fails, there is no way back. | `SDK/admin/lifecycle-swap-builders.ts:67,92`; `SDK/admin/alias-operations.ts:39` | No | Yes |
| 7 | Primary and sandbox share one `oak_meta` record. After a sandbox write, primary's ingest, promote and rollback refuse, and its rollback version loses its protection from cleanup. | `SDK/internal/index-resolver.ts:41`; `SDK/admin/lifecycle-meta-alias-coherence.ts:83` | Yes; design in `oce-search-delivery-design` | Yes |
| 8 | Primary and sandbox share one synonym set, so a sandbox `setup` or `synonyms` run changes live search. | `SDK/admin/create-admin-service.ts:41,188` | Yes; design in `oce-search-delivery-design` | Yes |

## Delivery

Delivery plans serving this node declare `serves: search-robustness`; enumerate them by search. Row 1
is an ordinary documentation pull request and needs no plan.
