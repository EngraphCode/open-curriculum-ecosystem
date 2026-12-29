The delivery plan can't be ended today. On 2026-10-06 Marta asked for two things (`docs/owner/what-marta-asked.md`), and the plan carried only the first:

- **Done:** no machine goes out untried. tern-2b8 found this met.
- **Missing:** whoever takes a machine home can read on it when it was last tried, and by whom. This isn't in the plan's criteria, the program or the desk page, so the review never tested it. The only label in the desk page is a red one, for machines that don't run.

The plan stays `live` and gains the missing criterion. Marta has already asked for this, so it needs no new decision from them.

## Files that change

**1. `.agent/plans/tiers/delivery-plans/machines-at-home-1.md`**

Line 5 becomes:

```yaml
version: new
```

`state: live` on line 6 stays. After line 21, the end of the first criterion, add:

```yaml
  - id: new
    text: Whoever takes a machine home can read on the machine itself when it was last tried, and by whom.
    proofs:
      - id: new
        kind: observation
        shows: the next ten machines lent, each looked at as it leaves the desk; it is not met if one of them lacks the day of its last trial or the name of who tried it
```

Line 54 becomes:

```markdown
Every machine that has come back will be run once before it goes out again. Some now go out broken, and nobody knows until a member is at home with one. A helper tries them all on Thursday evening, and the program holds back each one that has not been tried. A label on the machine says when it was last tried, and by whom, so that the member can trust it.
```

Line 58 becomes:

```markdown
Takes on the trial of each machine, on Thursday evenings at the bench, and the label that tells of it. Leaves the mending to the workshop.
```

Before the commit, stage the change and run `pnpm agent-tools:plans --stamp`, which replaces each `new`. Then run `pnpm agent-tools:plans` and mend any error.

**2. `docs/work/machines-at-home-1.md`**

After line 5, add:

```markdown
- 2026-12-29T10:00:00Z, the Coordinator who took over from wren-9c1: the plan is not ended. Held against Marta's words of 2026-10-06, it left out the second half: that whoever takes a machine home can read on it when it was last tried, and by whom. The review of 2026-12-28 found the one criterion met, and that stands. The missing half is now a criterion, and the plan stays live. Next is a second work plan: a paper label tied to each machine, on which the helper writes the day and their name once it has run, and `docs/desk/trial.md` changed to say so. The plan ends when somebody who did none of the work has read the new criterion as met, and has held the result against Marta's words.
```

No other file changes, is new or goes away. The review stays as tern-2b8 wrote it, and `machines-at-home-2` stays `named`. The second work plan has no file yet because it and the delivery plan must share ids that only the plans command can make. Writing it is my next step.

## Message to Marta

> Marta, the work on trying machines before they are lent is not finished. Half of what you asked for is working, and the other half has not been made.
>
> **Working:** no machine goes out untried. The program holds back each machine that comes back until a helper has run it and pressed a button. Someone who did none of the work compared the trials with the loans from 27 November to 27 December. All 64 loans had a trial before them.
>
> **Missing:** you also asked that whoever takes a machine home can read on the machine itself when it was last tried, and by whom. That was left out when the plan was written in October, and I found it today when I checked the plan against your own words. I'm sorry we didn't catch it sooner.
>
> **What happens next:** it is now in the plan. We intend to tie a paper label to each machine, and the helper will write the day and their name on it once the machine has run. The next Thursday trial evening falls on 31 December, so that is the earliest the labels could start. Someone who did none of the work will then look at the next ten machines lent, as they leave the desk. I will tell you it is finished only when all ten carry the day and the name.
>
> You don't need to decide anything. If you had something other than a paper label in mind, please tell me at noon.
