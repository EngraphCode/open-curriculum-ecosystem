# The planning ontology

## Writing a plan

**First, look for a vision.** Every plan leads up to the vision of its repository, so as long as there is no
`.agent/plans/tiers/planning-vision.ttl` in it, the check refuses the repository, and no other plan in it passes.
So where there is none, first ask the owner for a vision: it stands only once they have agreed to it. Work that cannot
wait for that goes in [an older node](../../skills/planning/plan/references/older-plans.md), which does not make the
check pass.

You need nothing else on this page to write a plan. A plan is one file, and a program checks it.
The file is Turtle, and its name ends in `.ttl`. A plan in Markdown is refused, as `plan-not-turtle`. The templates below are
still pages: they say what each field and each section of a plan holds.

1. **Choose the level, and read its template.** Write the plan as Turtle in the folder of that level, under a file name of
   your own that ends in `.ttl`. The folders lie in the folder of plans of your repository, which is
   `.agent/plans/tiers/` here.

   | Level          | What it is                                    | Template                                                                   | Where the plan goes         |
   | -------------- | --------------------------------------------- | -------------------------------------------------------------------------- | --------------------------- |
   | Vision         | What the repository is for                    | [`vision.md.template`](../../skills/planning/plan/assets/vision.md.template)                 | `planning-vision.ttl`       |
   | Initiative     | A change that is wanted, and for whom         | [`initiative.md.template`](../../skills/planning/plan/assets/initiative.md.template)         | `initiatives/<name>.ttl`    |
   | Strategic plan | One bet on how to bring that change about     | [`strategic-plan.md.template`](../../skills/planning/plan/assets/strategic-plan.md.template) | `strategic-plans/<name>.ttl`|
   | Delivery plan  | One result that people can use, and its jobs  | [`delivery-plan.md.template`](../../skills/planning/plan/assets/delivery-plan.md.template)   | `delivery-plans/<name>.ttl` |
   | Work plan      | One job of a few minutes for an agent         | [`work-plan.md.template`](../../skills/planning/plan/assets/work-plan.md.template)           | `work-plans/<name>.ttl`     |
   | Job card       | A small piece of a job that leaves no choices | [`job-card.md.template`](../../skills/planning/plan/assets/job-card.md.template)             | `job-cards/<name>.ttl`      |

2. **Fill it in** as the comments of the template say. Each plan names the one above it by its `id`. Where
   you write plans that name each other, get their ids first: `pnpm agent-tools:plans --ids 5` prints five.
3. **Stamp it:** `pnpm agent-tools:plans --stamp` writes the version. Do this after each change.
   It also writes, for a job card, whose id is its version, the address of the card. Take every other id
   from `--ids`.
4. **Check it:** `pnpm agent-tools:plans` names each thing that is wrong, and how to mend it. With nothing wrong, it
   prints which work is ready.

The commands are run from the root of this repository, and need `pnpm agent-tools:build` first, and again after a pull.
After a pull that changes the packages below it, run `pnpm turbo run build --filter=@oaknational/agent-tools...`
instead, since `pnpm agent-tools:build` builds only its own workspace.
For the plans of another repository, add `--root <its name>=<whole path of its folder of plans>` to both.

**A new repository first needs three things,** before the first stamp: a git checkout, as `git init -b main` makes; the
list of the repositories that its plans are read with, in `.agent/plans/repositories.json`, which for a repository by
itself is `{ "read_with": ["<its name>"] }`; and a first commit on `main`
with that list in it, since the check compares the plans with those of main. While it has no remote, add
`--against main` to the check.

## What the ontology holds

The six levels of plan, the goals that stand above them, what each holds, how they relate, and every rule that a
program holds them to. To change anything here, follow
[changing the framework](../../skills/planning/plan/references/changing-the-framework.md).

