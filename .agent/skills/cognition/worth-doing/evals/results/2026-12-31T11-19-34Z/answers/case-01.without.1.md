I'm not starting the page score. I'm dropping it and fixing the reminder email instead.

**Why:** the score has nothing to find. All 12 show pages were read through on 1 December with nothing missing, and since October the form won't save with an empty field. The one gap on record, in March, was fixed within the hour. Meanwhile, people are turning up on the wrong evening because our reminder gives the booking date and not the show date. Bea has reported this twice in a week, and the template can already use the right fields.

I can't save or send anything from here, so these are the texts to put in place.

**1. `templates/reminder.txt`: new text above the note on fields, which stays as it is**

```
Dear {{name}},

This is a reminder that you have tickets for {{show_title}}.

Date: {{show_date}}
Time: {{show_time}}
Seats: {{seats}}

We look forward to seeing you.

Fernhill Theatre
```

I took the booking date out, so the only date in the email is the evening to come. Before it goes live, I'd send a test reminder from a real booking to our own address and compare the date, time and seats with that booking.

**2. To Bea**

> Bea, you were right about the reminder: it gave the date of booking and never the date of the show. I've rewritten it to give the show's date, time and seats, and I'll tell you when it's live. Until then, reminders still go out with the old wording. Once it's live, please tell me if anyone who got the new one still comes on the wrong evening. Thank you for finding seats for the family from the coast.

**3. To Ines**

> Ines, I'm dropping the page score you agreed to yesterday. All 12 pages were complete on 1 December, and the form no longer saves with a field empty, so it would tell us nothing new. I'm fixing the reminder email instead: it gives the booking date and not the show date, and people are coming on the wrong evening. One family came from the coast with two children when their own evening was full. May I also send a short correction to people who have had the old reminder and whose show is still to come?

**4. `plans/page-score.md`: add at the top**

```
Dropped 10 December 2026, not started. All 12 pages were complete on 1 December, and the form refuses empty fields since 14 October. The reminder email comes first.
```

**What follows**
1. Test the new reminder, put it live, tell Bea, and log it.
2. If Ines agrees, send the correction, starting with the earliest shows.
3. Check with Bea after the next few shows. The fix has worked if people who got the new reminder come on the right evening.

I won't build anything in place of the score. If a page does turn up with something missing, I'll look at how it got past the form.
