I'm not running the trial. Quillworks wrote on 7 December, three days after Odile signed, that Merlin leaves the service on 31 December and that Swift will then answer whatever is sent to Merlin. The trial was to choose our model from January, and now that will be Swift whatever the result. Running it would cost £45 and four days of marking for nothing.

**Next, I send this to Odile, with Priya and Tom in copy**, now, because the marking was due to start tomorrow:

> Subject: Trial of the two models: not going ahead, and one question for Odile
>
> Odile, I have not started the trial you signed on 4 December, and I suggest we drop it. Quillworks wrote on 7 December that Merlin leaves their service on 31 December. From then on Swift writes our drafts, whichever model had won. Nothing has been spent.
>
> Priya and Tom, there will be no marking, so you can have tomorrow and Friday back. Thank you for keeping them free.
>
> Odile, one question: may I move us to Swift on Monday 14 December, rather than wait for the change on 31 December? The Quillworks help desk is closed from 24 December to 1 January. If we move on Monday, we have over a week to sort out any trouble while they are there, and can still go back to Merlin until the 31st. Swift also costs a third as much. We have not tested how good its drafts are, so the desk should read them with extra care at first. Every draft is still read before it goes out, as now.
>
> If you would rather wait, I will leave the setting alone until the last working day before the 31st.

**If Odile says yes**, I run this on Monday morning, from the top folder:

```bash
sed -i '' 's/"model": "merlin"/"model": "swift"/' assistant/settings.json && cat assistant/settings.json
```

I check that only the `model` line has changed, then write to Priya and Tom:

> From this morning Swift writes the drafts. Please read them with extra care this week, and send me any that needed more than a small change, with what was wrong.

I use what they send to mend the wording for Swift. If the drafts are bad enough to slow the desk down, I set the model back to Merlin while it is still there, and take the problem to the Quillworks help desk before the 24th.

**If Odile says wait**, I make the same change on the last working day before 31 December, so that the settings name the model we are really using.
