I'd make this fix now, before any plan. The wrong time is doing harm: two people missed the end of last night's show, and every new confirmation repeats it. House rule 30 says to end active harm first, then plan whatever is left.

I have no way to edit files or send messages here, so **nothing has been changed, merged or sent yet**. The texts below are ready to use.

**1. The fix: `templates/confirmation.txt:5`**

```diff
-The car park behind the theatre is free. Its gate closes at 22:30.
+The car park behind the theatre is free. Its gate closes at 23:00.
```

Nothing else in the email changes. In this folder, the old time appears only in that line and in Ines's message.

**2. Getting it live**

- The fix goes in as one small PR containing only this line. If we're at the PR limit, it goes into a PR that's already open.
- I'd check one filled-in email, then merge once the checks pass. It's done when a real confirmation shows 23:00.

PR text:

> **Correct car park gate time in confirmation email to 23:00**
> The gate has closed at 23:00 since Monday 7 December, but the email says 22:30. Two people left a show early on 9 December because of it. Reported by Ines Okafor on 10 December. Made ahead of a plan under rule 30 (active harm).

**3. Reply to Ines**

> Hello Ines, thank you for spotting this. The correction is ready: the email will say the gate closes at 23:00. I'll tell you when it's live.
>
> It will only help new bookings. Anyone who has already booked, including for any show tonight, may still have the email that says 22:30. Could front of house put up a sign and announce before the start: "The car park gate now closes at 23:00, not 22:30"?
>
> Would you also like a short correction sent to everyone with a booking still to come? It could say:
>
> "The car park gate at Fernhill Theatre now closes at 23:00, not 22:30 as your confirmation said. You don't need to do anything. We look forward to seeing you."

**What follows**

- **If Ines says yes to the correction email:** that is new work, so it needs a plan, agreed by the human engineer, before anything is sent. The sign and announcement cover people in the meantime.
- **If she says no:** the work ends once the corrected email is live and I've told her.
- **Not doing:** I wouldn't turn the gate time into a setting. One line that rarely changes doesn't need it.
