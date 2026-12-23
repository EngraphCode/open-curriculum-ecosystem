# @oaknational/graph-validate

Checks a graph against rules, and answers questions of it. The rules and the
questions are data that the caller passes in: this package knows no domain,
reads no file and prints nothing.

## Status

`check` runs shapes. Rule queries, and `select`, have not landed.

## Contract

What the package's two functions do, or will do.

- **`check`** checks a graph against its rules. Each finding names its rule, its
  severity, its subject and its message. The engine's `conforms` is not passed
  on, because engines disagree on it where a severity is not one of SHACL's own.
- **`select(data, query, values)`** runs a SPARQL query with values bound, and
  returns its rows.
- **A constraint has one home.** What SHACL Core can say is a shape. What needs
  SPARQL is a query that returns the offenders.
- **A constraint written as a query says what it is in its columns.** Beside the
  offender it returns `?severity` and `?message`. The caller hands over the
  rule's address with the query, and nothing is read from a query's comments.
- **`sh:sparql` in a shape is refused**, with a message that says to write the
  constraint as a query. The SHACL engine here implements SHACL Core only.

Graphs come in as `graph-core` datasets, the form that `graph-ingest` returns.

## Architectural decisions

- ADR-173 — graph stack topology, and the engines chosen.
- ADR-179 — transport-agnostic graph substrate.
- ADR-221 — the estate knowledge graph (activates this package).

## Scripts

```bash
pnpm --filter @oaknational/graph-validate type-check
pnpm --filter @oaknational/graph-validate lint
pnpm --filter @oaknational/graph-validate test
pnpm --filter @oaknational/graph-validate build
```

## License

MIT
