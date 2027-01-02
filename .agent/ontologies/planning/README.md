# The planning ontology

## Writing a plan

**First, look for a vision.** Every plan leads up to the vision of its repository, so as long as there is no
`.agent/plans/tiers/planning-vision.ttl` in it, the check refuses the repository, and no other plan in it passes.
So where there is none, first ask the owner for a vision: it stands only once they have agreed to it. Every
other plan waits for it. A repair goes by [the page on upkeep](../../skills/planning/plan/references/upkeep.md).

You need nothing else on this page to write a plan. A plan is one file, and a program checks it.
The file is Turtle, and its name ends in `.ttl`. A plan in Markdown is refused, as `plan-not-turtle`. The templates below are
Turtle too: the plans of one small made-up project, one of each level, and every rule passes them. Comments in them say
what each thing that a plan holds is for.

1. **Choose the level, and start the plan** in the folder of that level, under a file name of your own that ends in
   `.ttl`: `pnpm agent-tools:plans --new <level> <file>` writes it from the template of the level, and prints what is
   missing. The level is `vision`, `initiative`, `strategic-plan`, `delivery-plan`, `work-plan` or `job-card`.
   The folders lie in the folder of plans of your repository, which is `.agent/plans/tiers/` here.

   | Level          | What it is                                    | Template                                                                                                                                             | Where the plan goes          |
   | -------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
   | Vision         | What the repository is for                    | [`planning-vision.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/planning-vision.ttl.template)                                  | `planning-vision.ttl`        |
   | Initiative     | A change that is wanted, and for whom         | [`something-close-by.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/initiatives/something-close-by.ttl.template)                | `initiatives/<name>.ttl`     |
   | Strategic plan | One bet on how to bring that change about     | [`evening-without-a-car.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/strategic-plans/evening-without-a-car.ttl.template)      | `strategic-plans/<name>.ttl` |
   | Delivery plan  | One result that people can use, and its jobs  | [`evening-without-a-car-1.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/delivery-plans/evening-without-a-car-1.ttl.template)   | `delivery-plans/<name>.ttl`  |
   | Work plan      | One job of a few minutes for an agent         | [`evening-without-a-car-1-01.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/work-plans/evening-without-a-car-1-01.ttl.template) | `work-plans/<name>.ttl`      |
   | Job card       | A small piece of a job that leaves no choices | [`stops-listed-twice.ttl.template`](../../skills/planning/plan/assets/minuteabouts/plans/job-cards/stops-listed-twice.ttl.template)                  | `job-cards/<name>.ttl`       |

2. **Fill it in:** put your words into each empty text, and put in what the print names. The comments in the template say
   what each thing is for. The new file has ids of its own. For a thing that you add, `pnpm agent-tools:plans --ids 1`
   prints one: use the same wherever the thing is named. Each plan names the one above it by its id.
3. **Stamp it:** `pnpm agent-tools:plans --stamp` writes the version. Do this after each change.
   It also writes, for a job card, whose id is made from all in it but its requests, the address of the card. Take every other id
   from `--ids`. It refuses a new file until the title is written, and the text of each decision, criterion and proof.
4. **Check it:** `pnpm agent-tools:plans` names each thing that is wrong, and how to mend it. With nothing wrong, it
   prints what is in progress, and which work plans wait for another or conflict with one.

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
| `context.jsonld`     | The short word for each term, which the messages and the pages of the cases use                     |
| `shapes/`            | The rules that are shapes, in SHACL, a file for each level, and what is said of each                |
| `queries/rules/`     | The rules that are queries, in SPARQL, a file for each rule                                         |
| `queries/relations/` | The relations that are derived before the rules run, a `CONSTRUCT` for each                         |
| `rules/`             | What each rule of `queries/rules/` calculates, a file for each family                               |
| `queries/answers/`   | The queries that the command prints the answers of                                                  |
| `themes.ttl`         | The themes of this repository                                                                       |
| `version.ttl`        | The version, of the text of every file above but the answers and the themes                         |
| `cases/`             | For each rule, sets of plans that it refuses, or for which it asks for a review, and near twins that pass. In `made-up-project/`, a whole example to read, from a vision to a job card, which no rule's cases use. Two things there are laid out as cases are: in a repository, an ended plan stays in its folder, and requests stand in the register, not in pages. |

All that a plan names, and each term, rule, shape and theme that the ontology names, has a UUIDv7. Of a plan, the fault `bad-id`
refuses the plan itself, a part of it, an entry, a wait, a `plan:ToldNoWait`, the order of a list and a gain without one. A
gain in `[ ]`, or with a name that begins with `_:`, is refused as `bad-plan`, since its page cannot be made. Of the
ontology, the rule `ontology-ids` does. A term borrowed from another vocabulary keeps its own name, and a note on an
axiom is no entity, so neither has one. What the program works out in a run, such as a place, a fault or a mark, is a
result, and has none.

## The families of rules

Each rule that is a query is in one family: what is said of it is in `rules/<family>.ttl`, and its
cases are in `cases/rules/<family>.json`. The rules that are shapes are in a family too, which has the name of their
file in `shapes/`, and the faults that stop a page from being read are in the family `reading`. A rule whose cases are
in the file of another family is refused by name.

**A rule refuses, or it asks for a review.** Its severity says which, in its query and in what is said of it: `sh:Violation` is an
error, and `sh:Warning` is printed under "To review" and changes no exit code. A rule that holds the
size or the number of things against a limit asks. The plan is not refused, and whoever goes past the limit stops the
work on it and steps back first, as `references/when-a-plan-meets-a-limit.md` of the skill `plan` says.
These are the rules of `caps`, but for `new-work-while-yielded`, which holds no number, and `goal-set-size`,
`strategic-plan-appetite-size`, `work-plan-estimate-size`, `job-card-estimate-size` and `delivery-plan-stages-size`.
Every other rule refuses. One of them holds a size too: `work-plan-under-twenty`, since a work plan of twenty minutes or
more is split. A constraint of shape is no limit, such as at least one criterion, or one `appetite` at most.

**A rule that looks past the links says so,** by `plan:judgesOver plan:everyPlan` in `rules/<family>.ttl`. What any other rule finds in
a plan is certain unless the plan itself, one that is linked with it or one above it cannot be read whole. One rule is known to
look past them without the mark, `goal-agreement-stays`, so what it finds can be wrong then. A rule that counts plans, follows
a chain of them, or looks for one that no link names, can be made wrong by any file. So nothing that it finds is certain while
there is a file that cannot be read whole. Give a rule the mark where a spoilt file that is out of reach makes it find what is
not so, and show that by a near twin with such a file. No rule finds one that lacks the mark.

**One folder of old plans is passed over,** in every repository: the Markdown in `records/non-compliant-plans/`. No list can name another.
A plan in Turtle there is read, and refused for its place. One that `main` has as Turtle and that went there is not let off.
The templates and the plans of the cases are no plans of a repository, and are known by their endings, `.ttl.template` and
`.md.case`. The command passes over both, so each has a check of its own: that of the templates, `validate-planning-reference`,
holds them to every rule as the plans of one project. A plan ends in `.ttl`, and a page in Markdown in `.md`, so neither is read as one. In the folder of plans a file with any other ending
is refused, so a plan cannot be hidden there by its name. A case names a page without `.case`.

**A plan that is a Markdown page is refused,** wherever it lies, by the one error `plan-not-turtle`, before any rule is run. In the
folder of plans, every page of Markdown is, whatever it is called. The cases are still pages, and the rules are told the
path of a case's page with the ending `.ttl`.

**So is a plan in another form of the same data,** which is a file whose name ends in `.nt`, `.nq`, `.trig`, `.n3`, `.jsonld`, `.rdf`
or `.owl`. In the folder of plans a file with such an ending is refused unread, as `stray-file`. Outside it, each of these is parsed
and judged by what it says, and so is each file of Turtle, wherever it lies, however it writes its addresses. One that cannot be
read is refused, since nobody can tell whether it holds a plan: as `bad-turtle` where it is Turtle, and else as `form-not-read`.
No program here reads `.rdf` and `.owl`. Outside the folder of plans a file with any other ending, such as `.json` or `.turtle`,
is not looked into.

The families of the rules that are queries:

| Family         | What its rules speak of                                              |
| -------------- | -------------------------------------------------------------------- |
| `agreed`       | What an agreement covers, and what needs one                         |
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
Where the main branch has a plan with no `state`, or with one that its level does not have, the plan is asked as a new one. So a
wrong state can be put right, and may take two changes: no plan goes from one straight to an end that a new plan may not have.
No initiative, strategic plan or delivery plan ends in the change that brings it in. A work plan and a job card may.

## A plan whose work is paused

`plan:hasPause` says of a strategic plan or a delivery plan that its work is paused,
with `plan:pausedOn`, the day from which it is paused, and the `plan:path` of the record that paused it. It is no state,
and lets nothing off: no rule on states and no limit reads it, and the plan counts by its `plan:state` as before. An agreement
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

For each property of a plan, a criterion or a proof, and for the `plan:toRequest` of each `plan:answersRequest`, a `plan:Staying`
in `planning.ttl` says from when it stays as the main branch has it, with the reason:

| Moment             | It is compared                                                                 |
| ------------------ | ------------------------------------------------------------------------------ |
| `plan:always`      | From when the main branch has it                                               |
| `plan:onceStarted` | Where the main branch has the plan as started, also where it is opened again   |
| `plan:onceEnded`   | Where the plan has ended, stopped ones too, both there and here                |
| `plan:never`       | Not by this. The reason names another rule where one holds it to something     |

The one rule `stays-as-main-has-it` compares them all, and its message says the `plan:whenLate` of the line. Of a link it
compares where the link leads, and not its id. Where the line says `plan:growsUntilEnded`, something may be added until
the plan ends, and nothing taken away. A work plan that is opened again is `reopened`, which counts as started, so what
stays once it has started stays then too. The path of a file that proved a plan stays when the file moves or goes, and
`at_commit` beside it says where it was. The rule `ontology-stays` refuses a property that has no line, so whoever
adds one decides. A line that is not for every class that has the property names its classes with `plan:ofHolder`. Write no
rule for one property that stays: change its line.

Three things are no matter of one property and one moment, and have a rule of their own. `accepted-stays` holds a plan, in
the change that ends it, to the criteria that the main branch has. `not-agreed` asks for an agreement to all work, in
whatever state it is, stopped too, and to upkeep as to new work.
`plan-left-main` keeps the plan itself, of every level and in every state: what is not wanted any more is `stopped`, or `retired` for
an initiative. A job card has no such state yet, so one that the main branch has stays.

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
`time-in-form` refuses a time with no zone, or of a day that is not in the calendar, here and in an agreement.

## Comparing two texts of a plan

Each plan, record and part has a `plan:MarkOfPart` beside it, with its `plan:textMark`. It is worked out from what is
stated and not from how the file is typed, in one way for today and for `plan:onMain`, so a rule finds what changed by
comparing the two. The version of a plan carries its text mark, and an agreement carries a `plan:agreementMark`,
which is of all but its `plan:hasAgreement`, `plan:state`, `plan:answersRequest` and `plan:hasPause`. The mark of a delivery plan carries a `plan:outlineMark` too, which no rule reads.
`--stamp` writes both, that of an agreement first, since the version covers the agreement too: a plan that is agreed to
gets another version, and the agreement stands. The version also covers what a file of Turtle says and no page can: the
entries that a text is cut into, what each is read as, the waits and the orders that they tell, and the id of each gain.
An agreement covers the text that they make, and none of this.

A term is in a mark by its two names: the short word that `context.jsonld` has for it, and its own name, which is what follows the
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

- what a plan names in `plan:waitsFor`, and in the `plan:measuredBy` of a decision, which is a wait with no `plan:waitsFor` written;
- a wait of a delivery plan, which holds for each work plan under it and its job cards;
- a wait for a delivery plan, which is one for each of its work plans too;
- the stages: each job of a stage waits for every job of the stages before it.

It is one step. A query that asks for all that must end first follows it on, as `plan:mustEndBefore+`. Nothing leads to a
plan that was dropped, since it never starts, so a chain ends there. A plan of any repository in the run is in it.

It does not say:

- **what meets it.** A wait is met by `done` alone, and the boundary between two stages by a job that was stopped too.
  `starts-too-early` holds this for each plan that has started or is done, also where `main` has it so already;
- **whether a plan is named, or follows from its delivery plan or a stage.** `waits-for-dropped` and
  `one-relation-each` ask for what is named, so they read `plan:waitsFor` and `plan:measuredBy` themselves, and the first also
  the waits that entries tell;
- **the order by `plan:place`** of the pull requests of one stage. `plan:carriedBefore` says it, from each job that one
  carries to each that a later one carries, by `queries/relations/carried-before.rq`. `wait-cycle` follows the two together,
  so it also finds a ring that goes through several stages.

## Comparing two places

Each path that a plan names is a `plan:Place`, with its `plan:placeName` as it is typed. To ask whether two paths lead to
one place, or one into the other, compare their `plan:placeKey`: a folder has the same key with its slash and without it,
and so has a path in another letter case. The key of what lies in a folder starts with the key of the folder.
`plan:foundAs` says that the place is there, in the letter case that it is typed in. `plan:fileOf` leads to the plan whose
own file the place is. Never compare a place with `plan:filePath`, which starts at the folder of plans, while a place
starts at the name of the repository. What is wrong with a path is refused by
the one rule `path-form`, which reads it in the path itself. What can be told only from the files on the disk comes from the
program still, as a `plan:PlaceFault`. A rule that looks for the place passes over a path that is wrong, so that a person is
told the cause alone.

## A plan names only plans that are in the folder of plans

`plan-not-in-folder` refuses a field of any plan, also of one that has ended, that leads to a plan which is not in the
folder of plans of its own repository. A plan of another repository is refused too, also where that repository is read: work on it is
planned there. The rule looks at each `plan:path`, `plan:runs`, `plan:script` and `plan:writes`, at each link to a
plan or to a criterion, and at the addresses in a wait that an entry tells, and its message says the field and where it leads.

- **By a path,** a plan is known to lie elsewhere where the place holds a plan that was not read, in whichever folder and of whichever
  repository whose files are looked in, which the program says as `plan:holdsPlanNotRead`; where the path leads into a folder of
  `.agent/plans/` that is not the folder of plans; or where it leads to a plan that was read from another place. So is a place in the folder of plans
  of another repository that is read, and a folder that holds that folder. So a file that is gone is
  refused too, and so is a page in such a folder that is no plan. A file at the top of `.agent/plans/`, such as its README, is let pass.
  A folder is looked at to its bottom, among the files that git lists. No link is followed, so a place is refused too where a link
  to a folder, or one that a plan could be read by, is at, in or above it.
- **By an id,** a link to a plan that was not read is refused before the rules run, as `links-nowhere`. This rule refuses a
  link to a plan that was read from elsewhere or stands in another repository, a wait for such a plan, for a part of it or for an entry
  of it, and an id in `plan:firstThing` or `plan:thenThing` that nothing has.

`plan:readsPlansIn` says which folders of plans were read, in the form of a `plan:placeKey`. What the rule does not see is
a plan that is only spoken of in the words of an entry, or in a command.

## Who gains, when, and what they can then do

A plan of any of the six levels says why, who, when, impact and value. So does the first vision of a new repository. Why and impact stand in the entries of
`plan:why` and `plan:impact`. Each who is a `plan:Gain`, which the plan has by `plan:hasGain`, today and in `plan:onMain`.
A gain has its `plan:who`, `plan:when` and `plan:value`, and one of `plan:happened` and `plan:notYet`.

A part that is missing is left out of the gain, and one that stands twice is given twice, so that a shape can say which. A text that shows its reader nothing,
such as `&nbsp;` or a picture alone, is given empty, as that of a section is.

Each gain has an address of
its own, which it keeps in the graph, today and in `plan:onMain`, and a `plan:place` from 1, which orders them and is not passed on. Its texts may stand in entries, by `plan:entryOf` the gain.
The program refuses a file
that also has a text of `plan:whoGains`, a gain that no plan has or that two have, places in no one order, and a text that holds layout, such as a line break.

Each level asks for its why, for its impact, and for a gain, of every plan, in whatever state, and also where the main branch has it without them.
`section-who-gains` of each level counts the gains, so a plan with none is told once what one holds. A repair is held by its level as any other plan is.

Why is asked in the words of the level. `plan-why` asks it of a delivery plan, a work plan and a job card. An initiative and a strategic plan last longer, so theirs ask what goes on for as long as nothing changes. That of a vision asks what people would have to live with, or go without, if nobody worked on the repository, since a vision may take up a chance and mend no fault. Its answer also stays true once much is done.

`five-not-answered` refuses a text that holds the place of an answer. It reads the words of the form from the messages of the shapes, so a message that shows the form
keeps its spelling: `` `- **When:** the situation in which they need it` ``, or a sentence that opens with ``Under `## Why`, write``. A case goes red when the words can no longer be found.
Its list of words and phrases is matched over the whole text: `TBD, TODO`, `Not known yet.` and `See the plan above.` are refused, and one word that is not on the list lets a text pass. A number is such a word.

`five-say-five` compares the five with each other, and `five-say-other-text` compares each of them, and `plan:happened` and `plan:notYet`, with the title, with `plan:summary`, with the `plan:text` and the `plan:shows` of each criterion, and with `plan:theVision`, `plan:outcome`, `plan:intent` or `plan:job`. All three leave out the words `Our own reading:` that open a text, and judge what follows. `five-not-answered` reads the `plan:text` and the `plan:shows` of each criterion too.

## The entries of a plan's prose

`planning.ttl` declares how the prose of a plan is held as data, one statement at a time. `context.jsonld` has no word
for these terms.

| Class             | What it holds                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `plan:Entry`      | One smallest statement, to the letter, in `plan:text`                                       |
| `plan:ToldWait`   | A wait that an entry tells: what comes first, what comes after, and what of it is held back |
| `plan:ToldNoWait` | What an entry tells of two things where one does not wait for the other                     |
| `plan:ListOrder`  | What the order of a list of the plan's own parts says, such as that of its criteria         |

An entry says in which field of which plan or part it stands, by `plan:ofField` and `plan:entryOf`, and its
`plan:place` among the entries of that field. `plan:layoutBefore` is the layout before it, and `plan:layoutAfter` what stands
after the last entry of the field. `plan:readAs` says what it does in the plan, by a `plan:EntryKind`.

`shapes/plan.ttl` and `shapes/gain.ttl` show how a rule asks for a field of prose, such as `plan:why`: it looks for an entry of
that field with words in it or, in a rule that asks for less, one that is not empty. Where the text of the field is there, it
decides alone, and no entry makes up for it. That half is there for the plans of the cases, which are pages, with a text and
no entry, and it goes with them. A rule that lets no such field stand refuses its text and its entries alike.

An entry leads to each wait by `plan:tellsWait`, and to each `plan:ToldNoWait` by `plan:tellsNoWait`. Both name their two things
by `plan:firstThing` and `plan:thenThing`: in the one `thenThing` waits for `firstThing`, and in the other it does not. A
`plan:ToldNoWait` has no `plan:holdsBack`. It is no `plan:ToldWait`, so a query for waits does not find it.

Each of the two things is the address of a thing, which may be the plan itself, or a `plan:WaitEnd` where it is no id.
A step or a part that has an address of its own, such as a criterion, is that address too. Where nobody has said which part of
a plan is meant, the thing is the whole plan, by its own address.
None is left out, nor is what is held back. The ends of a wait are:

| End                 | The thing is                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `plan:withinPlan`   | A step, a part, a goal or a moment of a plan or a job card that has an id, where the thing has no address of its own |
| `plan:outsideEvent` | An event or a state outside all plans, which somebody could see has happened or holds                                |
| `plan:ownersYes`    | The human engineer's yes, signature, answer or order                                                                 |

An act of the human engineer that is no yes, signature, answer or order, such as reading a page, is a `plan:outsideEvent`.

No word says that a thing cannot be named, that it is not clear what is held back, or that an order is not decided. Where that
is so, the text is changed until it says what is known, or the sentence goes. Only a reader can judge whether somebody could see a
`plan:outsideEvent`, or whether a text leaves an order open, also as `plan:asOpenQuestion`.

In a plan that is `done` or `met`, the text of a criterion and what its proof shows stay as they are. There only the mark is corrected,
by what came to pass, or the human engineer is asked.

`waits-for-dropped` refuses a wait for a plan that was stopped or retired, or for a part of one, in a field of a plan and in its text
alike. An entry of that plan is a part of it here. The rule asks every plan, also one that is `done` or `met`. A plan that was itself
stopped or retired never runs, so what it says of itself is let off: its fields, and a wait in its text where the thing that waits is
that plan, a part of it or an entry of it. What it says of another plan is refused as anywhere else. A wait that a text tells, and that
no entry marks by `plan:tellsWait`, is seen by no program, and only a reader can find it.

Beside `plan:withinPlan` the wait itself has the id of that plan or job card, once: by `plan:firstWithin` for
`plan:firstThing`, and by `plan:thenWithin` for `plan:thenThing`. So a query can follow a wait from plan to plan.
A wait inside one plan names the same plan at both ends, so a query for chains between plans has to leave such a wait out.

The rule `told-within-plan` refuses the value with no id, an id beside any other value, and an address that is no plan
or job card that the check reads, such as that of a criterion. That plan stands in the repository of the plan that
tells the wait: `plan-not-in-folder` refuses any other.

`told-end-declared` refuses a `plan:firstThing` or a `plan:thenThing` that is neither a declared `plan:WaitEnd` nor the id of a
thing in a plan, the base of the plans with a UUIDv7: a misspelt end, an address of another site, or an id with more after it. An id
that nothing has is refused by `plan-not-in-folder`.

`plan:orderMeans` and `plan:inOrder` say what the order of a list means, and whether its items stand in it. Of a list in
the prose the entry says it that leads in to the list, or the first item where nothing does. Of a list of parts a
`plan:ListOrder` says it. Beside `plan:ranked` and `plan:doneInTurn`, `plan:inOrder` is always there. Beside `plan:noMeaning`, and
where no order is told, it is refused. The `plan:orderIn` of a `plan:ListOrder` is the plan of its own file or a part of it, or the file
is refused as `bad-plan`, and its `plan:orderOf` is a property that holds parts.

`shapes/entry.ttl` asks of an entry its text, its field, whose field it is and its place, of a wait its two things and
what it holds back, and of a `plan:ToldNoWait` its two things. Where a thing of either is `plan:withinPlan`, it asks for
the id of that plan or job card. Of a `plan:ListOrder` it asks which plan or part
holds the list, and what the order means. Of that and of an entry it asks for
`plan:inOrder` where the order is ranked or done in turn, and nowhere else. Of all four classes it asks that their values are of the right kind.
Whatever else is missing is let pass. One passing case reads an entry as all 19 kinds, each a `plan:EntryKind`, so it fails if one of them
is no longer declared. And 19 cases each show that one kind is refused where the meaning of an order belongs.

**No field of a plan in Turtle holds a block of prose.** `plan:isProse` says in `planning.ttl` of each field whose value is a
text whether it is prose. `ontology-prose` refuses a field of a plan, a part or a gain that does not say it, so a new one
cannot be forgotten. Six rules hold the plans to it:

- `prose-not-in-entries` refuses a text in a field of prose with no entry beside it, also a text of one sentence. The
  text of `plan:whoGains` becomes gains, whose `plan:when`, `plan:value`, `plan:happened` and `plan:notYet` are prose, and whose `plan:who` is a name.
  Each gain has a UUIDv7 as its id, and the address that the program makes for a gain of a page, such as `<plan>/gain/1`, is refused there. If no gain of the plan has an entry, `plan:whoGains` is refused, once for all of them.
- `entry-holds-more` refuses an entry whose own text has a paragraph break, a heading, a quotation beside a text, a block of code, a list, a line that is a rule, two rows of a table, or its line of dashes, also inside a quotation.
  The same forms are refused in a name, which needs no entry:
  each field that `plan:isProse` says is no prose, such as `plan:title`, `plan:who` and `plan:question`. Its query lists those that are left out: paths, commands, scripts, and what the program works out.
  One row of a table is one entry, the head row too, since a cell alone says nothing. The line breaks between the rows and the line of
  dashes stand in the layout. A block of code is no statement: the code stands in a file that the plan names, or is one short command in a sentence.
  The words of a heading are an entry, and its `#` marks stand in the layout. A line is taken for a heading only where a space
  or a tab follows its one to six `#` signs, also in a block of code. A heading
  marked by a line of one or two signs under it (`X\n--`, `X\n=`) is refused too. Three or more (`X\n---`, `X\n===`) are refused as a line that is a rule.
  A heading and a fence are refused however far in they stand, as in a list below a list. Code that is only indented is refused where it opens the text:
  further down, an empty line stands before it, or another form that is refused. A quotation is one statement where each of its lines has
  as many marks as the first, so `> Somebody said:\n> > no` is refused too.
  What the last line of `plan:layoutBefore` holds is read with the text, and an entry that starts in the middle of a line is read with the marks that opened that line: after the `#` marks of a heading the text has one line, after a `>`
  each further line has its mark, and after the mark of an item no line opens another with a number,
  unless it is set in as far as the words of the item. An indent of four spaces there makes code, but not where the line only runs on,
  nor below an item of a list, where code stands four spaces further in than the words of the item.
  A quotation that opens on the line is read anew, and so is an item: five spaces after its mark make code.
  What stands between two entries is in the `plan:layoutBefore` of the second, so a `plan:layoutAfter` above another entry is refused, and so is a text that ends in a line break.
  A tag of HTML that sets a heading, a paragraph, a quotation, code, a list, a table or a rule, such as `<h1>`, `<pre>`, `<code>` or `<li>`, is refused. A text that only names one has it between backticks.
- `tag-of-html` refuses every tag of HTML in the text of an entry, those too, a comment with no end, and an instruction to a program.
  What stands between backticks or after a backslash passes, and so do an address between angle brackets and a comment that is closed. A name is not looked at.
- `layout-holds-words` refuses a layout with more in it than space, line breaks, bars, lines of dashes, and the marks of a heading, a quotation, a task and a
  list, with its numbers.
- `heading-in-a-field` refuses a `plan:layoutBefore` that makes a heading of the first or the second level, by its `#` marks or by a line under the words before it.
  A section of a plan is a property of its own, so none stands inside a field. A heading of the third level or below passes.
- `row-past-the-head` refuses a row of a table with more cells than its head, since a page does not show those past it. A row with fewer passes.

Two things pass, and only a reader can see them: two statements in one paragraph or one sentence, and a form that is set in another way than those named here, since the rule looks for patterns and does not read Markdown as a page does.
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

An empty list gives no statement, so one could not be told from a field left out. For the field that may be empty the plan says
`plan:leftEmpty "writes"`.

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
is made up. One that was replaced is `settled` there, and has its `plan:replacedBy`, which has to be
surely later: where both are of one day, each needs its time. What else the file holds is not
read. A register that is named and is not there, or cannot be read, stops the run.

A public repository names no register where the requests are private. So a plan there names a request only where each run
that checks it also reads the register of the repository that holds it. The
program says as `plan:readsRequestsOf` of which repositories the register was read. Where one was, a plan that names a
request which is in none is refused. Where none was, each is refused too, and the print gives its id, with its plan.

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
for the ending, counts as moved. So does a file that one commit moved whole and a later one edited, as git tells it
commit by commit since main, but not a page moved to `records/non-compliant-plans/`. So move a file in one commit, and
edit it in the next: both in one commit, or in a branch that is squashed to one, may leave the file too little alike,
and then it counts as gone. A plan that lay in `.agent/plans/` and is now a template or a case is gone too, however it
was moved. A Turtle file there that cannot be read stops the run, by the name `unreadable-on-main`.

A plan there may have a field or a heading that no plan has today. What of it cannot be read is left out, and is said of the plan:
`GRAPH plan:onMain { ?plan plan:leftOut plan:hasAgreement }` finds a plan whose agreement was there and could not be read,
and `plan:leftOutWord` gives the word of a field that has no property today.

So a rule on something that was taken out asks three things of main: that it had it, that `plan:leftOut` names its
property, and that there is any `plan:leftOutWord`. The word cannot be told to be another thing's: a field that was
renamed since gives only its old word. This finds each plan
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

Where a file of the set cannot be read whole, what the rules find in it, in a plan that is linked with it, or in one below
that, may follow from that file alone. It stands in `notCertain`, in the same form, with `, for a review` behind it where
that is what the rule asks for. All of it is named, also the prose of a page, which in any other set only a case about prose
has to name. What a rule finds that
judges over every plan stands there too, wherever it finds it. What else is found in a plan that has no link to such a file is
refused as ever, and stands in `also`. A print, and
a set of a relation, has no `notCertain`: nothing that is not certain may be found there.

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
