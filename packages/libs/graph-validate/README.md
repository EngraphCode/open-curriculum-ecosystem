# @oaknational/graph-validate

Checks a graph against rules, and answers questions of it. The rules and the
questions are data that the caller passes in: this package knows no domain,
reads no file and prints nothing.

## Status

Empty. The package, its registrations and its dependencies are in place; the
two functions below have not landed.

## Contract

What the two functions will do. The change that builds each one proves it, and
moves it from here to its TSDoc.

- **`validate(data, shapes)`** checks a graph against SHACL shapes. Each result
  names its rule, its severity, its subject and its message. The engine's
  `conforms` is not passed on, because engines disagree on it where a severity
  is not one of SHACL's own.
- **`select(data, query, values)`** runs a SPARQL query with values bound, and
  returns its rows.
- **A constraint has one home.** What SHACL Core can say is a shape. What needs
  SPARQL is a query that returns the offenders.
- **A constraint written as a query says what it is in its columns.** Beside the
  offender it returns `?rule`, `?severity` and `?message`. Nothing is read from
  a query's comments.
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