| File or folder       | What it holds                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `planning.ttl`       | The terms, in OWL: classes, properties, listed values and sizes                                     |
| `borrowed-terms.ttl` | Every term of another vocabulary that a query or a shape may name, with its reason                  |
| `states-meant.ttl`   | The states that a shape, an answer or a relation means by name, and why                             |
| `context.jsonld`     | The word that an author types for each term                                                         |
| `shapes/`            | The rules that are shapes, in SHACL, a file for each level, and what is said of each                |
| `queries/rules/`     | The rules that are queries, in SPARQL, a file for each rule                                         |
| `queries/relations/` | The relations that are derived before the rules run, a `CONSTRUCT` for each                         |
| `rules/`             | What each rule of `queries/rules/` calculates, a file for each family                               |
| `queries/answers/`   | The queries that the command prints the answers of                                                  |
| `themes.ttl`         | The themes of this repository                                                                       |
| `version.ttl`        | The version, of the text of every file above but the answers and the themes                         |
| `cases/`             | For each rule, sets of plans that it refuses, or for which it asks for a review, and near twins that pass. In `made-up-project/`, a whole example to read, from a vision to a job card, which no rule's cases use. Two things there are laid out as cases are: in a repository, an ended plan stays in its folder, and requests stand in the register, not in pages. |

All that a plan names, and each term, rule, shape and theme that the ontology names, has a UUIDv7, and the rule
`ontology-ids` refuses one of the ontology's without it. A term borrowed from another vocabulary keeps its own name, and a note on an
axiom is no entity, so neither has one. What the program works out in a run, such as a place, a fault or a mark, is a
result, and has none.

## The families of rules

Each rule that is a query is in one family: what is said of it is in `rules/<family>.ttl`, and its
cases are in `cases/rules/<family>.json`. The rules that are shapes are in a family too, which has the name of their
file in `shapes/`, and the faults that stop a page from being read are in the family `reading`. A rule whose cases are
in the file of another family is refused by name.

**A rule refuses, or it asks for a review.** Its severity says which, in its query and in what is said of it: `sh:Violation` is an
error, and `sh:Warning` is printed under "To review" and changes no exit code. The nine rules of `caps` that hold a count
of plans against a number of our own ask: a passed number is a reason to look at the plans as a whole, and stops nothing.
Every other rule refuses, `cap-appetite`, `appetite-raised`, `cap-yielded`, `yielded-with-a-place-free`, `new-work-while-yielded`
and `over-size` among them.

**One folder of old plans is passed over,** in every repository: the Markdown in `records/non-compliant-plans/`. No list can name another.
A plan in Turtle there is read, and refused for its place. One that `main` has as Turtle and that went there is not let off.
The templates and the plans of the cases are no plans of a repository, and are known by their endings, `.md.template` and
`.md.case`. A plan ends in `.ttl`, and a page in Markdown in `.md`, so neither is read as one. In the folder of plans a file with any other ending
is refused, so a plan cannot be hidden there by its name. A case names a page without `.case`.

**A plan that is a Markdown page is refused,** wherever it lies, by the one error `plan-not-turtle`, before any rule is run. The
templates and the cases are still pages, and the rules are told the path of a case's page with the ending `.ttl`.

The families of the rules that are queries:

| Family         | What its rules speak of                                              |
| -------------- | -------------------------------------------------------------------- |
| `agreed`       | What an agreement covers, and what needs one                         |
| `as-written`   | What a file of Turtle may say, and in what form, in place of the reader of pages |
| `caps`         | How many there are, and how long a page may be                       |
| `delivery`     | The stages, the pull requests and the checkpoints of a delivery plan |
| `ends`         | What holds of a plan when it ends, and from then on                  |
| `fields`       | What one plan says: its level, its values, its proofs and its page   |
| `goals`        | What a set of goals says as a whole, and beside other sets and main  |
| `ids`          | Ids and versions                                                     |
| `links`        | What a plan serves, up to the vision, and what it belongs to         |
| `ontology`     | The ontology itself                                                  |
| `main`         | What has to stay on the main branch, and as it is there              |
| `order`        | What comes before what: waits and places in an order                 |
| `paths`        | The files that a plan names, and where the plan itself is            |
| `repositories` | Which repositories a run reads together                              |
| `prose`        | Whether the prose of a plan in Turtle stands in entries              |
| `requests`     | What one request says of another                                     |
| `states`       | The state of a plan beside the one it had, and those around it       |
| `upkeep`       | What a repair restores, and when it may start                        |
| `writes`       | What two plans change, and how they are related                      |

A new file in `rules/` makes a new family, and is read with no other change.

**What a file says stands by itself in `plan:asWritten`.** Each statement of a plan in Turtle is there as it is written, and
nothing that the program works out, so a rule can refuse an id of a wrong form, a day that there is not, or a property with
`plan:writtenByProgram`, which only the program may say. The command still judges a plan by way of its page, whose reader
refuses the same faults, and leaves that graph empty. So the cases of `as-written` have `"inTurtle": true`: their plans are
written as Turtle, and each rule is held to what it finds there by itself.

