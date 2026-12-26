# PR Lifecycle: a text that stays

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this when the diff holds a text that others will read later: a page, a record, a skill, a README, help text, or a comment that explains.

## The six qualities, one at a time

Go through the text once for each: is it correct, complete, relevant, proportionate, cogent, cohesive? One reading for all six finds the wrong statements and passes a text that is too long, beside the point or not whole. Put the six in the brief of whoever writes or reviews it. They are where to begin, and not the whole list.

Guidance gives its reason beside the instruction, so that a reader can apply it to a case that you did not foresee.

## Try it before you write it

Write what a tool does, or how a thing is done, after you have read its code and its settings and run the example.

- **Run each command and compile each snippet.** See a check fail on the fault that it is for: one documented check passed on that very fault, and destroyed the evidence. Try each test in a shell recipe on a real case: files in a scratch folder, git in a registered worktree.
- **Before a clause that names repositories, credentials or secrets, read the workflow file it speaks of.** One such clause would have given an outside contributor's branch our secrets.
- **Help text names no option that does nothing.** Make the option real, or take it out.
- **Open a document before you name it as the home of something,** and see it there. Before you advise making a tool simpler, read the decision that governs it.
- **A text carried to another repository:** read back each path in it, one at a time.
- **A published claim** rests on something that its reader can open, not on a hash of what only you hold. Another reader checks its negatives, its counts and the limits of what may be shown.
- **A record that a script edited** is read once more, whole and rendered, before its commit. After a change of a word, search across the line break too, and for its article.

## Nothing in it that drifts

Put no value that will change into a text that stays: no commit id, deployment id, version, count or status of work under way, and no claim that a list is complete. The value goes stale without a sign, and each round of review finds another one: seven reviews in one day never settled for this cause.

- **In its place:** the thing's name, an example set in the text, an incident as a date and one line, or "the version that introduced X" with its file. An id kept on purpose bears the mark `(historical reference)`. The values themselves go into thread records, field notes and release notes.
- **Not meant:** archives, fixtures, tests and the Practice Core's provenance file. A decision record on this repository may give ids, paths and names as evidence; one that travels to other repositories may not.
- **Name an open set by its kinds,** with dated examples. Let nothing rest on a count, or have it worked out when it is read. A live count has its date beside it.
- **A claim of scope says what was looked at, how and when.** For work not yet run, say what must hold and what starts it, not the command or its output.
- **What was seen and what to do stand on two lines:** the first with its time and who saw it, the second with the test to run and what each answer means. Ask of each line whether its reader will act on it or only know it. Where a fact keeps going stale, write the test that finds it; a test can go wrong too, only more slowly.
- **A text that stays cites no plan, ticket, thread record or other text that will pass.** It says by itself what changed, and the plan cites it. The human engineer: "plans are ephemeral! ADRs are permanent. The ADRs are the source of truth, plans reference THEM". Decision records are among the texts that stay. An index, a log or a schema with a fixed address may be cited, and never an item in it.
- **The vision and the strategy pages name the decision record,** written first if there is none. A plan or a ticket that is cited there already is a defect.
- **A collaboration record cites another by its own id,** and not by a commit.
- **Before the push, search the lines that you added for the plan's words,** and give a ruling of the human engineer's by its date and not by what carried it.

## The other places of a changed fact

When a fact, a name or a direction changes, search for every sentence that carries it, in other words too, and mend each in the same landing. A stale copy is the next round's finding, or somebody acts on it.

- **Where to search:** the document itself, its sibling plans, the accepted decision records and the live plans. Where a boundary moved, name the search in the pull request.
- **A note that closes a question:** search for what still calls it open.
- **"As amended", "landed", "now says" and "as of"** name something in this change or already on the base. Write another lane's change as pending, by its number.
- **Before you move a text,** mend each pointer into it, and its own "above" and "below".
- **Mend what produces the text too:** the generator, the template, or the step of a skill. A log that had been retired was written for three more months, since a skill still told agents to. Generate what you can, and correct the present copy meanwhile.
- **A dependency, a vendor's rule or a setting that changes under documents resting on it** gets its follow-up from whoever sees it, at that moment, as a step of a plan.
- **A direction that the human engineer corrects:** plans, queues, tickets, records and maps carry it too. Keep the facts and the work that stay true, and name the new place of each. The human engineer: "don't preserve wrong directions just because they happened, equally, don't throw away useful work".
- **A limit that is lifted:** correct every place that carried it, and tell each session that you saw acting on it. A newer entry under an old one does not take the old one back.
- **Before the part of a correction that cannot be undone,** say the policy back to whoever gave it. A permission that was read as an order deleted six weeks of archive within the hour.

## Name the source

Credit whatever is taken from outside at the place that uses it, with a link that works, and say how ours differs.

- **A private source has no link.** Say that no public address exists, and give the name that the human engineer gives it, its path and how it reached us.
- **What came from another repository of the Practice** is "in a Practice repo": say only how it reached us and how ours differs. A passage about a particular one is made general, or goes. The human engineer: "You can say a given Practice repo, or in a Practice repo, and never, ever, refer to a specific instance". Castr is named, since it will be joined into OCE.
- **Give the citation that each source asks for,** in [`ATTRIBUTION.md`](../../../../ATTRIBUTION.md). Keep no list of single contributors: the work is a group effort.
- **A person's e-mail address** stands in the `contributors` field of the relevant `package.json`, and nowhere else.

## No swearing in public

No swear word stands in a tracked file of the Practice (`.agent/`) or of the key documents, such as the root README and CONTRIBUTING, the human engineer's quoted words included: the repository is public, and an exact quotation carries the word into it.

- **A record keeps the sentence with a censored word in its place,** as in The Good Place: fork, shirt, bench. A decision record, and guidance that takes the place of a rule, carries neither, and marks the gap.
- **Research notes and captured probe data under `.agent/` are among them.** An experience file keeps its words as captured: "exclude the experience files, it would be dishonest to censor those".
- **Content is never read for this:** the site's content and entity graph, the CV, the LinkedIn drafts, curriculum data, design captures, generated packages. The human engineer: "the swearing check should apply only to the Practice and key documentation, nothing else, and never to content".
- **History is not rewritten for it,** and memory on one computer may keep the exact words.

## Say what holds now

Which text is corrected, which is replaced and which keeps its words is on the main page of [`one-home`](../../../../.agent/skills/knowledge/one-home/SKILL-CANONICAL.md).
