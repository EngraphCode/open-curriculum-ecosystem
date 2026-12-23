# @oaknational/graph-ingest

Transport-agnostic graph ingestion modes and source mapping primitives for the
graph stack. Oak-specific corpus mapping belongs in `graph-corpus-sdk`; this
workspace remains a reusable substrate library.

## Status

Landed capability: `jsonld-compatible` ingestion, generic Turtle
parsing, `front-matter` ingestion, and source-path mapping. The remaining
declared sub-paths (`strict-jsonld`, `plain-json-tree`, `records`,
`node-edge-list`, `custom-mapping`) are pre-declared entrypoints whose
implementations have not landed.

## Front matter

`loadFrontMatter` takes the text of Markdown files whose YAML front matter
describes them, with a JSON-LD context, and returns one graph, or every fault
with its file and its key. It reads no file and fetches nothing: a web address
given as a context is refused.

- **Ids.** A file's `id` is a random UUID in lower case. A part inside it has an
  `id` such as `"#c1"`, in quotes. Another file reaches the first by its bare
  `id`, and the part by `<id>#c1`.
- **Headings.** One form counts: a line that starts with `##` and a space,
  outside a fenced block. Text underlined with `---` is not seen as a heading,
  and a `##` line inside an HTML comment is.
- **Generated lists** stand between `<!-- generated:start -->` and
  `<!-- generated:end -->`, each on a line of its own. They are left out of the
  page's size and of its digests.
- **Values.** Nothing is changed or dropped without a word. A value left empty,
  an empty list that would leave no statement, and a number that does not read
  back as it was typed (`007`, `4.0`) are each refused.

The names of the faults are the type `PlanFileErrorName`, in
[`src/front-matter/types.ts`](src/front-matter/types.ts).

## Architectural decisions

- ADR-173 — graph stack topology.
- ADR-179 — transport-agnostic graph substrate.
- ADR-221 — the estate knowledge graph (adds the front-matter → quads
  ingestion mode here).

## Sub-path exports

- `@oaknational/graph-ingest/strict-jsonld`
- `@oaknational/graph-ingest/jsonld-compatible`
- `@oaknational/graph-ingest/plain-json-tree`
- `@oaknational/graph-ingest/records`
- `@oaknational/graph-ingest/node-edge-list`
- `@oaknational/graph-ingest/custom-mapping`
- `@oaknational/graph-ingest/turtle`
- `@oaknational/graph-ingest/front-matter`
- `@oaknational/graph-ingest/source-path`

Each sub-path is pre-declared so later ingestion cycles can target stable
entrypoints without package.json churn.

## Scripts

```bash
pnpm --filter @oaknational/graph-ingest type-check
pnpm --filter @oaknational/graph-ingest lint
pnpm --filter @oaknational/graph-ingest test
pnpm --filter @oaknational/graph-ingest build
pnpm --filter @oaknational/graph-ingest test:e2e
```

## License

MIT
