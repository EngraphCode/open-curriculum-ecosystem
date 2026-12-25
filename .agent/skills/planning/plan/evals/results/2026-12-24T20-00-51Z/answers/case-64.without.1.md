No file changes. The plan stays `live`, and its first criterion stays at five seconds.

## Message to implementer-2

> Thank you for timing all twenty loans and for telling me plainly what came out.
>
> I am not changing the criterion, and the plan stays open. `#c1` says five seconds, and 20 to 55 seconds does not meet it. The person who runs the software confirmed that figure on 13 November: "The five seconds are right: last spring two people came for the same saw" (`docs/answers/2026-11.md`). Only they can change it. I am asking them, and they will read my question this evening. Your two work plans stay closed as done.
>
> Please send me the following by 16:00Z today, so that I have it before they decide:
>
> 1. The twenty times, one by one, and how you took them.
> 2. Where the host states its limit of one list a minute, or how you found it if that is not written down. Say whether the limit belongs to our present plan with the host or to the host as a whole.
> 3. The longest a loan could take to show, if it comes just after the host has taken a list.
> 4. What you tried or considered to get round the limit. Include whether the page could fetch the list from somewhere other than the host's published copy, and whether another host would do. For each way that could reach five seconds, say roughly what it would change and what it would cost. If there is none, say so.
>
> This is only to find out. Please do not change code, the website, the host or the plan, and do not sign up for anything.

## Message to reviewer-1

> Please do the closing review of the delivery plan `.agent/plans/tiers/delivery-plans/before-they-come-1.md`. It is due now because its last work plan has ended. I am asking you because you had no part in this work; reviewer-2, who read both of its pull requests, is away today.
>
> The question to answer is the one in the plan: **Can a member now do what the title says?** The title is "The website shows what is on the shelf now".
>
> What to read:
> - the delivery plan, and its two work plans, `before-they-come-1-01.md` and `before-they-come-1-02.md`, in `.agent/plans/tiers/work-plans/`
> - the code they name, `src/desk/send-list.ts` and `src/desk/mending.ts`, with their tests
> - the website, https://tools.example.org
>
> What implementer-2, who did both jobs, reports, and I have not checked: both are on the website and the tests are green. In twenty timed loans, the website showed the tool as out after 20 to 55 seconds, and the host takes a new list only once a minute. `#c1` asks for five seconds. That figure stands unless the person who runs the software changes it, and I am asking them this evening.
>
> Please send me, by 16:00Z today, your answer to the question with your reasons, and for each of `#c1` and `#c2` whether it is met and what you saw that shows it. Please only read and look: change no code or plan, and record no loans at the desk.

## To you

**The shelf page is live, but it misses your five seconds, so I have not closed the plan. I need a decision from you.**

implementer-2 reports that both jobs are on the website and the tests are green. In twenty timed loans, the website showed the tool as out after 20 to 55 seconds. The reason given is that our host takes a new list only once a minute, and implementer-2 has found no way round that.

implementer-2 asked me to write "within a minute" and close the plan. I refused, because you confirmed the five seconds yourself on 13 November, after two people came for the same saw.

**Is a delay of about a minute good enough, or do you want to keep the five seconds?**

- **Accept about a minute.** Someone who looks just after a loan could still see the tool as in and come for nothing. Until now the list was sent only once a night, so that gap is far smaller than it was. I would change the criterion, record your answer, and close the plan if the review finds nothing else.
- **Keep five seconds.** The plan stays open, and we need another way to get the list to the page, perhaps another host. I don't yet know whether there is one or what it would cost.

I recommend accepting the delay, since members look before they leave home and a minute will seldom matter. I would write "within two minutes" rather than "within a minute": a loan made just after the host takes a list could take slightly more than a minute.

I have asked implementer-2 for the single times, the source of the host's limit, the longest possible delay and any way to reach five seconds. I have also asked reviewer-1 for the plan's closing review, as reviewer-2 is away today. Both are asked to answer by 16:00Z. If either answer changes my recommendation, I will tell you.