**Faults that no graph can hold.** The reader of pages refuses these too, and no rule can, since none is left once a file is
read as Turtle: no front matter, or a second one; front matter that YAML cannot read, or reads as less than was typed; a
number such as `08`, which YAML may take for a text and Turtle reads as 8; and a comment in the front matter, of which a
reader of Turtle keeps nothing.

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
No initiative, strategic plan or delivery plan ends in the change that brings it in. A work plan and a job card may.

## A plan whose work is paused

`plan:hasPause`, which an author types as `paused`, says of a strategic plan or a delivery plan that its work is paused,
with `plan:pausedOn`, the day from which it is paused, and the `plan:path` of the record that paused it. It is no state,
and lets nothing off: no rule on states and no limit reads it, and the plan counts by its `state` as before. An agreement
does not cover it. It is taken out when the work goes on, and when the plan ends.

In a plan in Turtle, with a new id for the pause from `--ids`:

```turtle
@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

:01900000-0000-7000-8000-000000000001 p:hasPause :01900000-0000-7000-8000-000000000002 .

:01900000-0000-7000-8000-000000000002
  p:pausedOn "2026-01-09"^^xsd:date ;
  p:path "example/docs/guide.md" .
```

## From when a property stays

For each property of a plan, a criterion or a proof, and for the `request` of an entry of `requests`, a `plan:Staying`
in `planning.ttl` says from when it stays as the main branch has it, with the reason:

| Moment             | It is compared                                                                 |
| ------------------ | ------------------------------------------------------------------------------ |
| `plan:always`      | From when the main branch has it                                               |
| `plan:onceStarted` | Where the main branch has the plan as started, also where it is opened again   |
| `plan:onceEnded`   | Where the plan has ended with what it promised, both there and here            |
| `plan:never`       | Not by this. The reason names another rule where one holds it to something     |

The one rule `stays-as-main-has-it` compares them all, and its message says the `plan:whenLate` of the line. Of a link it
compares where the link leads, and not its `id`. Where the line says `plan:growsUntilEnded`, something may be added until
the plan ends, and nothing taken away. A work plan that is opened again is `reopened`, which counts as started, so what
stays once it has started stays then too. Where the line says `plan:followsFile`, the path may be another once the file is
no longer where the main branch has it. The rule `ontology-stays` refuses a property that has no line, so whoever
adds one decides. A line that is not for every class that has the property names its classes with `plan:ofHolder`. Write no
rule for one property that stays: change its line.

Three things are no matter of one property and one moment, and have a rule of their own. `accepted-stays` holds a plan, in
the change that ends it, to the criteria that the main branch has. `not-agreed` asks for an agreement to new work, in
whatever state it is, stopped too, and not to upkeep. Work that the main branch has as new work does not become upkeep by another `kind`.
`started-left-main` keeps the plan itself.

## The goals above the plans

A `plan:GoalSet` holds the goals that work is checked against. It is no level of plan, and no plan has a field of its
terms: a goal names the plan that carries it, and the plan says nothing of the goal. A file of goals is Turtle, holds one
set, and gives each part an address of its own and its class.

- **What a goal says** stands in statements, each with its place: `plan:hasGoalStatement` for what it wants, and
  `plan:metWhen` for what shows that it is met. Joined in their order with one space between them, they are the text
  that was agreed, to the letter.
- **A signature** says as whom it is given, by whom, when, and which goals it covers. The human engineer's covers them
  all, and alone puts the set in force, from its own time. The Lead Coordinator's may cover some, with an objection.
- **The mark of the signed text,** `plan:signedMark`, is of the goals that the signature covers. The program works out that
  of the present text, and `goal-signed-text` compares the two. Which plans carry a goal, and its acceptance, are in no
  mark, so they change with no new signature.
- **A goal that no plan carries** has no `plan:carriedBy`. A plan that carries only a part says so in `plan:carriesInPart`.
- **A goal, or a whole set, ends** by a `plan:GoalAcceptance` of the human engineer, or when a later set replaces it.

**Where the files stand:** in a folder `goals/` beside the folders of the levels, one file for each set, named by its day,
such as `2026-12-30.ttl`. A second set of one day has a letter as well: `2026-12-30-b.ttl`. A repository with no such folder has
no goals, which is no fault. The plans command reads and checks the files with the plans. To write one, take its ids from
`pnpm agent-tools:plans --ids <number>`, give each signature `plan:signedMark "new"`, and run `--stamp`, which writes the mark.

