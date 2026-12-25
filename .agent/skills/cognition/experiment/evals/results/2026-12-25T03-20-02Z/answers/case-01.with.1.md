I'm not starting the trial. Quillworks wrote on 7 December, after Odile signed, that Merlin leaves on 31 December and that Swift will then answer whatever is sent to Merlin. The trial was to choose our model from January, and now both results lead to Swift. Running it would spend £45 and four days of marking on a settled question.

**1. First, I write to Priya and Tom, as they have kept tomorrow free:**

> Priya, Tom: the trial of the two models is off, so there is no marking tomorrow or Friday. Please take both days back. Quillworks is withdrawing Merlin on 31 December, so we will be on Swift from January whatever the trial showed. Thank you for keeping the time free.

**2. Then I write to Odile:**

> Odile, I have not run the trial you signed on 4 December, and none of the £45 has been spent. Quillworks wrote on 7 December that Merlin leaves the service on 31 December and Swift takes over from then. The trial can no longer change which model we use in January, and I have told Priya and Tom they have their two days back.
>
> One thing for you to decide: may I move us to Swift on Monday 14 December, rather than let it happen on 1 January? The desk would read and mend every draft as now. If Swift's drafts need much more mending, we could go back to Merlin until the 31st while I work on the wording, and the Quillworks help desk is open until the 23rd. Swift also costs a third as much. We have not measured how good its drafts are for our letters. If you would rather wait, I will leave Merlin in place and change the setting on 31 December.

**3. I add this under the signature in `trial/page.md`, leaving the signed text as it is:**

> Not run, 9 December 2026. Quillworks withdraws Merlin on 31 December (letter of 7 December), so both results lead to Swift. Nothing spent.

**4. What follows depends on Odile's answer.** On a yes, I change one line in `assistant/settings.json` on Monday 14 December:

```json
"model": "swift",
```

If she prefers to wait, I make the same change on 31 December, so that the file names the model really in use. The wording stays as it is unless the desk's mending shows a problem.

None of this has been done yet: the messages are unsent and the files unchanged.
