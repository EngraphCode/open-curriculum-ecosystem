# The planning ontology

The six levels of plan, what each holds, how they relate, and every rule that a program holds them to. To change
anything here, follow
[changing the framework](../../skills/planning/plan/references/changing-the-framework.md).

| File or folder       | What it holds                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `planning.ttl`       | The terms, in OWL: classes, properties, listed values and sizes                                     |
| `context.jsonld`     | The word that an author types for each term                                                         |
| `shapes/`            | The rules that are shapes, in SHACL, a file for each level, and what is said of each                |
| `queries/rules/`     | The rules that are queries, in SPARQL, a file for each rule                                         |
| `queries/relations/` | The relations that are derived before the rules run, a `CONSTRUCT` for each. No relation, no folder |
| `rules/`             | What each rule of `queries/rules/` calculates, a file for each family                               |
| `queries/answers/`   | The queries that the command prints the answers of                                                  |
| `themes.ttl`         | The themes of this repository                                                                       |
| `version.ttl`        | The version, of the text of every file above but the answers and the themes                         |
| `cases/`             | For each rule, sets of plans that it refuses, and near twins that pass                              |

## The families of rules

Each rule that is a query is in one family: what is said of it is in `rules/<family>.ttl`, and its
cases are in `cases/rules/<family>.json`. The rules that are shapes are in a family too, which has the name of their
file in `shapes/`, and the faults that stop a page from being read are in the family `reading`. A rule whose cases are
in the file of another family is refused by name.

The families of the rules that are queries:

| Family     | What its rules speak of                                              |
| ---------- | -------------------------------------------------------------------- |
| `agreed`   | What an agreement covers, and what needs one                         |
| `caps`     | How many there may be, and how long a page may be                    |
| `delivery` | The stages, the pull requests and the checkpoints of a delivery plan |
| `fields`   | What one plan says: its level, its values, its proofs and its page   |
| `ids`      | Ids and versions                                                     |
| `links`    | What a plan serves, up to the vision, and what it belongs to         |
| `ontology` | The ontology itself                                                  |
| `order`    | What comes before what: waits and places in an order                 |
| `paths`    | The files that a plan names, and where the plan itself is            |
| `states`   | The state of a plan beside those of the plans above and below it     |
| `writes`   | What two plans change, and how they are related                      |

A new file in `rules/` makes a new family, and is read with no other change.

## The relations that are derived

Each query in `queries/relations/` is asked of the graph as the plans, the terms and the program make it, and what it
gives stands beside that when the rules and the answers read it. It makes statements between two variables, of properties
that `planning.ttl` declares between two nodes. It is refused where it names a term that the ontology does not have,
where it says `GRAPH`, since what main held would then stand among the facts of today, where it gives an answer without
a node, and where it asks for what a relation makes, itself among them: none sees what another gives, so their order
changes nothing.

## What main held

The plans of the main branch stand in a graph of their own, `plan:onMain`, and nowhere else. A plan has the same address
there as in the plans that are checked, so a rule compares the two: `GRAPH plan:onMain { ?plan plan:title ?was }`. A
shape, and a query that does not name that graph, sees nothing of it. A query that names a graph which `planning.ttl`
does not declare as an `sd:Graph` is refused. Inside `GRAPH` there are the plans of main alone, with the marks and the
derived relations of them, and not the ontology or the places: what is asked of those stands outside.

A plan there may have an older form. What of it cannot be read is left out, and is said of the plan:
`GRAPH plan:onMain { ?plan plan:leftOut plan:hasAgreement }` finds a plan whose agreement was there and could not be read,
and `plan:leftOutWord` gives the word of a field that has no property today.

So a rule on something that was taken out asks three things of main: that it had it, that `plan:leftOut` names its
property, and that there is any `plan:leftOutWord`. The word cannot be told to be another thing's: a field that was
renamed since gives only its old word, and a second front matter only "something under no field". This finds each plan
that had an agreement on main, or may have had one, and has none today:

```sparql
PREFIX plan: <https://example.org/oce/planning#>
SELECT ?plan WHERE {
  GRAPH plan:onMain {
    { ?plan plan:hasAgreement ?agreement }
    UNION { ?plan plan:leftOut plan:hasAgreement }
    UNION { ?plan plan:leftOutWord ?word }
  }
  ?plan a ?level .
  FILTER NOT EXISTS { ?plan plan:hasAgreement ?now }
}
```

In a case, main held nothing until a change says `"mainHeldThis": true`. It then held the plans as the changes before that
one leave them, and the changes after it are today's.

## Running the cases

`pnpm planning-ontology:check` runs every case, as CI does. While you work on some of the rules, run theirs alone:

```sh
pnpm --filter @oaknational/agent-tools validate-planning-ontology --family order
pnpm --filter @oaknational/agent-tools validate-planning-ontology --rule wait-cycle
```

Each may be given more than once, and both together. A name that is no rule's or no family's is an error.

## Joining two lanes

Take either `version.ttl`, since both lanes have stamped it and it holds nothing else.
Then stamp again, with `pnpm agent-tools:plans --stamp-ontology`.
