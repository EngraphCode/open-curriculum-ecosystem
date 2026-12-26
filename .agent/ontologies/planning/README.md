# The planning ontology

The six levels of plan, what each holds, how they relate, and every rule that a program holds them to. To change
anything here, follow
[changing the framework](../../skills/planning/plan/references/changing-the-framework.md).

| File or folder       | What it holds                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `planning.ttl`       | The terms, in OWL: classes, properties, listed values and sizes                                     |
| `borrowed-terms.ttl` | Every term of another vocabulary that a query or a shape may name, with its reason                  |
| `states-meant.ttl`   | The states that a shape, an answer or a relation means by name, and why                             |
| `context.jsonld`     | The word that an author types for each term                                                         |
| `shapes/`            | The rules that are shapes, in SHACL, a file for each level, and what is said of each                |
| `queries/rules/`     | The rules that are queries, in SPARQL, a file for each rule                                         |
| `queries/relations/` | The relations that are derived before the rules run, a `CONSTRUCT` for each. No relation, no folder |
| `rules/`             | What each rule of `queries/rules/` calculates, a file for each family                               |
| `queries/answers/`   | The queries that the command prints the answers of                                                  |
| `themes.ttl`         | The themes of this repository                                                                       |
| `version.ttl`        | The version, of the text of every file above but the answers and the themes                         |
| `cases/`             | For each rule, sets of plans that it refuses, and near twins that pass                              |

All that a plan or the ontology names has a UUIDv7; what the program works out in a run, such as a place, a fault or a mark, is a result and has none.

## The families of rules

Each rule that is a query is in one family: what is said of it is in `rules/<family>.ttl`, and its
cases are in `cases/rules/<family>.json`. The rules that are shapes are in a family too, which has the name of their
file in `shapes/`, and the faults that stop a page from being read are in the family `reading`. A rule whose cases are
in the file of another family is refused by name.

The families of the rules that are queries:

| Family         | What its rules speak of                                              |
| -------------- | -------------------------------------------------------------------- |
| `agreed`       | What an agreement covers, and what needs one                         |
| `caps`         | How many there may be, and how long a page may be                    |
| `delivery`     | The stages, the pull requests and the checkpoints of a delivery plan |
| `fields`       | What one plan says: its level, its values, its proofs and its page   |
| `ids`          | Ids and versions                                                     |
| `links`        | What a plan serves, up to the vision, and what it belongs to         |
| `ontology`     | The ontology itself                                                  |
| `main`         | What has to stay on the main branch                                  |
| `order`        | What comes before what: waits and places in an order                 |
| `paths`        | The files that a plan names, and where the plan itself is            |
| `repositories` | Which repositories a run reads together                              |
| `states`       | The state of a plan beside the one it had, and those around it       |
| `upkeep`       | What a repair restores, and when it may start                        |
| `writes`       | What two plans change, and how they are related                      |

A new file in `rules/` makes a new family, and is read with no other change.

## Asking for a state

`planning.ttl` says of each state whether it counts as started, as ended or as dropped. A query asks for that kind, by
the class `StartedState`, `EndedState` or `DroppedState`, and not for the states by name. A plan is under way where its
state is started and not ended.

Where a rule means one state and no kind, as a cap that counts live plans does, `plan:meansState` says which: for a
rule that is a query in `rules/<family>.ttl`, and for a shape, an answer or a relation in `states-meant.ttl`. Below it
an `owl:Axiom`, which is how OWL annotates one statement, says why with `plan:meansStateBecause`. Each reason is for one
rule and one state, so a state that is added needs a reason too. The rule `state-by-hand` refuses any other.

Each step from one state to another that a plan may take is a `plan:AllowedStep` in `planning.ttl`, from `plan:new` too.
The rule `step-not-declared` refuses every other: a step is allowed by a line there, and by no change of a rule.

## Comparing two texts of a plan

Each plan, record and part has a `plan:MarkOfPart` beside it, with its `plan:textMark`. It is worked out from what is
stated and not from how the file is typed, in one way for today and for `plan:onMain`, so a rule finds what changed by
comparing the two. The version of a plan carries its text mark, and an agreement carries a `plan:agreementMark`,
which is of all but the `state`. An agreement to a delivery plan that is only named carries a `plan:outlineMark`.
`--stamp` writes both. The program that runs the cases stamps each plan that a case changes, so a case says only what it
changes.

## Naming a term

A query or a shape that names a term which is not there finds nothing, and says so to nobody. So the rule
`term-not-declared` refuses each name that `planning.ttl` does not declare and `borrowed-terms.ttl` does not list, in the
rules, the answers and the relations. A new term of another vocabulary is added to that list on purpose, with its reason.

## The relations that are derived

Each query in `queries/relations/` is asked of the graph as the plans, the terms and the program make it, and what it
gives stands beside that when the rules and the answers read it. It makes statements between two variables, of properties
that `planning.ttl` declares between two nodes. It is refused where it names a term that the ontology does not have,
where it says `GRAPH`, since what main held would then stand among the facts of today, where it gives an answer without
a node, and where it asks for what a relation makes, itself among them: none sees what another gives, so their order
changes nothing.