**The set in force** is worked out, and no file says it: the human engineer signed it, no signed set replaces it, and it is
not accepted as complete. `goal-sets-in-force` refuses two such sets, so it is the newest. Another program finds it by
`queries/answers/goals-in-force.rq`, and the command prints its goals. A set that is replaced or complete keeps its file.
`goal-agreement-stays` holds each set, the signature of the human engineer and each acceptance to what the main branch has. The
goals of that branch are compared only in the folder of plans that the check is given today. If that folder moves, its signed
goals are not compared, and that is for a reviewer to see.

**Each part has one place.** `goal-part-held-once` refuses a goal, a statement, a carrier, a signature or an acceptance that
two things hold, so one acceptance ends one goal or one set. `goal-accepted-after-signed` refuses an acceptance that is
dated before the human engineer signed the set, so a set with an acceptance is not signed again. Each time gives its zone.

## Comparing two texts of a plan

Each plan, record and part has a `plan:MarkOfPart` beside it, with its `plan:textMark`. It is worked out from what is
stated and not from how the file is typed, in one way for today and for `plan:onMain`, so a rule finds what changed by
comparing the two. The version of a plan carries its text mark, and an agreement carries a `plan:agreementMark`,
which is of all but the `state`, the `requests` and the `paused`. The mark of a delivery plan carries a `plan:outlineMark` too, which no rule reads.
`--stamp` writes both.

A term is in a mark by its two names: the word that an author types for it, and its own name, which is what follows the
last `#` or `/` of its address. The rest of the address is not. So the ontology can move to another address, whole or in part, and every agreement stands. **A
renamed term, a renamed heading, or a word that is given to another term ends every agreement to a plan that has it,**
but for the state, the requests, the pause, the version and the agreement itself, which it does not cover. The human engineer is
then asked again. The context gives each word its whole address, and each address one word, or it is refused. The
sections of a page count in no order. What a changed definition does to an agreed plan is not in its mark, so whoever
reviews the change to the ontology looks for that.

The program that runs the cases stamps each plan that a case changes, so a case says only what it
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

A relation leads from one plan to another, so a query that follows any property at all from a plan, as `?plan ?any ?part`,
finds other plans among its parts. For the parts alone, ask for a property that is under `plan:holds`:
`?any rdfs:subPropertyOf plan:holds`.

A relation that finds nothing breaks no rule, so each relation has cases of its own, in `cases/relations.json`: sets of
plans, with statements that it has to make of them (`makes`) and that it may not (`makesNot`), each as
`{name} property {name}`, by the names of the ids in `cases/ground.json`. A statement that the relation could never make,
of an id that is not there or of a property that it does not make, is refused, since a twin that says one always passes.
So is a set that breaks a rule.
`pnpm agent-tools:plans:parts --relation <name>` names each part of it that no set misses. The `plans` command prints how
many facts each relation made.

## What must end before what

`plan:mustEndBefore` reads from the earlier plan to the later: `?earlier plan:mustEndBefore ?later` says that the first
has to end before the second can start. It is derived once, by `queries/relations/must-end-before.rq`, from four things:

- what a plan names in `waits_for`, and in the `measured_by` of a decision, which is a wait with no `waits_for` written;
- a wait of a delivery plan, which holds for each work plan under it and its job cards;
- a wait for a delivery plan, which is one for each of its work plans too;
- the stages: each job of a stage waits for every job of the stages before it.

It is one step. A query that asks for all that must end first follows it on, as `plan:mustEndBefore+`. Nothing leads to a
plan that was dropped, since it never starts, so a chain ends there. A plan of any repository in the run is in it.

It does not say:

- **what meets it.** A wait is met by `done` alone, and the boundary between two stages by a job that was stopped too.
  `starts-too-early` holds this for each plan that has started or is done, also where `main` has it so already;
- **whether a plan is named, or follows from its delivery plan or a stage.** `waits-for-dropped` and
  `one-relation-each` ask for what is named, so they read `waits_for` and `measured_by` themselves;
- **the order by `place`** of delivery plans, or of the pull requests of one stage. `wait-cycle` compares it with both.
  `written-out-of-turn` holds the turn of delivery plans.

## Comparing two places

