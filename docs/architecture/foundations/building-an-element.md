---
boundary: B2-Architecture
doc_role: reference
authority: capability-foundations-element-method
status: active
last_reviewed: 2026-12-18
---

# Building an element of the Capability Foundations: the method

This page is for whoever builds or changes an element under
[`packages/foundations`](../../../packages/foundations/README.md). It says what
an element's acceptance criteria are, what is proved of every element and by
what, how a cost is met, what a gate's refusal means, and when an element is
finished.

Two texts stand beside it, and it repeats neither:

- [The foundations' README](../../../packages/foundations/README.md) states
  every rule the gates hold and how each refusal is mended. The messages of the
  validator, of the foundations' own lint rules and of dependency-cruiser's two
  rules link there.
- [The CF reconstruction account, section 4](oce-cf-reconstruction.md#4-qualification-and-the-real-public-form),
  owns qualification. An element built by this method claims no qualification:
  its proofs are what there is to judge it by.

The steps a builder follows, each with what shows it done, are the skill
[`build-foundations-element`](../../../.agent/skills/domain-craft/capability-foundations/build-foundations-element/SKILL-CANONICAL.md);
this page is the method those steps apply.

Of the stage 0 assurance regime of that account's section 4, this method
carries the small unit (item 1), tests at the edges of the domain and faults
seeded by hand (items 2 and 4), the run over the whole domain where it can be
enumerated (item 3), a README and TSDoc that state the contract (item 5),
tests of what a caller sees, through the interface (item 6), and boundary
controls (item 7). The tier holds three of them more strictly, by gates: the
size of a unit and a folder, the boundaries, and mutation, where any mutant that
survives fails the run, so no written disposition passes. It differs on one:
an element beneath the top layer states its domain and checks nothing, and a
value from outside is refused at its public face, where the regime has every
unit reject an input outside its domain. Not built: TSDoc examples run as
tests, a misuse register, and tests against the packed package installed
outside the repository.

## The words

The foundations' README defines an element, a part, an interface, a layer and
a public face. This page adds:

| Word                | Meaning                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Stated domain       | The inputs an element beneath the top layer says it takes. It checks nothing when it runs, and says what it does with an input outside them |
| Criterion           | One thing the element must be shown to do or to be, written so that a proof of it can fail                                                  |
| Check               | Anything that runs before the code is used, reads the work and reports what it finds                                                        |
| Proof               | A check whose result can go against the element: a type, a test, a lint rule, a mutation run, a run over a whole domain, a timing           |
| Gate                | A proof that refuses: a commit, a push or a merge does not pass without it                                                                  |
| Report              | A proof that no gate runs. It is owed by the builder at the head commit of the pull request                                                 |
| Named proof         | A proof written for one element, of what the common gates do not see in it                                                                  |
| Comparator          | What an element's speed is measured beside: for a one-line part, the expression a caller would write in its place                           |
| Limit               | A machine's systematic uncertainty: how far two timings of the same work can differ there for reasons no batch of runs averages away        |
| Line                | The difference a criterion of speed asks about, as a fraction of the comparator's time                                                      |
| Owner               | The repository's owner                                                                                                                      |
| Owner of the design | Whoever wrote the capability's design and answers for its contract                                                                          |

An element beneath the top layer trusts its caller. A value from outside is
looked at once, by the public face of its capability
(["The top layer"](../../../packages/foundations/README.md#the-top-layer)), so
an inner element pays for no check at run time. What it owes in place of a
check is a stated domain and a plain sentence of what happens outside it, as
`tree-arithmetic` says that a number outside its range gets a wrong answer and
no error.

## The acceptance criteria of an element

Every element has acceptance criteria, of three kinds, and is finished against
all three.

| Kind                     | What it asks                                                                                | Shown by                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Behaviour                | The element does what its contract or stated domain says, at its own boundary               | Tests through its interface; types, for what cannot be constructed                             |
| Engineering correctness  | It is well built: strict types, one idea, placed in its layer, resting on the language only | The compiler, the lint, the validator, dependency-cruiser, coverage and the mutation run       |
| Computational efficiency | It does no more work than it must, and its speed beside what it replaces is measured        | A count of its work where the work can be counted; a timing beside its comparator, as a report |

How they are written:

- **Before the code.** The criteria are written in the element's section of
  its package's README before the element's code is written. `tree-arithmetic`
  came before this method and states its domain and answers there, with no
  criterion of speed.
- **One promise a sentence.** For each name the element offers: its domain, its
  answer, and what it does outside the domain. Each sentence names a behaviour
  that a caller could rely on and that a test could fail on.
- **Able to fail.** A criterion that no run could ever fail proves nothing. A
  count of reads, writes or comparisons is the same on every machine, so where
  an element's work can be counted the count carries the criterion of
  efficiency, held by the element's own tests, and a timing guards what
  counting cannot see.
- **The criterion of speed says four things**: the comparator; the line; the
  machine that judges it, with that machine's limit; and what is done with a
  result that neither passes nor fails. The tool runs a fixed set of batches,
  one for each function it times in each of two ways of running Node. The line is
  never set inside the limit of the machine that judges it, because that
  machine cannot tell such a difference from none
  (["How speed is judged"](../../../packages/foundations/README.md#how-speed-is-judged)).

The criteria come from the element's design. A builder who finds that a
criterion cannot be written, because the design leaves the domain or the
answer open, has met a design question, and returns it to the owner of the
design.

## What is proved of every element, and by what

| What is proved                                                                                                                                                                                                                                                                                                                               | By what                                                                            | Where it runs                                                                     | Refuses or reports                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------- |
| Each promise of the criteria holds at the edges of its domain, and agrees with a second account of the same thing                                                                                                                                                                                                                            | Unit tests through `index.ts`                                                      | `pnpm test` in the package; `pnpm check`; CI                                      | Refuses                                      |
| No statement, branch, function or line of the element is untested                                                                                                                                                                                                                                                                            | Coverage at 100%, from the same run                                                | The same                                                                          | Refuses                                      |
| The tests would notice a change to the code                                                                                                                                                                                                                                                                                                  | The mutation run, with the compiler as a checker: a mutant the tests miss fails it | `pnpm mutate` in the package; `pnpm mutate:foundations` in `pnpm check` and in CI | Refuses                                      |
| The tests would notice a change the mutation tool does not make                                                                                                                                                                                                                                                                              | Faulty versions written by hand, which the tests must tell from the real one       | In the unit tests                                                                 | Refuses, with the tests                      |
| Every answer is right, where the domain can be run whole                                                                                                                                                                                                                                                                                     | A run over every input, against a right answer reached by another route            | On demand, after a build, on the built file                                       | Reports; it exits non-zero on a wrong answer |
| The interface says what is relied on                                                                                                                                                                                                                                                                                                         | The compiler, at the strictness of the tier                                        | `pnpm type-check` in the package; `pnpm check`; CI                                | Refuses                                      |
| What a compiler cannot state: size and clarity; what a file imports; no name the host supplies and nothing that reads the clock, the locale or chance; nothing that waits or settles later; no property that runs code; no text run as a program; no value declared by `declare`; no Node built-in in a test; no comment that excuses a line | The lint, in one configuration for every package                                   | `pnpm lint` in the package; the commit hook; `pnpm check`; CI                     | Refuses                                      |
| The element is a folder with one interface, in a package of the right layer, entered one way                                                                                                                                                                                                                                                 | The validator of the foundations' shape                                            | `pnpm check`; CI                                                                  | Refuses                                      |
| No import reaches into the foundations, or across their packages, by a path                                                                                                                                                                                                                                                                  | Two rules of dependency-cruiser                                                    | `pnpm check`; CI                                                                  | Refuses                                      |
| Its speed beside its comparator                                                                                                                                                                                                                                                                                                              | A timing, judged against the machine's limit                                       | On demand, after a build, on the built file                                       | Reports                                      |
| It sits one level above the highest thing it imports; its README and TSDoc say what is so                                                                                                                                                                                                                                                    | Review                                                                             | The pull request                                                                  | Review                                       |

The foundations' README says what each gate refuses, rule by rule. Two rows
need more than a gate's word:

- **The mutation run proves less than its score says.** The score counts the
  mutants the tool made. Stryker, at the version installed, has no mutator for
  a shift or for a number, so an
  element whose answers rest on one has a score that is silent about most of
  it. Before the score is read, count the mutants made, killed and refused by
  the compiler, name the kinds of token the answers rest on that the tool does
  not change, and give each a faulty version written by hand.
- **A report is owed, though no gate asks for it.** The run over the whole
  domain and the timing are run by the builder, at the head commit of the pull
  request, on the built file, and each run's saved output goes in the pull
  request's description.

The tool that makes both reports is `foundations-proof`, in
`agent-tools/src/foundations-proof/`. It holds the programs of `tree-arithmetic`
alone (`programs.ts`). A new element's comparator and its whole-domain program
are added there, with their tests, in the pull request that adds the element.

## What makes a proof worth relying on

- **A gate is seen failing before it is relied on.** Plant the fault it exists
  to refuse and see the refusal.
- **A guard the mutation tool cannot reach is proved by hand.** Where the tool
  has no mutator for a guard, make the mutant by editing, see the named test
  fail, and put the code back by editing.
- **An entry point has its own proof.** A command that reaches a gate through a
  script no test touches is run on the real tree, where it exits 0, and on a
  planted breach, where it exits non-zero.
- **An exit code is read in band.** It is taken from the command itself, never
  from the end of a pipe
  ([`exit-codes-in-band-never-piped`](../../../.agent/rules/exit-codes-in-band-never-piped.md)).
- **A second account shares none of the element's work.** A test that restates
  the implementation proves that the code equals itself.
- **"X is proved by Y" is tried against Y** with a case that should fail.
- **Tests prove the rules that were written; reading proves the rules that
  were claimed.** What a README says of an element is read against the code,
  sentence by sentence, because no test fails for a claim nobody coded.
- **A proof is of the code at one commit.** It is run again at the head commit
  of the pull request, and its saved output names that commit.
- **A claim is paired before it is published.** Each sentence a README, a
  comment, a commit message or a pull request's description says of the
  element stands beside the command or the source line that shows it, and a
  claim with no pair is cut. A count is checked against its record. One run
  seen is written as "did not, on this version", never as "cannot".

## What a refusal means

A gate that refuses is not asking for a number. It is saying something about
the element.

| The refusal                               | What it says                                                                                                                                                                                                                                   | Closed answers                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A mutant survived                         | The criteria do not fix this behaviour, or no test looks at it. Decide which, and mend that. An equivalent mutant is mended in the code, so that the change is no longer equivalent or cannot be made; no written disposition passes this gate | Excusing the mutant; a narrowed mutation configuration; a test written only to kill it |
| A line or a branch is not covered         | It is untested, or no caller can reach it and it should not be there                                                                                                                                                                           | A test made only to touch it; an exclusion                                             |
| A limit of size or complexity is exceeded | Look again at whether this is one idea                                                                                                                                                                                                         | Cutting at the limit; trimming documentation to fit                                    |
| A folder is at its limit                  | It holds more than one idea: ["A folder at its limit"](../../../packages/foundations/README.md#a-folder-at-its-limit)                                                                                                                          | Files moved into a folder to bring a count down                                        |
| An interface offers many names            | It holds more than one idea: ["An interface with many names"](../../../packages/foundations/README.md#an-interface-with-many-names)                                                                                                            | Names moved to a second file that the interface exports again                          |
| An import is refused                      | An element holds two things, or sits in the wrong layer: ["When the gate refuses an import"](../../../packages/foundations/README.md#when-the-gate-refuses-an-import)                                                                          | The three closed answers of that section                                               |
| A timing reads slower beyond the limit    | The design has a cost. Find its cause, by the method below                                                                                                                                                                                     | A looser line; a type, a gate or a check at a public face removed                      |

No check is disabled and no line is excused
([`never-disable-checks`](../../../.agent/rules/never-disable-checks.md);
["No comment excuses a line"](../../../packages/foundations/README.md#no-comment-excuses-a-line)).

## The method for a cost

Speed is decided by evidence: measure, find the cause and show it, then decide.

1. **Measure, on a named machine.** Time the element beside its comparator by
   the rule of
   ["How speed is judged"](../../../packages/foundations/README.md#how-speed-is-judged):
   the run is given the machine's name and its limit, neither of which the tool
   defaults: the limit is given by whoever runs the timing, and stated with the
   result. Every ratio comes to one of three verdicts. The number of
   processes of each side is a multiple of five, the number of sides, so that
   every side runs in every position equally often. Each batch carries a
   control, planted at twice the limit. A batch that does not see its control,
   or whose two copies of one side differ by more than the limit, judges
   nothing: the builder records it as unjudged, with the reason the tool prints
   and the control's measured ratio, and does not run the timing again in
   search of a verdict for it. One run on a loaded machine cannot be relied on
   to judge every batch, so one timing runs at a time, with nothing else heavy
   on the machine.
2. **Make figures by program.** A figure reaches a page from the tool's output,
   never from memory
   ([`compute-dont-hope`](../../../.agent/rules/compute-dont-hope.md)). Every
   run is kept whole. The tool writes as its first line the command, the
   commit, whether the tree held uncommitted changes, the version of Node, and
   the machine with what the host reports of it. A saved run is what the tool
   writes to its standard output, one run to a file. The tool's `compare`
   command sets two saved runs side by side, and refuses runs whose machines
   differ: results from different machines are never compared.
3. **Find the cause, and show it.** A cause is shown by a timing in which that
   cause alone is removed or added and the figure moves. A cause reached by
   reasoning alone is not written down as a cause.
4. **Correct the design.** A cost is a fault of the design. The contract, the
   types and the gates stay as they are.
5. **Report by the criterion.** Each ratio is read by the criterion written
   before the first run. A criterion whose line lies inside the limit of the
   machine is reported as not judged on that machine.

**What a figure with no cause is worth.** It is a measurement, and no more. It
is not a cause, it settles no question of design, and it is not the builder's
to accept. A cost whose cause cannot be found is brought to the owner each
time, with every measurement and what was tried to isolate the cause. The
owner decides whether the element proceeds with it. The element's README then
states the cost as measured and says that its cause was not found.

**A timing is a report.** No gate, hook or CI job runs one. The timing tool
judges each ratio against the machine's limit, and judges a line for its own
control alone: it takes no line for an element's criterion, so the reading of
a result by the criterion is the builder's. Whether a timing becomes a gate is
the owner's decision, for when the tool can decide a criterion's line on the
machine that runs it.

## When a rule seems to refuse a design

The rules are strict so that a fault in a design shows as friction at a check.
The friction is the cheapest evidence there will be that a boundary is in the
wrong place, and a way to pass throws it away.

1. Stop. Make no change that would let the thing pass.
2. Say in one sentence what will not hold with what.
3. Ask what the rule is for, here. A rule taken over from the rest of the
   repository is asked this before it is allowed to change the element.
4. Divide where ideas part. Most refusals end here: one element was two, or
   shared functionality is pulled out into a lower element.

A refusal then has one of three ends. The element is mended and the check
passes. Or the rule is shown not to serve its purpose, and it is changed once,
for every package alike, in the shared configuration, with a test of the
change; no element holds an allowance of its own. Or no design resolves it,
and it goes, written down, to the owner of the design.

A mend that changes what an element promises, which layer it sits in or what
it imports is a change of design. The builder brings it to the owner of the
design and does not decide it alone.

## Finished

**An element is finished when its acceptance criteria are proven by gates that
run, it is documented, and it is merged.** In full:

- every gate of the table above passes at the head commit of the pull request;
- the reports no gate runs, the run over the whole domain where there is one
  and the timing, are made at that commit and their outputs are in the pull
  request's description;
- a cost beyond the criterion's line has its cause shown, or has been answered
  by the owner;
- the element's section of its package's README says what it answers and for
  which inputs, how it is proved, what it trusts its caller for, and what it
  does not claim.

An element is finished before anything that imports it is begun, so whatever
is built next rests on proofs it does not repeat. The merge holds the gates.
That the reports were made and a cost answered is held by review of the pull
request.

**A capability is finished when real code is met by it**: code outside the
foundations does, through the capability's public face, what it did before by
other means. Finished elements with no such caller are finished elements, and
the capability they compose is not.

A finished element is not opened again for a new need. The need is met by a
new element or a different capability
(["Completion at a useful boundary"](capability-foundations-adoption.md#completion-at-a-useful-boundary)).
A defect opens it again, and is mended together with the check that would have
caught it.
["Changing an element"](../../../packages/foundations/parts/README.md#changing-an-element)
names the commands that hold every element of a package when one is changed.
