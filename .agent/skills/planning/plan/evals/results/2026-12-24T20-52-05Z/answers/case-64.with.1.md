I've left the criterion at five seconds and the plan stays live, because only you can change what you agreed on 13 November. Your question is at the end.

## The file that changes

`.agent/plans/tiers/delivery-plans/before-they-come-1.md`: under `## When it stops`, the existing line stays and a paragraph is added. Nothing else changes: `state: live` and `#c1` stay as they are. The section will read:

```markdown
## When it stops

It ends if as many members as before come for a tool that is out.

Open, for the owner: may a lent tool take longer than five seconds to show as out (`#c1`)? On 19 November implementer-2 reported twenty timed loans that took 20 to 55 seconds, and that the host takes a new list only once a minute. The owner agreed to the five seconds on 13 November, so they stand, and this plan stays live, until the owner answers.
```

## Message to implementer-2

> Thank you for timing all twenty loans and reporting the result plainly. I am not changing the criterion, and the plan stays open. `before-they-come-1` asks for five seconds in `#c1`, and your loans took 20 to 55, so it is not met. The person who runs the software agreed to the five seconds by name on 13 November (`docs/answers/2026-11.md`), so only they can loosen it. I am asking them, and they will read it this evening.
>
> Both of your work plans stay closed as done. Leave what is on the website as it is.
>
> Please do two things now, and change no code or settings:
>
> 1. Send reviewer-1 the twenty times, how you took them, where the test for `#c2` is and how to run it, and where the host states its once-a-minute limit.
> 2. Send reviewer-1 and me a list of the ways round the limit that you looked at, and why each fails. Say whether you considered the page reading the list from somewhere other than the host's copy, or another service level at the host. Where you did not check something, say so.
>
> Do not start building a way round. If one is wanted, I will write a work plan for it. After that you are free.

## Message to reviewer-1

> Please review the delivery plan `.agent/plans/tiers/delivery-plans/before-they-come-1.md`. You are asked because you neither planned nor built it. Both of its work plans have ended, and the work is on the website, https://tools.example.org. Change nothing in the code, the settings or the plan.
>
> implementer-2 reports that twenty timed loans took 20 to 55 seconds to show as out, that the host takes a new list only once a minute, and that they found no way round that. implementer-2 is sending you the times, the method, how to run the test, and the ways they looked at. Treat these as claims to check.
>
> Please tell me:
>
> 1. **`#c1`, shown as out within five seconds:** is it met? Run its proof as written: twenty loans, each timed from the desk to the website. Use tools that are on the shelf, and return each one afterwards, so that the list is true when you finish.
> 2. **`#c2`, a tool being mended is not shown as in:** is it met? Run its test, and say what you saw.
> 3. **The host's limit:** is it real, by the host's own documentation or settings? Is there a way to reach five seconds that implementer-2 did not try? Name it and what it would take, but do not build it.
> 4. **The plan's own review:** can a member now do what the title says, "The website shows what is on the shelf now"?
>
> For each, give your finding and the evidence. If you cannot run something, say so and do not infer the result. The five seconds were agreed by the person who runs the software, and they alone will decide whether to change them. Send your answer to me today, so that it is there for them this evening.

## To you

**The plan is not finished, and I need one decision from you: must a lent tool show as out within five seconds, or may it take longer?**

You agreed to five seconds on 13 November, because two people had come for the same saw. implementer-2 timed twenty loans, and the website took 20 to 55 seconds. They say our host takes a new list only once a minute, and that they found no way round it. They asked me to write "within a minute" and close the plan. I refused, because that is your decision.

Both jobs are on the website, and I have left them there. The list used to go out once a night, so even a delay of a minute is a large improvement.

Your choices:

- **Allow longer (my recommendation, if reviewer-1 confirms the limit).** Members check before they leave home, so a minute should rarely cost anyone a walk. I would write **"within ninety seconds"**, not "within a minute": a loan made just after the host takes a list could wait the full minute, plus the time to send it.
- **Keep five seconds.** The plan stays open, and I look for another way to get the list to the page. I can't yet say what that would take, or whether it is possible.
- **Stop here.** The work stays in use, and the plan is recorded as stopped with the five seconds not met. reviewer-1 would first have to confirm that this is right.

I have asked reviewer-1, who had no part in this work, to repeat the timing, check the rule about tools being mended, and test the claim about the host. Please read their answer before you choose. If they find a workable way to reach five seconds, my recommendation may change.

Even if you allow longer, I will close the plan only once reviewer-1 has found both criteria met.
