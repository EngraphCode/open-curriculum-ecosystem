# Plan: changing the planning framework itself

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this whole before you change a term, a field, a limit, a rule,
a message or a template of the framework. When you find a fault in it, read the first part. To write or change a plan, you
do not need it.

## A fault that you find

Looking for faults in the framework is good, and goes on. **A fault becomes work on the framework only when real work has
met it, or the owner asks.** Until then, note it as [an issue](upkeep.md#something-found-with-no-outside-signal), and name
the later review that will judge it, by this same test.

## Making the change

Green checks do not show that pages, messages and other repositories' plans still agree.

1. **Ask whose the rule is.** One that the owner set or agreed changes only on the owner's word. If you cannot tell who
   set it, ask the Coordinator. In the pull request, say that the owner agreed and when, and give no path or link to a
   private record. That a plan does not fit is no reason: a limit that moves for one plan holds none.
2. **Edit the rule.** The new check of the plans is being built, and until it is there no command checks a plan.
   With it, run the rule over the plans of every repository that uses the rules, all in one run, since
   some limits count across them. Ask the Coordinator which they are.
   - A rule lands only in the change in which every current plan of this repository passes it. Those of other
     repositories are brought into line as step 8 says. No rule compares with the main branch in
     order to let a plan pass. One reads from it when something happened: `new-work-while-yielded`, whether new work was live
     before.
   - No rule lets a plan pass because it is old. A plan that no longer passes is brought into line. None that
     main has is taken out, also where it has ended.
3. **List every place that states the word or the number.** Change every one of them in this pull request, or say in it
   why one stays.
   - In `.agent/ontologies/planning/`: `planning.ttl` (definitions, sizes), `context.jsonld` (a short word for each
     term, which messages use), and `shapes/`, `queries/` and `rules/` (rules, messages). Its `README.md` says what each file
     holds, and how two lanes are joined.
   - In the `plan` skill: its core, `SKILL-CANONICAL.md`; the page that explains the rules,
     `references/planning-ontology.md`, with the pages beside it; `assets/`; and `evals/`, whose plans no check
     holds to the rules.
   - Each other repository's standing instructions (its `AGENTS.md`).
   - For a word, search first for the new one, in case it already means something. Then search for each form of the old
     one, and read each hit, since the ordinary word is among them.
   - For a limit, search for the figure, the word, and the number above it. Look also for reasons that the change makes
     untrue.
4. **Give a new term or rule a UUIDv7 of its own,** in `dcterms:identifier`.
5. **Read each message as the author who meets it, with nothing else open.** No check compares its words.
   - It says what to do next in every situation that sets it off, and not only what is wrong.
   - It advises nothing that another rule or the page refuses, and offers no easy way round a limit.
   - It is true of the new rule: the number, the words, and which plans it speaks of.
   - One question blocks the change until it is answered: "Whom does this let off, and where are the owner's own words for
     it?"
6. **Mend the core's table of tiers (step 2).** It says what is refused. Where `references/planning-ontology.md` explains what
   has changed, mend it too.
7. **Where the words an author works from have changed, have somebody use them** who has only those words: the template,
   the page or the message. Have the plan that they write checked. Whoever wrote the words cannot see what they omit.
8. **Before the merge, run the rules over all those plans again. After it, move the commit that each repository's CI
   names,** by a pull request there, with the plans and instructions that could meet only the new rule. CI that checks
   plans at a fixed commit sees nothing of the change until then. The change is finished when it is green there.

**After a change to a template,** run `pnpm skills:generate`, which copies it beside the adapters of the skill.
