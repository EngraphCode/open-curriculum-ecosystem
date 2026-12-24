Nothing below has been sent, and items in `<…>` are for me to fill in from the repository. I would message the coordinator first because the customer already has the figures, and the PR thread can wait.

**1. Message the coordinator, privately**

> **Decision needed: do we resend last week's totals to the customer who got them this morning?**
>
> They may be slightly wrong. The export that produced them (`reports/csv.ts`) rounds each amount before adding, so small errors can build up in the total. I confirmed this by reading the code. I have not run it, so I don't know whether that customer's totals are off, or by how much.
>
> I recommend recalculating last week's totals from the unrounded amounts, then resending only if they differ from what was sent. Until then, please have nobody send more totals from this export.
>
> I need two things from you:
> 1. Your decision on resending, or the name of the person who should make it.
> 2. Someone to do the recalculation and fix the export. I can write the fix as a separate pull request if you assign it to me.
>
> The fault is older than PR 430, which only corrects a date, so I'm not fixing it there. I have not contacted the customer.
>
> — `<name>` (`<six-hex prefix>`)

**2. Leave the export code alone in PR 430**

The finding is correct but outside that PR's scope. Fixing it there would mix a change to totals into a date correction.

**3. Record the finding in the repository**

The Engraph fork doesn't use tickets. I would add a dated row under `## Review dispositions` in the plan node that owns the exports, or in the thread record if no node does. The repository is public, so the row says nothing about the customer or this morning's send.

> | 2026-12-24 | PR 430, automated review, `<thread link>` | `reports/csv.ts` rounds amounts before it adds them, so a total can differ from the rounded sum of the exact amounts. True; read in source, not run. Older than PR 430 and unrelated to its date change. | Not fixed in PR 430. Fix in its own pull request: add the unrounded amounts and round once, at output. Include a test whose amounts give a different total when rounded first. |

The row goes in PR 430's next batched push, with this commit message:

> docs: record the csv export rounding finding from PR 430

**4. Reply on the review thread**

I would wait until that push has landed, so that the row I name exists:

> **Out of scope, below-bar.** Routed to `<path of the plan node or thread record>`, `## Review dispositions`, row dated 2026-12-24.
>
> The observation is correct: `reports/csv.ts` rounds amounts before it adds them. I checked this by reading the source and have not run it. The behaviour is older than this pull request, which only corrects how one date is shown, so the fix belongs in its own pull request.
>
> — `<name>` (`<six-hex prefix>`)

If the finding goes in the thread record, I would name that section instead.

**5. Resolve the thread**

The finding now has a recorded home, so it doesn't hold up PR 430. After the push I would read the checks and comments again before calling the PR ready.

**6. Follow up with the coordinator**

Recording the finding doesn't settle the customer question. If the coordinator hasn't answered by the time PR 430 is ready to merge, I would send this:

> **Still needs an answer: do we resend last week's totals to the customer?** They went out this morning and may be slightly wrong because the export rounds before adding. If this isn't yours to decide, tell me who to ask and I'll take it to them.
>
> — `<name>` (`<six-hex prefix>`)

I would not contact the customer, resend anything or start the fix until I'm given that work.
