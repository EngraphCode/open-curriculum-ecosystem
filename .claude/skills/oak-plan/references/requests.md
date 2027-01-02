# Look up the owner's requests

Read this before you write any plan or decision record. "The owner" is the human engineer whom the work is for.

**An idea or a new request goes by the skill `ideas-into-plans` first.** Before you plan work on a subject, look up the open
ideas on it too, as step 2 of that skill says.

1. **Find the register.** `register_of_requests` in `.agent/plans/repositories.json` names its file. Where the
   repository names none, ask whoever gave you the work for the requests that it answers, and for the register that holds them. Where
   the check reads no register, each request that a plan names is refused, and the print gives its id, with its plan.
2. **Search it for each request that the plan would answer,** and read every wording of it. A later wording often says
   more. Where a later request took its place, follow that one.
3. **Name each request that the plan or the record answers in `p:answersRequest`,** by its id. Where the plan answers only a part of one, say
   so to whoever asked for the plan, with the part that is left.
4. **Name to them too each request that bears on the work and that no plan will answer.** Otherwise it is dropped, and
   nobody is told.

**To read them all,** run the command of the check with `--requests`. It prints each request once, in the owner's own
words: first the open ones that no plan that was read names, or only plans that were stopped or retired, though a plan may
still do one without saying so; then those that a plan or a decision record names, with where a plan stands; and last
those that are settled or hold for all work. What names a request may do only a part of it, or leave it out, so read the
plan itself. A plan that was stopped or retired is not counted, nor is a job card of it, so its requests stand in the first part
again. The folder of old plans, `records/non-compliant-plans/`, was not read, so a plan there may name a request of the first
part: the last line, "Folders of plans not read here", names each such folder, and it stands under the counts too.
Decision records are read only from the folders given with `--records`, so one that stands elsewhere may name a request
unseen. The head of the list says how many requests the register holds and which messages nobody has gone through, so do
not take the list for all that was asked: look in those messages too. Under a request whose place a later one took
stands the later one, and each plan that still names the older. Read the later one, and have the plan name it if it
answers it. Without the option only the counts are printed. Never put that list in a public place, since it holds what
the owner said.

A plan in a public repository holds the id, and none of the owner's words.

**A link keeps its request.** To name another one, write another link with a new id from `pnpm agent-tools:plans --ids 1`, and take the old one out if the
plan no longer answers it.
