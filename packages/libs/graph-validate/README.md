# @oaknational/graph-validate

Checks a graph against rules, and answers questions of it. The rules and the
questions are data that the caller passes in: this package knows no domain,
reads no file and prints nothing.

## Contract

- **`check({ data, shapes, ruleQueries, values })`** checks a graph against its
  rules. Each finding names its rule, its severity, its subject and its message. The engine's `conforms` is not passed
  on, because engines disagree on it where a severity is not one of SHACL's own.
- **`openGraph(data)`** makes a graph ready to be queried, once for any number of
  queries.
- **`select(graph, query, values)`** runs a SPARQL `SELECT` and returns its rows.
  The query names a value as an address, `<urn:value:now>`, wherever a term may
  stand. A value that is asked for and not given is refused, and so is one that
  is given and not asked for.
- **A number or a time may come back in another spelling.** The query engine
  holds the value and not how it was written, so `"01"^^xsd:integer` comes back
  as `"1"^^xsd:integer`.
- **A constraint has one home.** What SHACL Core can say is a shape. What needs
  SPARQL is a query that returns the offenders. A rule with two homes is refused.
- **A shape that can report says what it is.** It has an address, which is the
  rule's name, and one `sh:message`. Its severity is `sh:Violation`, an error, or
  `sh:Warning`; with none written it is an error.
- **A constraint written as a query says what it is in its columns.** It returns
  `?subject`, `?severity` and `?message`, and nothing else. The caller hands over the rule's
  address with the query, and nothing is read from a query's comments.
- **What would not be checked is refused**, with what to write instead: in a
  shape, `sh:sparql`, `sh:target` and whatever else the SHACL engine accepts and
  passes over; in a query, a call on another server by `SERVICE`.

A graph comes in as an array of `graph-core` quads, and all its graphs are read
as one.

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
pnpm --filter @oaknational/graph-validate test:e2e
```

## License

MIT