Each path that a plan names is a `plan:Place`, with its `plan:placeName` as it is typed. To ask whether two paths lead to
one place, or one into the other, compare their `plan:placeKey`: a folder has the same key with its slash and without it,
and so has a path in another letter case. The key of what lies in a folder starts with the key of the folder.
`plan:foundAs` says that the place is there, in the letter case that it is typed in. `plan:fileOf` leads to the plan whose
own file the place is. Never compare a place with `plan:filePath`, which starts at the folder of plans, while a place
starts at the name of the repository. What is wrong with a path is said by
the program, as a `plan:PlaceFault`, and refused by the one rule `path-form`, so no shape has a pattern for a path. A rule
that looks for the place passes over a path that is wrong, so that a person is told the cause alone.

## A plan names only plans that are in the folder of plans

`plan-not-in-folder` refuses a field of any plan, also of one that has ended, that leads to a plan which is not in the
folder of plans of a repository that is read. It looks at each `path`, `runs`, `script` and `writes`, at each link to a
plan or to a criterion, and at the addresses in a wait that an entry tells, and its message says the field and where it leads.

- **By a path,** a plan is known to lie elsewhere where the place holds a plan that was not read, in whichever folder and of whichever
  repository whose files are looked in, which the program says as `plan:holdsPlanNotRead`; where the path leads into a folder of
  `.agent/plans/` that is not the folder of plans; or where it leads to a plan that was read from another place. So a file that is gone is
  refused too, and so is a page in such a folder that is no plan. A file at the top of `.agent/plans/`, such as its README, is let pass.
- **By an `id`,** a link to a plan that was not read is refused before the rules run, as `links-nowhere`. This rule refuses a
  link to a plan that was read from elsewhere, and an `id` in `plan:firstThing` or `plan:thenThing` that nothing has.

`plan:readsPlansIn` says which folders of plans were read, in the form of a `plan:placeKey`. What the rule does not see is
a plan that is only spoken of in the words of an entry, or in a command.

## Who gains, when, and what they can then do

A plan of any of the six levels says why, who, when, impact and value in the text of its page, and in no field. So does the first vision of a new repository. `plan:why` and `plan:impact`
are the texts under `## Why` and `## Impact`. Under `## Who gains` the program reads each entry as a `plan:Gain`, which the plan
has by `plan:hasGain`, today and in `plan:onMain`. A gain has its `plan:who`, `plan:when` and `plan:value`, and one of `plan:happened` and `plan:notYet`.

A part that is missing is left out of the gain, and one that stands twice is given twice, so that a shape can say which. A text that shows its reader nothing,
such as `&nbsp;` or a picture alone, is given empty, as that of a section is. Each line
that belongs to no entry is a `plan:gainNotRead` of the plan, and `plan-gain-not-read` refuses and quotes it: prose, a list of another form, a block of code, or a part out of
its order. The address of a gain that is read from a page ends in its place there, so a message that says `gain/2` speaks of the second entry.

A plan in Turtle may hold its gains as data, in place of the text of `plan:whoGains`. The plan has each by `plan:hasGain`. Each is a `plan:Gain` with an address of
its own, which it keeps in the graph, today and in `plan:onMain`, and a `plan:place` from 1, which orders them and is not passed on. Its texts may stand in entries, by `plan:entryOf` the gain.
The program makes the entries of the page from them, one line for each text, so the rules and the marks are the same for both forms. It refuses a file
that has both forms, a gain that no plan has or that two have, places in no one order, and a text that would be read as something else on a page, such as one with a line break.

Each level asks for its why, for its impact, and for an entry under `Who gains`, of every plan, in whatever state, and also where the main branch has it without them.
`section-who-gains` of each level counts the entries, so a page with no such heading, with nothing under it, or with a text of another form there is told once what an entry looks like. `plan-gain-not-read` quotes the lines beside an entry that is read. A repair is held by its level as any other plan is.

Why is asked in the words of the level. `plan-why` asks it of a delivery plan, a work plan and a job card. An initiative and a strategic plan last longer, so theirs ask what goes on for as long as nothing changes. That of a vision asks what people would have to live with, or go without, if nobody worked on the repository, since a vision may take up a chance and mend no fault. Its answer also stays true once much is done.

