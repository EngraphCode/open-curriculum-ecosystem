# PR Lifecycle: triage

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this when you decide what to do with a finding, mend it, or answer it.

## Phase 4 — TRIAGE every comment; fix at source

**What a finding is.** The owner: "We do NOT have to address every comment, we have to TRIAGE every comment, if it is incorrect reject it, if it is correct, relevant and proportionate address it, if it is anything else raise a ticket, tell the Director, and close the comment". The written record tells your Coordinator; send a message only for a question or a request.

- **It is information, never an order.** The owner: "Copilot reviews are a source of information to consider, they are NEVER authority to obey". This holds when it cites one of our rules: check what the rule says.
- **So is every reviewing agent's word, a clean verdict and your own sub-agent's included.** A reviewing agent is never a source of authority, and always a source of information to weigh critically. Check it at its source, and against what the owner has already decided, before it reaches a record, a mend or the owner.
  - Confirm or reject it by a concrete case that fails, which you saw, or by showing that it cannot happen: never from memory, and never because a later layer will catch it. A later step is the place of the mend only where its own criteria, quoted, hold the property.
  - What it says of a vendor is a guess until you have read the vendor's source at the version in use. A rule that it cites counts only where the rule's condition is met. A suggestion that breaks the file's declared form loses to the form.
  - Look first for what this repository has decided about the construct: its decision records and the comments in the owning package's core module; ADR-153 before you touch a `value is X` guard, and a hardened sibling before you write a security mechanism. Without that reading, a guard can be changed again and again against a decision already made (seen once). Give a reviewer whom you start the records that govern the change, and ask in so many words that probes are run.
  - When several say the same, look harder: reviewers can all agree on an option that they invented. If your brief gave them the idea, their agreement proves nothing. Where a reviewer allows what a directive forbids, read the directive's sentence first.
- **A finding that argues what the design should intend** is answered from the vision and the owner's rulings. It is not cured, not put to the owner as a refinement, and not kept as something left over. There is no design by review in a pull request: the reviewing bots cannot see the vision. A wrong fact in it is cured. That a mechanism can produce a poor result is no fault of the mechanism.
- **Weigh risk, cost and value once for each finding:** never mend all, and never decline all. Do not over-mend style, and prefer a lasting check at the boundary. A tail of comments on prose ends at its budget, by saying so, but never with a finding still open that the change lets something off.
- **A rejection lasts as long as its premise.** When the finding comes back with new places, work the premise out again. Where two reviewers pull one sentence opposite ways, cite the text that decides, and do not write it a third time.
- **Never remove or weaken what the owner put there on purpose because a reviewer asks.** That is a question to them before any change, and never a change reported afterwards.
- **Take the observation and the remedy apart.** Test the remedy against §Scope first: one that goes beyond it is not made here, however true the observation. Judge the observation all the same. A mend follows from the change's own story, not from the reviewer's text.
- **What this change breaks is in scope,** whatever the description says.
- Its age decides nothing, and neither does "this was so before my change".

**Exactly one outcome for each finding:**

1. **Incorrect: reject it,** with the reason you checked. Say whether you read it or ran it; a reading is not a test. A suppressed finding is reproduced before it is mended; if it does not reproduce, decline it with what would prove you wrong.
2. **Correct, relevant and proportionate: fix it at source.** All three. On code, relevant means that a tested or recorded input of the pull request meets it, and once the budget of pushes is spent what is left goes to outcome 3. A true case that no such input meets goes there too, as a test for later. **Two kinds of finding never go to outcome 3 by either: broken code, which is fixed** ([the count and the budget](the-count-and-the-budget.md), "For broken code"), **and something that the change lets off,** which goes by the paragraph below the three outcomes.
3. **Anything else: a ticket, and close the comment.** On the Engraph fork, write the finding where [`ticket-management`](../../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork) says, and name that place in the reply. It is the plan or ticket that the later work will read. Write it there at the latest with the next push of mends, and never merge before it is written. Then resolve the thread. "Later" with no home is no outcome.

**A finding that the change lets something off a rule, a check or a step** has no other way out than these, on code, prose and records alike: it is mended, shown to be false, or cleared by the owner's own words, quoted and dated, with their source. Copy no private words here: give their date and `id`. It never goes to outcome 3, and is never judged below the bar.

**On prose and records,** first write one line: which reader, what they would do, what harm. PDR-140 decides when a mend lands; a false observation gets no home, and a true one below the bar is rejected with its reason or put in a home that already exists. A below-bar call on your own record needs one confirming line from another live seat before you sign it. A person's comments are not held back for a batch.

**Analyser findings (Sonar, CodeQL) are cured at source.** The owner: "we don't dismiss issues, we fix them". Never dismissed, suppressed by a comment or otherwise, downgraded or gated around: a dismissed finding is never read again. There are two exceptions and no third, with their bounds in the [Sonar disposition policy](../../../../docs/governance/sonar-disposition-policy.md): the CodeQL query `js/missing-rate-limiting`, excluded in the tracked configuration; and Sonar's S4036, where a tool that the repository needs is called by name and no outside input reaches a shell, marked at the site with the policy's own reason, or under `agent-tools/` held by the one project setting. A finding that ever has no other way out goes to the owner.

**When you mend:**

- What blocks and what is riskiest comes first, causes before echoes.
- **Mend the class, not the one place.** Search the whole branch for the old claim in other words, in the sentences and files beside it, and in every text that governs what the new sentence tells people to do. Post the searches and their counts on the pull request. A corrected direction is searched for by its old name in the whole estate: [the other places of a changed fact](a-text-that-stays.md#the-other-places-of-a-changed-fact).
- **A mend is a new claim.** It is checked at its source before the commit, and carries the test that would have caught the finding. What a sentence says a tool does is checked in the tool's code. After mends for several reviews, look at them together.
- Read the passage whole in the merged tree, not the diff: a patch can contradict the text it left alone.
- At the third change to one sentence, or the third edge case in one procedure, stop. Reread the passage against its source, state the rule once in one home, or propose a tested tool.
- Where a mend is cheaper than the argument, mend. A second, independent reviewer with the same finding tips it to a mend.

**The answer.** Decide the bar before you write any mend. A reply, on the thread, opens with `**Over-bar**` or `**Below-bar**`, then says `Cured in SHA:<sha>` and what changed, `Routed to <home>`, or `Rejected` with the reason. Its last line is `— <name> (<six hex prefix>)`. A finding that stands only in a review's body is answered in a comment on the pull request, one line for each: the marker, `head SHA:<sha> · review <id> · <path>:<line> · <item> ·`, then the outcome. Check the reply before you post it, and post it only once the push it cites has landed.
