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
   - Never rewrite a finished plan to fit a new rule: the rule leaves it alone. Most rules still judge finished plans,
     so write that into yours, as `.agent/ontologies/planning/queries/rules/over-size.rq` does.
3. **List every place that states the word or the number.** Change every one of them in this pull request, or say in it
   why one stays.
   - In `.agent/ontologies/planning/`: `planning.ttl` (definitions, sizes), `context.jsonld` (the words that authors
     type), `shapes/` and `queries/` (rules, messages), and `cases/`, whose files' and folders' names carry them too.
   - In the `plan` skill: its core, `SKILL-CANONICAL.md`; the page that explains the rules,
     `references/planning-ontology.md`, with the pages beside it; `assets/`; and `evals/`, whose plans no check
     holds to the rules.
   - The programs in `agent-tools/src/plans/`, and each other repository's standing instructions (its `AGENTS.md`).
   - For a word, search first for the new one, in case it already means something. Then search for each form of the old
     one, and read each hit, since the ordinary word is among them.
   - For a limit, search for the figure, the word, and the numbers one and two above it: the rule that fires at two over
     has a number and a message of its own. Look also for reasons that the change makes untrue.
4. **Where what a rule refuses has changed, give it a near miss: a plan that is almost refused, and passes.** The cases,
   in `cases/`, ask only for a plan that breaks each rule, so a rule that also refuses good plans can pass them all. For
   a limit, the near miss is the plan exactly at it: change the case that is there.
5. **Read each message as the author who meets it, with nothing else open.** The cases never compare its words.
   - It says what to do next in every situation that sets it off, and not only what is wrong.
   - It advises nothing that another rule or the page refuses, and offers no easy way round a limit.
   - It is true of the new rule: the number, the words, and which plans it speaks of.
6. **Mend the core's table of tiers (step 2) and the command's own messages.** They say what the check now does: what is
   refused, what is only a warning, and which plans are left alone. Where `references/planning-ontology.md` explains what
   has changed, mend it too.
7. **Where the words an author works from have changed, have somebody use them** who has only those words: the template,
   the page or the message. Have the plan that they write checked. Whoever wrote the words cannot see what they omit.
8. **Before the merge, run the rules over all those plans again. After it, move the commit that each repository's CI
   names,** by a pull request there, with the plans and instructions that could meet only the new rule. CI that checks
   plans at a fixed commit sees nothing of the change until then. The change is finished when it is green there.

**Templates are made from the ontology.** After a change there, run
`pnpm --filter @oaknational/agent-tools validate-planning-reference:fix`, and then `pnpm skills:generate`.

**The run over the plans** is `pnpm agent-tools:plans`, in the checkout that holds the change, after
`pnpm agent-tools:build` there. Give one `--root <repository>=<whole path of its tiers folder>` for each repository, this
one included once it has plans.
