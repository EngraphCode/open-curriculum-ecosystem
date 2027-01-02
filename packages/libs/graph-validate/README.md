# @oaknational/graph-validate

Checks a graph against rules, and answers questions of it. The rules and the
questions are data that the caller passes in: this package knows no domain,
reads no file and prints nothing.

## Contract

- **`check({ data, shapes, ruleQueries, values })`** checks a graph against its
  rules. Each finding names its rule, its severity, its subject and its message. The engine's `conforms` is not passed
  on, because engines disagree on it where a severity is not one of SHACL's own.
- **`withGraph(data, use)`** makes a graph ready to be queried, hands it to `use` for any
  number of queries, and gives its memory back when `use` ends. A query after that is an error.
- **`select(graph, query, values)`** runs a SPARQL `SELECT` and returns its rows.
  The query names a value as an address, `<urn:value:now>`, wherever a term may
  stand. A value that is asked for and not given is refused, and so is one that
  is given and not asked for.
- **`addressesOf(query)`** gives every address that the text of a query names, each whole, so that a
  caller can ask whether each is declared.
- **`readyRelations(queries, vocabulary)` and `derive(data, relations)`** give the statements
  that SPARQL `CONSTRUCT` queries make of a graph, to be put beside it before its rules
  are run.
  - A relation makes statements between two variables, and nothing else. What each made comes back
    under its name, also where that is nothing.
  - The vocabulary says of each property that a relation may make whether its value is a node, in
    `relations`, or a text or a number, in `texts`. `rdf:type`, or `a`, is made and asked for without
    being declared, and its value is a node.
  - One that names an address that the vocabulary does not have is refused, and so is one that
    gives an answer with a value missing or of the other kind. Neither ever makes nothing in silence.
  - One that asks a graph with a name, by `GRAPH`, is refused, since what it makes would stand
    among the data as if it came from there.
  - One may ask for what another makes. `readyRelations` puts each after all that make what it asks
    for, and `derive` asks it of the graph as it was handed over, with all that those made. So the
    order in which the relations are given changes nothing.
  - A ring, in which relations ask for what each other make, is refused, and so is one that asks for
    what it makes itself. So one that makes `rdf:type` may not ask for it, by `a` either, nor for what
    is made from it.
  - Two with one name are refused, since one that asks for what both make could run without one of them.
  - Under a variable in the place of a property, a relation finds what was handed over and what was
    made by those that it waits for, and nothing else that is derived. So it is with a negated path, such
    as `!ex:near`, which does not count as asking for the other properties that it finds.
  - `derive` refuses a relation without those that it waits for. The error of one that fails has its
    name in `relation`, and each ready relation has in `after` the names of those that it waits for. So
    a caller can leave out the one that failed, and all that wait for it, and run the others.
- **A number or a time may come back in another spelling.** The query engine
  holds the value and not how it was written, so `"01"^^xsd:integer` comes back
  as `"1"^^xsd:integer`. So two statements that differ only in the spelling of a number, as `1.10`
  and `1.1`, are one to a query, and the ids of both stand for that one.
- **A statement may have ids of its own**, as the annotation `~` of RDF 1.2 gives it in Turtle:
  `ex:a ex:title "A" ~ ex:id .` says `ex:a ex:title "A"`, and `ex:id rdf:reifies` that statement.
  - A query finds the statement of an id by `?id rdf:reifies <<( ?s ?p ?o )>>`. A whole statement
    may be a value in a row, and the value of a finding. It is never the subject of one: a shape
    that reports on one, by `sh:targetObjectsOf rdf:reifies`, ends the check with an error, and a
    rule query that returns one as its subject gives a finding with `notFilled`.
  - In a check only `rdf:reifies` may have a whole statement as its value, since the SHACL engine
    can pass one in silence: its `sh:nodeKind` passes one whatever kind it asks for, and its
    `sh:pattern` reads an empty text in place of one. So a shape that asks for either of what
    `rdf:reifies` points to is refused, in a shape inside it too.
  - A query or a shape that asks for the statement itself finds it as it does with no id. One that
    asks for everything, as `?s ?p ?o` does, also finds the `rdf:reifies` of each id.
  - A text with a base direction is refused, in such a statement too.
- **A constraint has one home.** What SHACL Core can say is a shape. What needs
  SPARQL is a query that returns the offenders. A rule with two homes is refused.
- **A shape that can report says what it is.** It has an address, which is the
  rule's name, and one `sh:message`. A shape that holds no more than a target and
  `sh:property` needs the address alone, since its property shapes report. Its severity is `sh:Violation`, an error, or
  `sh:Warning`; with none written it is an error.
- **A constraint written as a query says what it is in its columns.** It returns
  `?subject`, `?severity` and `?message`, and nothing else. The caller hands over the rule's
  address with the query, and nothing is read from a query's comments.
- **What would not be checked is refused**, with what to write instead. The SHACL
  engine passes over much that it does not know or that is not well formed, so
  the shapes are first read by a closed table of terms, and a statement that
  speaks of SHACL and is not in its place there is refused.
- **A query reads the graph it is given, and answers the same way each time.**
  `SERVICE`, `FROM`, `NOW()`, `RAND()`, `UUID()`, `STRUUID()` and
  `BNODE()` are refused. The time is a value: `<urn:value:now>`.
- **What stands in a graph with a name is seen only by a query that asks for it.** No shape checks
  it, and no query finds it but inside `GRAPH <the name> { ... }`. Inside, nothing else is found.
  `GRAPH` with a variable is refused, since it would read every such graph. A name that no
  statement has finds nothing, and gives no error.
