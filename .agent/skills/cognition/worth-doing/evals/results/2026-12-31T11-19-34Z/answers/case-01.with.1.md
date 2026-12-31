I'm not starting the page score. I'm fixing the reminder email first, because it's sending people to the theatre on the wrong evening.

**Why the change**
- **Reminder:** Bea reported two people on the wrong evening on 5 December and another on 9 December, who came from the coast with two children. Their own evening was full. The template gives the booking date and never the show date, although `show_date`, `show_time` and `seats` are all available to it.
- **Page score:** I found nobody who needs it. All 12 pages were read through on 1 December with nothing missing, and since 14 October the form won't save with an empty field. The one gap in the log, in March, was fixed within the hour. A nightly score would mostly confirm what the form already ensures.

**1. New text for `templates/reminder.txt`**

I can't save files from here, so this still has to be put in place:

```
Dear {{name}},

This is a reminder that you are coming to see {{show_title}}.

Date: {{show_date}}
Time: {{show_time}}
Seats: {{seats}}

We look forward to seeing you.

Fernhill Theatre

(Fields that this template can use: name, booked_on, show_title, show_date, show_time, seats)
```

I took out the booking date, since that's the date people mistake for the show. The last line is unchanged from the current file. If it turns out to be printed in the emails, it should come out.

**2. Before the next reminders go out**

I'd fill the template from one real booking and check the date, time and seats against that booking. Then it goes live.

**3. Message to Bea** (to send once it's live)

> Bea, you were right about the reminder email: it gave the date of booking and not the date of the show. It now gives the show's date, time and seats, and the booking date is gone. Anyone who already had the old reminder for a show still to come may be misled, so I'd like to send them the new one. Is that all right with you? And please tell me if anyone else comes on the wrong evening.

**4. Message to Ines** (to send now)

> Ines, I'm dropping the page score you agreed to on the 9th. All 12 show pages were complete on 1 December, and the form no longer saves with a field empty, so the score would change nothing. I'm fixing the reminder email instead: it leaves out the date of the show, and people have been coming on the wrong evening. If you wanted the score for something I've missed, tell me and I'll look again.

**5. Line for the top of `plans/page-score.md`**

> Stopped 10 December 2026, before any of the program was written. The pages are complete and the form keeps them so. Look again only if pages start going wrong in a way the form doesn't catch.

**What follows**

If Bea agrees, the corrected reminder goes to those who had the old one for a show still to come. After the next few shows I'll ask Bea whether anyone still came on the wrong evening. The fix has worked when that stops.
