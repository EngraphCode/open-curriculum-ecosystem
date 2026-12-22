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

This plan is the search initiative, and it holds the sketch of search's known fragilities.

## Outcome

An operator who runs any search admin command knows what it did, to which target, and how to go
back. A command that fails says so, and leaves the version being served as it was.

## User groups and value

- **People searching Oak's curriculum**, in an assistant or through the SDK, keep getting results
  from a complete, correctly built index while the next one is prepared.
- **Operators of the search indexes** can trust a success message, and can run a sandbox without
  touching what people use.
- **The owner** can see what is fragile, in order, and choose what to allow.

## The bet

Search is rebuilt by hand-run commands, so its weak point is the moment an operator acts. Fixing
the commands one at a time costs less than repairing search after one goes wrong. Not done here: new
search capability, relevance work, or a new operating design.

[`oce-search-delivery-design`](../delivery/oce-search-delivery-design.plan.md) holds the design
question of which names two instances may share; the rows below that depend on it say so.
[`maintenance`](maintenance.plan.md) holds analyser findings; none of these is one.

## Success looks like

Each row below is cured, or kept by the owner's decision. This node claims nothing about faults not
yet found, or about the state of any running service.

## Known fragilities

Read in the code on 2026-12-22; nothing was run. "Remote change" asks whether a cure must alter a
running Elasticsearch instance; merging any other cure alters only what a later hand-run command does.

Order of work: the documents first, because they need no code. Then false success, because it hides
other faults, and the `oak_meta` mapping, which that change exposes. Then faults that can change or lose
live search, then wasted runs. Last, the two that need a design and a change to a running instance.

Row 1 needs only ordinary review. Every other row needs the owner's go-ahead. Rows 7 and 8 fall outside
the present bounds of this work, because they change a running instance.

| # | Fragility, and who it hurts | Remote change |
| --- | --- | --- |
| 1 | The docs mislead operators: they show options the CLI refuses, say to rerun `es:setup` after a mapping change, omit the build that makes new mappings take effect, say "here" for a directory they do not name, and claim a mapping check before the swap that the code lacks. | No |
| 2 | Any 400 or 409 on creating an index is read as "exists", and `setup` prints "complete" even when an index failed. An ingest could then write to a missing index, which Elasticsearch by default creates with guessed mappings, and move live search onto it. Whether every document would index that way is not established. | No |
| 3 | The mapping for `oak_meta`, the index that records the live version, refers to a text-handling setting that it never defines, so a new cluster is not expected to get that index. | No |
| 4 | Commands that write act on the primary target unless told otherwise, and most ask for no confirmation, so one forgotten setting changes live search. | No |
| 5 | If the record of the live version is missing and no alias is bound to a version, `versioned-ingest` goes live. Where plain indexes hold the alias names, going live deletes them; if writing the record then fails, there is no way back. | No |
| 6 | If the record of the live version is missing while versioned aliases are live, `versioned-ingest` ingests everything, then refuses to go live and leaves the new indexes behind; `cleanup-orphans --confirm` can then delete the rollback version too. | No |
| 7 | Primary and sandbox share one `oak_meta` record. After a sandbox write, primary's ingest, promote and rollback refuse, and its rollback version loses its protection from cleanup. | Yes; design in `oce-search-delivery-design` |
| 8 | Primary and sandbox share one synonym set, so a sandbox `setup` or `synonyms` run changes live search. | Yes; design in `oce-search-delivery-design` |

## Delivery

Delivery plans serving this node declare `serves: search-robustness`; enumerate them by search. Row 1
is an ordinary documentation pull request and needs no plan.