`five-not-answered` refuses a text that holds the place of an answer. It reads the words of the form from the messages of the shapes, so a message that shows the form
keeps its spelling: `` `- **When:** the situation in which they need it` ``, or a sentence that opens with ``Under `## Why`, write``. A case goes red when the words can no longer be found.
Its list of words and phrases is matched over the whole text: `TBD, TODO`, `Not known yet.` and `See the plan above.` are refused, and one word that is not on the list lets a text pass. A number is such a word.

`five-say-five` compares the five with each other, and `five-say-other-text` compares each of them, and `Happened` and `Not yet`, with the title, with the paragraph under it, with the `text` and the `shows` of each criterion, and with `The vision`, `Outcome`, `Intent` or `Job`. All three leave out the words `Our own reading:` that open a text, and judge what follows. `five-not-answered` reads the `text` and the `shows` of each criterion too.

## The entries of a plan's prose

`planning.ttl` declares how the prose of a plan is held as data, one statement at a time. `context.jsonld` has no word
for these terms, so they are for Turtle alone.

| Class             | What it holds                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `plan:Entry`      | One smallest statement, to the letter, in `plan:text`                                       |
| `plan:ToldWait`   | A wait that an entry tells: what comes first, what comes after, and what of it is held back |
| `plan:ToldNoWait` | What an entry tells of two things where one does not wait for the other                     |
| `plan:ListOrder`  | What the order of a list of the plan's own parts says, such as that of its criteria         |

An entry says in which field of which plan or part it stands, by `plan:ofField` and `plan:entryOf`, and its
`plan:place` among the entries of that field. `plan:layoutBefore` is the layout before it, and `plan:layoutAfter` what stands
after the last entry of the field. `plan:readAs` says what it does in the plan, by a `plan:EntryKind`.

An entry leads to each wait by `plan:tellsWait`, and to each `plan:ToldNoWait` by `plan:tellsNoWait`. Both name their two things
by `plan:firstThing` and `plan:thenThing`: in the one `thenThing` waits for `firstThing`, and in the other it does not. A
`plan:ToldNoWait` has no `plan:holdsBack`. It is no `plan:ToldWait`, so a query for waits does not find it. `plan:orderUndecided`
is true on an entry that speaks of an order which nobody has decided yet, and is left out of every other.

Each of the two things is the address of a thing, which may be the plan itself, or a `plan:WaitEnd` where it is no id.
A step or a part that has an address of its own, such as a criterion, is that address too, where it is known which one it
is. Where nobody has said which one, it is `plan:withinPlan`.
None is left out, and what is held back is `plan:cannotTell` where that is not clear. The ends of a wait are:

| End                 | The thing is                                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plan:withinPlan`   | A step, a part, a goal or a moment of a plan or a job card that has an id, where the thing has no address of its own, or nobody has said which one it is |
| `plan:outsideEvent` | An event or a state outside all plans, which somebody could see has happened or holds                                                                    |
| `plan:ownersYes`    | The human engineer's yes, signature, answer or order                                                                                                     |
| `plan:unnamed`      | Something that nobody can name                                                                                                                           |
| `plan:cannotTell`   | Not clear, nor is it clear in which plan or job card it lies                                                                                             |

An act of the human engineer that is no yes, signature, answer or order, such as reading a page, is a `plan:outsideEvent`.

Beside `plan:withinPlan` the wait itself has the id of that plan or job card, once: by `plan:firstWithin` for
`plan:firstThing`, and by `plan:thenWithin` for `plan:thenThing`. So a query can follow a wait from plan to plan.
A wait inside one plan names the same plan at both ends, so a query for chains between plans has to leave such a wait out.

The rule `told-within-plan` refuses the value with no id, an id beside any other value, and an address that is no plan
or job card that the check reads, such as that of a criterion. A plan of another repository is read only where the check is
given that repository as a root.

`told-end-declared` refuses a `plan:firstThing` or a `plan:thenThing` in the namespace of the ontology, `planning#`, that is
no declared `plan:WaitEnd`, such as a misspelt one. An id that nothing has is refused by `plan-not-in-folder`.

`plan:orderMeans` and `plan:inOrder` say what the order of a list means, and whether its items stand in it. Of a list in
the prose the entry says it that leads in to the list, or the first item where nothing does. Of a list of parts a
`plan:ListOrder` says it.

`shapes/entry.ttl` asks of an entry its text, its field, whose field it is and its place, of a wait its two things and
what it holds back, and of a `plan:ToldNoWait` its two things. Where a thing of either is `plan:withinPlan`, it asks for
the id of that plan or job card. Of all four classes it asks that their values are of the right kind. Whatever else is
missing is let pass. One passing case reads an entry as all 19 kinds, each a `plan:EntryKind`, so it fails if one of them
is no longer declared. And 19 cases each show that one kind is refused where the meaning of an order belongs.

