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

## Turtle

`parseTurtle` reads Turtle, with two things of RDF 1.2. A statement may be a term, so an id that the
annotation `~` gives to a statement comes back as a statement `<id> rdf:reifies` that statement,
whose object is a `TripleTerm`, beside the statement itself. A text with a base direction, as
`"x"@ar--rtl`, is refused, as `unsupported-term`.

## Front matter

`loadFrontMatter` takes the text of Markdown files whose YAML front matter
describes them, with a JSON-LD context, and returns one graph, or the faults,
each with its file and its key. It reads no file and fetches nothing: a web
address given as a context is refused.

- **Stages.** The context, the base address and the repositories' names are
  checked first, and a fault there is returned alone. Then each file is read in
  stages: its YAML and its page, its ids, and last its fields against the context.
  A file with a fault in one stage does not reach the next, so mending it can show
  more. Links are looked up in every file that reaches the last stage.

- **Ids.** A file's `id`, and the `id` of every part inside it, is a UUID of version 7
  in lower case. A part with no `id` is refused. An id is found by itself, whichever
  file it stands in, so no two things of any files may have one id.
- **Marks.** The program gives each file a mark of its text: the first 15 hexadecimal
  digits of a SHA-256, with `id`, `version` and `agreed` left out and white space
  collapsed. So a version can be told from the text that it is a version of.
- **What a reader sees.** Beside the graph, `pages` holds one form of the title, the summary and
  each section of every page, made from what the Markdown parser gives. Two pages that show the
  same text in another way, such as an item under another or a link to another address, have two
  forms. White space, the end of a wrapped line, a comment and the signs that were typed make no
  difference. It is to be compared, and not read.
- **Records.** A file given as `isRecord` may have any headings. Its title is read, and
  its sections are not.
- **Links.** A link by `id` to a plan, or to a part of one, that no file gives is
  refused as `links-nowhere`. One to an id that stands anywhere in a file that cannot be read, or in
  `idsElsewhere`, is not. That is all the loader looks up. Text that is no
  such id, such as an id short of one character or a file's name, reaches the
  graph as an address: whether a field points to a plan at all is for the rules
  that judge the graph.
- **Addresses.** A value that is to be an address and cannot be one is refused, as
  `plan[1].md`, `50%` and `a#b#c` are. So is a host that is a number in square
  brackets. White space that cannot be seen, such as `\ufeff` or a no-break space,
  is accepted, as the query engine accepts it.
- **One front matter.** A `---` that is the first line with anything on it after
  the front matter is refused, as `second-front-matter`, since the fields after it
  would be lost. So a page cannot begin with a line across it, written as `---`. A
  second block that comes after some text is not looked for. Inside the front matter, a line that
  starts with `...` or `---` ends one set of fields, and a second set after it is refused.
- **One way to write fields.** Each field stands on a line of its own. A map in curly brackets, an
  empty one too, and the merge key `<<` are refused. A list in square brackets is taken.
- **Headings.** A page is read by a Markdown parser, and a heading is what Markdown shows as
  one: with `##`, underlined with `---`, on the line of a list item or in a quotation. In a
  plan, a second heading of the first level is refused, as `repeated-heading`. A fenced block or
  a comment that is never closed is refused, as `unclosed-block`, since it would hide every heading after it.
- **HTML.** A plan's page holds none but comments, and any other is refused, as `raw-html`: a tag,
  a style, a script or an instruction. HTML in a fenced block or in backticks is text. What follows
  a comment that opens a line is HTML to Markdown, in backticks too. A record may hold any HTML.
- **Comments on the page** are in no section's text and in no summary.
- **Tables.** In a plan, a row with more cells than the table's header is refused, as `long-row`,
  since Markdown shows no reader the cells that are over. A row with fewer is taken.
- **Empty text.** A text in the front matter that shows no letter and no digit is refused. On the
  page, a section or a summary that shows none is empty: one that holds only a comment, a line
  across the page, a hard space, a picture or lower headings.
- **Counts.** The page's facts count its ticked boxes and its comments, and the comments of the
  front matter are counted apart from them. The graph is not told these counts.
- **Text before the first heading** is in the page's size, and in no section.
- **Groups.** A field that the context gives fields of its own, by a scoped
  `@context` and no `@type`, takes those fields. A text, a number, `true`
  or `false` in its place, or in a list of such groups, is refused.
- **Types.** `type: Plna` is not refused: a word that the context lacks becomes an
  address under the base. So a rule has to list the types that are allowed.
- **A group where a text or a link belongs is not refused** when the context has
  its fields: a `title` with a `title` of its own under it leaves a part
  with no name in the graph. So a rule has to check the kind of value of each field.
- **Values.** A value reaches the graph as it was typed, or the file is refused,
  but for the comments below. These are refused: a value left empty; an empty list that would leave no statement; a number that
  would not come back as it was typed (`007`, `4.0`, `1e-7`); an anchor, an alias
  or a tag of YAML; and a date or a time that there is not, or a time without its
  zone or with more than nine digits after the point, where the context gives the
  field that type.
- **Comments.** YAML ends an unquoted text at a space and `#`, so
  `title: Mend issue #12` is refused: put the text in quotes. `#` with text hard
  against it, as in `#12`, is refused wherever YAML would take it for a comment. A
  comment has a space after its `#`, and stands on a line of its own, after a
  value in quotes, or straight after `key:` or `|` when the value goes on below.
  So two kinds of text are dropped without a word, unless they are in quotes:
  - after `key:`, when the value goes on below: `title: # 12 is mended`, with
    `and more` on the next line, is held as "and more";
  - a later line that begins with `#` and a space: `title: Mended in`, with
    `# 12` on the next line, is held as "Mended in".
- **Files of another time.** With `asFarAsItGoes`, a file need not have today's form: each field,
  part and section that the form cannot take is left out and named in `leftOut`, and the rest is
  read. A link to none of the files is no fault then. A file with no front matter, with YAML that
  cannot be read, with a field typed twice, with no id or with the id of another is refused all the same.

The names of the faults are in
[`src/front-matter/types.ts`](src/front-matter/types.ts). A fault's `cause`, where
it has one, is what a library reported underneath. It may hold text of the file,
so print it only where the file itself may be shown.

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
