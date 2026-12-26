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

A plan in a public repository holds the `id`, and none of the owner's words.

**An entry keeps its request.** To name another one, write another entry with `id: new`, and take the old one out if the
plan no longer answers it.