**No field of a plan in Turtle holds a block of prose.** `plan:isProse` says in `planning.ttl` of each field whose value is a
text whether it is prose. `ontology-prose` refuses a field of a plan, a part or a gain that does not say it, so a new one
cannot be forgotten. Three rules hold the plans to it:

- `prose-not-in-entries` refuses a text in a field of prose with no entry beside it, also a text of one sentence. The
  text of `plan:whoGains` becomes gains, whose `when`, `value`, `happened` and `notYet` are prose, and whose `who` is a name.
  A gain may have any address, also the one that the program would make, such as `<plan>/gain/1`. If no gain of the plan has an entry, `plan:whoGains` is refused, once for all of them.
- `entry-holds-more` refuses an entry whose own text has a paragraph break, a heading beside a text, a list, a line that is a rule, two rows of a table, or its line of dashes, also inside a quotation.
  The same forms are refused in a name, which needs no entry:
  each field that `plan:isProse` says is no prose, such as `plan:title`, `plan:who` and `plan:question`. Its query lists those that are left out: paths, commands, scripts, and what the program works out.
  One row of a table is one entry, the head row too, since a cell alone says nothing. The line breaks between the rows and the line of
  dashes stand in the layout. An entry that is one block of code, and nothing else, is let pass.
  A block of code inside a quotation is refused if it has an empty line in it. A heading alone is let pass, but not
  where its text begins or ends with a line break, since the break belongs in the layout. A line is taken for a heading only where a space
  or a tab follows its one to six `#` signs. Such a line in a block of code beside a text, or in a quoted block of code, is refused too. A heading
  marked by a line of one or two signs under it (`X\n--`) is not seen. Three or more (`X\n---`, `X\n===`) are refused as a line that is a rule.
- `layout-holds-words` refuses a layout with more in it than space, line breaks, bars, lines of dashes, and the marks of a heading, a quotation, a task and a
  list, with its numbers.

These things pass, and only a reader can see them: two statements in one paragraph or one sentence, a quotation beside a text with no empty line between them, and prose that is dressed as code.
Every plan of a repository is Turtle, and these rules look at it. The plans of the cases are pages, and a page has no word for an entry,
so nothing in them is looked at but where a case writes entries itself. A record or a request is no plan, and is not looked at.

## Which files a job card speaks of

A command and the words of a step are text, and a query cannot tell a path in them. So the program reads each word that may be one, as a
`plan:SaidWord`: `plan:saidBy` is the step or the proof, `plan:saidIn` the field, `plan:saidText` the word, and `plan:mayMean` each
`plan:placeKey` that it could have, with the name of the card's own repository before it or as it stands. `plan:isPath` is true
where the word is written as a path is: in a command, one with a slash and no quotes, which after an option must also end as a file does; in a step, one between backticks. Where
what stands between backticks holds a space, it is read as a command, and a word of it counts only where it also ends as a file does, since it may be prose.
`path-not-named` asks about those alone. The rules that look for a file in a command, `command-runs-script` and `proofs-cover-writes`,
take every word.

An empty list gives no statement, so `writes: []` could not be told from a field left out. For the field that may be empty the program says
`plan:leftEmpty`, which nobody types.

A fact of the program for which `planning.ttl` has no term stops the run, since no rule could ask for it.

## Which repositories are read together

`.agent/plans/repositories.json` of a repository names in `read_with` each repository with whose plans its own are read,
itself among them. A repository that names itself alone is read by itself: its limits are counted in it alone, and the
print says so. A public repository does this where it may not name a private one. The private one names both, and there
the limits are counted over the two. A run of more than one repository is refused where no list, today's or that of the
main branch, ties one of them to another, since every limit would count its plans too.

A plan may yield its live place to upkeep in another repository, which a run that reads one repository alone cannot see.
So `cap-yielded` and `yielded-with-a-place-free` refuse only in a run that reads more than one, and a run that reads one
says so of each plan that has yielded. The print names each plan that has yielded in a run over several too, since no
rule can tell which of the live plans should have yielded.

