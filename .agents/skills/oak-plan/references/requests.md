# Look up the owner's requests

Read this before you write any plan or decision record. "The owner" is the human engineer whom the work is for.

1. **Find the register.** `register_of_requests` in `.agent/plans/repositories.json` names its file. Where the
   repository names none, ask whoever gave you the work for the ids of the requests that it answers.
2. **Search it for each request that the plan would answer,** and read every wording of it. A later wording often says
   more. Where a later request took its place, follow that one.
3. **Name each request that the plan or the record answers in `requests`,** by its `id`. Where the plan answers only a part of one, say
   so to whoever asked for the plan, with the part that is left.
4. **Name to them too each request that bears on the work and that no plan will answer.** Otherwise it is dropped, and
   nobody is told.

**To read them all,** run the command of the check with `--requests`. It prints each request once, in the owner's own
words: first the open ones that no plan takes, which wait for a plan; then those that a plan takes, with that plan and
where it stands; and last those that are settled or hold for all work. A plan that was stopped takes none, so its
requests stand in the first part again. Without the option only the counts are printed. Never put that list in a public
place, since it holds what the owner said.

A plan in a public repository holds the `id`, and none of the owner's words.

**An entry keeps its request.** To name another one, write another entry with `id: new`, and take the old one out if the
plan no longer answers it.
