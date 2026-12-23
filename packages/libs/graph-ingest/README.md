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
- **Links.** A link by `id` to a plan, or to a part of one, that no file gives is
  refused as `links-nowhere`. That is all the loader looks up. Text that is no
  such id, such as an id short of one character or a file's name, reaches the
  graph as an address: whether a field points to a plan at all is for the rules
  that judge the graph.
- **Headings.** One form counts: a line that starts with `##`, as Markdown reads
  one, outside a fenced block and an HTML comment. Text underlined with `---` is
  not seen as a heading. A fenced block or a comment that is never closed is
  refused, since it would hide every heading after it.
- **Text before the first heading** is in the page's size, and in no section and
  no digest.
- **Generated lists** stand between `<!-- generated:start -->` and
  `<!-- generated:end -->`, each on a line of its own. They are left out of the
  page's size and of its digests. A `##` heading between the two is refused.
  Capitals make no difference to a marker, and words may follow its name.
- **A limit.** Under a numbered item, a fence that opens and closes at different
  indents can be misread.
- **Values.** Nothing is changed or dropped without a word. These are refused: a
  value left empty; an empty list that would leave no statement; a number that
  would not come back as it was typed (`007`, `4.0`, `1e-7`); an anchor, an alias
  or a tag of YAML; and a date or a time that there is not, or a time without its
  zone, where the context gives the field that type.
- **Comments.** YAML ends an unquoted text at a space and `#`, so
  `title: Mend issue #12` is refused: put the text in quotes. A comment has a
  space after its `#`, and stands on a line of its own, after a value in quotes,
  or straight after `key:` or `|` when the value goes on below. So a text meant to
  begin with `#` and a space goes in quotes too: `title: # 12 is mended`, with
  `and more` on the next line, is held as "and more". `#` with text hard against
  it, as in `#12`, is refused wherever YAML would take it for a comment.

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
