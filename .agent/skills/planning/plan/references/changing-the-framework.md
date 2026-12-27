# Plan: changing the planning framework itself

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this whole before you change a term, a field, a limit, a rule,
a message or a template of the framework. To write or change a plan, you do not need it.

Green checks do not show that pages, messages and other repositories' plans still agree.

1. **Ask whose the rule is.** One that the owner set or agreed changes only on the owner's word. If you cannot tell who
   set it, ask the Coordinator. In the pull request, say that the owner agreed and when, and give no path or link to a
   private record. That a plan does not fit is no reason: a limit that moves for one plan holds none.
2. **Edit the rule, and run it at once over the plans of every repository that uses the rules,** all in one run, since
   some limits count across them. Ask the Coordinator which they are.
   - Decide now whether it binds plans under way, and say so in the pull request. If it does, mend first each open plan
     that can meet both the old rule and the new one, and name the others there, with what each needs.
   - No rule lets a plan pass because it is old. A plan that no longer passes is brought into line, or taken out where it
     has ended and nothing in the folder links to it, since git holds it.
   - In a query, name the class at the end of a path such as `rdf:type/rdfs:subClassOf*`, and never leave a cheap and a
     dear condition side by side: the engine asks filters in a row, and the sides of `&&` and `||`, in an order that can
     change from run to run. To compare two values is cheap. An `EXISTS` that follows a path with `*` or `+` from plan to
     plan is dear. Put the two in one `FILTER` as nested `IF`s, the cheapest first: `IF(<cheap>, false, <dear>)`
     for what lets a plan off, and `IF(<cheap>, <dear>, false)` for what must hold. A second `FILTER` with a dear
     condition in the same group is ordered by chance again.
   - An error in the condition of an `IF` drops the row, where `||` could still be true. Where the condition can fail,
     as when it compares two values of different types, write `IF(COALESCE(<condition>, false), …)`.
   - Ask a new or changed query 20 times over real plans, each time in a new process: put `time` before the run over the
     plans, whose command ends this page. Go by the most processor time (`user`) and not by the wait, which other programs
     lengthen too. The run asks every rule, so do it five times without the query as well: what is more is the query's.
3. **List every place that states the word or the number.** Change every one of them in this pull request, or say in it
   why one stays.
   - In `.agent/ontologies/planning/`: `planning.ttl` (definitions, sizes), `context.jsonld` (the words that authors
     type), `shapes/`, `queries/` and `rules/` (rules, messages), and `cases/`. Its `README.md` says what each file
     holds, and how two lanes are joined.
   - In the `plan` skill: its core, `SKILL-CANONICAL.md`; the page that explains the rules,
     `references/planning-ontology.md`, with the pages beside it; `assets/`; and `evals/`, whose plans no check
     holds to the rules.
   - The programs in `agent-tools/src/plans/`, and each other repository's standing instructions (its `AGENTS.md`).
   - For a word, search first for the new one, in case it already means something. Then search for each form of the old
     one, and read each hit, since the ordinary word is among them.
   - For a limit, search for the figure, the word, and the number above it. Look also for reasons that the change makes
     untrue.
4. **Give each rule its cases,** in `cases/rules/`: for each way of breaking it, a change to the base set of plans that
   this very rule refuses, and a near twin that passes every rule. For a limit, the twin is the plan exactly at it. The
   check fails where a rule has no case. Give a new term or rule a UUIDv7 of its own, in `dcterms:identifier`.
5. **Read each message as the author who meets it, with nothing else open.** The cases never compare its words.
   - It says what to do next in every situation that sets it off, and not only what is wrong.
   - It advises nothing that another rule or the page refuses, and offers no easy way round a limit.
   - It is true of the new rule: the number, the words, and which plans it speaks of.
6. **Mend the core's table of tiers (step 2) and the command's own messages.** They say what the check now does and what is
   refused. Where `references/planning-ontology.md` explains what
   has changed, mend it too.
7. **Where the words an author works from have changed, have somebody use them** who has only those words: the template,
   the page or the message. Have the plan that they write checked. Whoever wrote the words cannot see what they omit.
8. **Before the merge, run the rules over all those plans again. After it, move the commit that each repository's CI
   names,** by a pull request there, with the plans and instructions that could meet only the new rule. CI that checks
   plans at a fixed commit sees nothing of the change until then. The change is finished when it is green there.

**The version of the ontology, and the templates, are made from it.** After a change there, run
`pnpm agent-tools:plans --stamp-ontology`, then `pnpm --filter @oaknational/agent-tools validate-planning-reference:fix`,
and then `pnpm skills:generate`.

**The run over the plans** is `pnpm agent-tools:plans`, in the checkout that holds the change, after
`pnpm agent-tools:build` there. Give one `--root <repository>=<whole path of its tiers folder>` for each repository, this
one included once it has plans.