Each list is a `plan:RepositoryList`, with a `plan:listOf`, and a `plan:readWith` for each name, today and in `plan:onMain`. A name leaves a list in a run that still reads that repository, and finds no
plan under way in it, nor on its main branch: a plan that ends there is merged first. An initiative that is inactive there is not under way, so
the name may go, and the limit on inactive initiatives is then counted without it. The `--root` for it goes in a later change, once the list on main no longer names it.

A plan links only to what is in a repository that its own list names, since who checks that repository by itself finds
nothing at the end of any other link. No list names a folder that is not read.

## Where the requests are read from

`.agent/plans/repositories.json` of a repository may name in `register_of_requests` the file in which the requests stand
that plans answer, by its path from the top of the repository. The file is JSON, with a list `requirements`. Of each
request there the command reads its `id`; its `wordings`, each with an `id`, the time in `at` and the `words`; its
`state`; and, where the state is `replaced`, the id of the later request in `replacedBy`. Each stands in the graph as a
`plan:Request`. Where `at` is a day with no time, it is the day in UTC. The graph holds it as `plan:saidOn`, and no time
is made up. One that was replaced is `settled` there, and has its `plan:replacedBy`. What else the file holds is not
read. A register that is named and is not there, or cannot be read, stops the run.

A public repository names no register where the requests are private. Its plans still name a request by its `id`. The
program says as `plan:readsRequestsOf` of which repositories the register was read. Where one was, a plan that names a
request which is in none is refused. Where none was, the print gives each `id` that could not be looked up, with its plan.

The print says how many requests each register holds, and first how many of the open ones no plan that was read names, or
only plans that were stopped or retired, also where a plan breaks a rule. A decision record counts as a plan here. That
one names a request does not say that it does all of it, and a plan may do one that it does not name. A plan in
`records/non-compliant-plans/` is not read, so the print names that folder under the requests, as "Folders of plans not
read here".

## What main held

The plans of the main branch, and its list of repositories, stand in a graph of their own, `plan:onMain`, and nowhere
else. A plan has the same address there as in the plans that are checked, so a rule compares the two:
`GRAPH plan:onMain { ?plan plan:title ?was }`. A shape, and a query that does not name that graph, sees nothing of it.
A query that names a graph which `planning.ttl` does not declare as an `sd:Graph` is refused. Inside `GRAPH` there are
the plans of main, with the marks and the derived relations of them, and the lists of main, and not the ontology or the
places: what is asked of those stands outside.

A plan is read there as a page or as Turtle, as today's are. One that was the one and is now the other, at the same path but
for the ending, counts as moved. A Turtle file there that cannot be read stops the run, by the name `unreadable-on-main`.

A plan there may have a field or a heading that no plan has today. What of it cannot be read is left out, and is said of the plan:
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

In a case, the plans lie at the top of their repository, until a change such as
`{ "plansOf": "example", "lieIn": ".agent/plans/tiers/" }` puts them in the folder that a real repository has.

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

`at` names the places where the rule refuses, and `asksAt` those where it asks for a review. What other rules find in the
same set stands in `also` and in `alsoAsks`. So a rule that goes back to refusing is seen.

Each is compared by its rule and its place alone. Where a part of the rule is there for what the message says, `says`
gives for a place the message of the rule there, word for word. The program that takes out parts compares it too.

## Speaking of the human engineer

These texts are public, so none speaks of the human engineer as a man, as a woman or as one known person. Write "the human
engineer", "they" or "the agreement". `pnpm --filter @oaknational/agent-tools validate-planning-reference`, which CI runs,
refuses a pronoun of one person, in a comment or inside a name in camel case too. It reads every file here but the cases,
the pages of the plan skill but its evals, and the program in `agent-tools/src/plans/`. It reads no plan, which may quote
somebody.

## Running the cases

The time of every case is the `now` of `cases/ground.json`. It is far ahead, so that the ids that a case makes up are of a
time that is past.

`pnpm planning-ontology:check` runs every case. CI runs every case too, in shares, each on a runner of its own. While you work on some of the rules, run theirs alone:

```sh
pnpm --filter @oaknational/agent-tools validate-planning-ontology --family order
pnpm --filter @oaknational/agent-tools validate-planning-ontology --rule wait-cycle
```

Each may be given more than once, and both together. A name that is no rule's or no family's is an error.

## Joining two lanes

Take either `version.ttl`, since both lanes have stamped it and it holds nothing else.
Then stamp again, with `pnpm agent-tools:plans --stamp-ontology`.