What a relation makes, nothing else states. A relation is refused where it makes a property that `context.jsonld` has a
word for, and so is a statement of its property in any file. The property has its `rdfs:domain` in `planning.ttl`, and
the program gives it its place in the closed list of each class of that domain: write it in no shape.

A relation that finds nothing breaks no rule, so each relation has cases of its own, in `cases/relations.json`: sets of
plans, with statements that it has to make of them (`makes`) and that it may not (`makesNot`), each as
`{name} property {name}`, by the names of the ids in `cases/ground.json`. A statement that the relation could never make,
of an id that is not there or of a property that it does not make, is refused, since a twin that says one always passes.
So is a set that breaks a rule.
`pnpm agent-tools:plans:parts --relation <name>` names each part of it that no set misses. The `plans` command prints how
many facts each relation made.

## Comparing two places

Each path that a plan names is a `plan:Place`, with its `plan:placeName` as it is typed. To ask whether two paths lead to
one place, or one into the other, compare their `plan:placeKey`: a folder has the same key with its slash and without it,
and so has a path in another letter case. The key of what lies in a folder starts with the key of the folder.
`plan:foundAs` says that the place is there, in the letter case that it is typed in. What is wrong with a path is said by
the program, as a `plan:PlaceFault`, and refused by the one rule `path-form`, so no shape has a pattern for a path. A rule
that looks for the place passes over a path that is wrong, so that a person is told the cause alone.

A fact of the program for which `planning.ttl` has no term stops the run, since no rule could ask for it.

## Which repositories are read together

`.agent/plans/repositories.json` of a repository names in `read_with` each repository with whose plans its own are read,
itself among them. A repository that names itself alone is read by itself: its limits are counted in it alone, and the
print says so. A public repository does this where it may not name a private one. The private one names both, and there
the limits are counted over the two. A run of more than one repository is refused where no list, today's or that of the
main branch, ties one of them to another, since every limit would count its plans too.

A plan may yield its live place to upkeep in another repository, which a run that reads one repository alone cannot see.
So `cap-yielded` and `yielded-with-a-place-free` refuse only in a run that reads more than one, and a run that reads one
says so of each plan that has yielded. The print names each plan that has yielded in a run over several too, since which
of the live plans should have yielded is judged by a reader.

Each list is a `plan:RepositoryList`, with a `plan:listOf`, a `plan:readWith` for each name and a `plan:leavesFolder` for
each folder in `left_to_another_check`, today and in `plan:onMain`. A name leaves a list in a run that still reads that repository, and finds no
plan under way in it, nor on its main branch: a plan that ends there is merged first. An initiative that is inactive there is not under way, so
the name may go, and the limit on inactive initiatives is then counted without it. The `--root` for it goes in a later change, once the list on main no longer names it.

A plan links only to what is in a repository that its own list names, since who checks that repository by itself finds
nothing at the end of any other link. The folders that are left to another check only get fewer: a folder may leave the
list, or be cut down to one inside it, and none is added. The print gives how many plans each holds, and how many it held
on the main branch, since no rule reads them.

## What main held

The plans of the main branch, and its list of repositories, stand in a graph of their own, `plan:onMain`, and nowhere
else. A plan has the same address there as in the plans that are checked, so a rule compares the two:
`GRAPH plan:onMain { ?plan plan:title ?was }`. A shape, and a query that does not name that graph, sees nothing of it.
A query that names a graph which `planning.ttl` does not declare as an `sd:Graph` is refused. Inside `GRAPH` there are
the plans of main, with the marks and the derived relations of them, and the lists of main, and not the ontology or the
places: what is asked of those stands outside.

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

In a case, main held nothing until a change says `"mainHeldThis": true`. It then held the plans and the lists as the changes
before that one leave them, and the changes after it are today's.

## Writing a case

A case says only what it changes in the base set, and a block that several cases of a file share stands once, at the
head of that file, under a name in plain words that says what the block does:

- `texts` holds texts. A change names one in its `from`, `to` or `text`, as `{{shelf agreed}}`.
- `steps` holds rows of changes. A case names one among its changes, as `{ "do": "the book is written out" }`.

A repair restores what was delivered before, and nothing of the base set has been. So `cases/plans-that-ended/` holds a
strategic plan that is done, with its work. A case that names one of its files or ids, such as `{yard-c}`, its
criterion, has those plans too, on main as well as today. No other case has them.

A name with one curly bracket on each side, such as `{shelf}`, is that of an id in `cases/ground.json`. A name that the
file does not have is refused, and so are a block that no case uses and a text that names another. When a block is
wanted for the second time, move it to the head of the file. `cases/rules/agreed.json` is written so, with each
change on a line of its own.

## Running the cases

The time of every case is the `now` of `cases/ground.json`. It is far ahead, so that the ids that a case makes up are of a
time that is past.

`pnpm planning-ontology:check` runs every case, as CI does. While you work on some of the rules, run theirs alone:

```sh
pnpm --filter @oaknational/agent-tools validate-planning-ontology --family order
pnpm --filter @oaknational/agent-tools validate-planning-ontology --rule wait-cycle
```

Each may be given more than once, and both together. A name that is no rule's or no family's is an error.

## Joining two lanes

Take either `version.ttl`, since both lanes have stamped it and it holds nothing else.
Then stamp again, with `pnpm agent-tools:plans --stamp-ontology`.