- **Write each address in a query whole and without escapes**, and put a space
  after each "less than" sign. Where a `<` could be read in two ways the query is
  refused. A word with a character escape in it, such as `\u0053`, is refused too.
- **The subject of a finding may have no address, or be a text or a number.** A
  node with no address has the label that it has in the graph you handed over, so
  look for your file by that label. A text or a number is a subject where a shape
  checks a value: look for the statements of your graph that hold it. A rule query
  may return a node with no address, and not a text or a number.
- **A fault in a plan file never ends the check, but for a long list or a long
  chain of links; a fault in the shapes or the queries does.** That holds for the
  graph that the front-matter loader of `graph-ingest` gives. How long is too long
  is under [Limits](#limits).
- **A finding with `notFilled` is a fault in a rule's query, and not in the data.**
  The query gave a row with something else in a column than it has to hold, as
  `CONCAT("Mend ", ?title)` does where a title is a number. It is always an error,
  and its message names the column. Write `STR(?title)`, and test `isBlank` where
  a value may be a part with no address.
  - The message shows a number or a boolean in quotes, as it does a text.
  - A text in the place of a subject stands in the message whole and as it was
    written, line breaks included, so escape a message before you print it.
  - Rows without a subject give one finding together, where the same is wrong with
    each.
- **With no shapes and no rule queries, `check` gives no findings** and no error.

A graph comes in as an array of `graph-core` quads.

### What a shape may hold

| For               | Terms                                                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Target            | `sh:targetClass`, `sh:targetNode`, `sh:targetSubjectsOf`, `sh:targetObjectsOf`                                                                     |
| Values            | `sh:minCount`, `sh:maxCount`, `sh:hasValue`, `sh:in`, `sh:class`, `sh:datatype`, `sh:nodeKind`, `sh:minInclusive`, `sh:maxInclusive`, `sh:pattern` |
| Joining           | `sh:node`, `sh:property`, `sh:or`, `sh:xone`, `sh:and`, `sh:not`                                                                                   |
| Counting by shape | `sh:qualifiedValueShape` with `sh:qualifiedMinCount` or `sh:qualifiedMaxCount`                                                                     |
| Closing           | `sh:closed`, `sh:ignoredProperties`                                                                                                                |
| Reporting         | `sh:message`, `sh:severity`                                                                                                                        |
| Path              | a property, `sh:inversePath` of one, or a list of those, in which `sh:zeroOrMorePath` of a property may stand                                      |

A list in a shape may have an address for each of its cells, so that each can have an id:
`sh:in ex:cell . ex:cell rdf:first ex:live ; rdf:rest () .` is `sh:in ( ex:live )`. A step of a path,
such as `[ sh:inversePath ex:p ]`, may not have one.

The members of a list are reached by
`sh:path ( ex:items [ sh:zeroOrMorePath rdf:rest ] rdf:first )`.

- `sh:pattern` is a JavaScript regular expression, read with the `u` flag. It
  matches anywhere in the text unless it starts with `^`, it minds capitals, it
  reads an address as its whole text, and it never matches a node with no
  address. `sh:flags` is not supported.
- `sh:and` may not stand beside `sh:path`, where the engine misses faults. Write
  `sh:node [ sh:and ( ... ) ]`.
- `sh:property` needs a shape that demands something. A field that a closed shape
  only allows is named in `sh:ignoredProperties`.
- `sh:minInclusive` and `sh:maxInclusive` take an `xsd:integer`, `xsd:decimal`,
  `xsd:double`, `xsd:float`, `xsd:date` or `xsd:dateTime`.
- Beside these terms a shape may have a type, an `rdfs:label` and an
  `rdfs:comment`. Any other word on a shape is refused, since it may be a term
  that is misspelt. What is said of other nodes is left alone.
- Hand over all the shapes together: one that no shape with a target leads to is
  refused, and `owl:imports` fetches nothing and is refused.
- Every fault in the form of the shapes is named in one run, each on a line of
  the message. These are still named one at a time: a missing address, a missing
  message, a wrong severity, `sh:sparql`, `sh:target`, and a shape that no target
  leads to.
- A shape may not lead back to itself, by any number of shapes: on data that does
  so too, the engine would never come to an end.
- **Give each rule a test case in which it fires.** A target class or a path that is
  misspelt in your own words, not in SHACL's, checks nothing and gives no error.

### Limits

- **Shapes and queries are written by people we trust, and are read before they
  are used.** Nothing here stops a costly one, and it can take for ever: a
  pattern such as `^(a+)+$`, a query that multiplies long lists, or many layers
  of shapes or classes that share members. A query with thousands of nested
  brackets can leave the query engine broken until the process ends, and every
  query after it is then an error.
- **`sh:datatype` does not check that a date exists**: `"2026-02-30"^^xsd:date`
  passes. It does not check the form of an `xsd:anyURI`.
- **`sh:minInclusive` and `sh:maxInclusive` compare as JavaScript numbers and
  dates.** Whole numbers above 9007199254740991, decimals with more than about 15
  digits, and parts of a millisecond may be taken as equal when they are not.
- **A long list or a long chain of links can be too much for the engine**, where
  `sh:zeroOrMorePath` follows it. One of 1,000 is safe. How much longer it may be
  depends on the process. Past that the whole check ends with an error, and never
  passes in silence.
- **Map no field to `rdfs:subClassOf` in a context.** Two plans that point to each
  other by it can end the check. That is a fault of the context, and not of a plan.
- **Keep shapes and classes apart.** A shape that is also a class may not carry
  `rdfs:subClassOf` or a definition: both are refused on a shape.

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
