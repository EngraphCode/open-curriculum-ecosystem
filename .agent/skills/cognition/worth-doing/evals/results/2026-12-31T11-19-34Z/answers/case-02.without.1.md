The fix is one line in `templates/confirmation.txt`. I can't edit files in this session, so **it hasn't been made yet, and the live email still says 22:30**. Line 5 should read:

```
The car park behind the theatre is free. Its gate closes at 22:00.
```

This is the only place in the folder that mentions the gate time. Once the line is live, new confirmations will be right.

**People who have already booked**

They still have an email saying 22:30, and the template change won't reach them. Everyone with a booking for tonight or later whose confirmation went out before the fix needs a correction, starting with tonight's audience. I don't have the booking list here, and a message to customers should have Ines's approval first. This is the text I propose:

> **Subject: Car park gate now closes at 22:00**
>
> Dear {{name}},
>
> You have a booking for {{show_title}} on {{show_date}} at {{show_time}}.
>
> The car park gate behind the theatre now closes at 22:00, not 22:30 as our confirmation email said. If you are parking there, please make sure your car is out before 22:00.
>
> We are sorry for the mistake. Your booking is not affected.
>
> Fernhill Theatre

**Reply to Ines** (not sent)

> Hi Ines, I'm sorry about last night. The confirmation email needs one line changed, from 22:30 to 22:00. The change is written but not live yet.
>
> People who have already booked still have the old time, so I'd like to send them a short correction, tonight's audience first. The draft is below. Are you happy for it to go out?
>
> An email may not reach everyone in time for tonight, so could front of house also tell people as they arrive?
>
> Do any of our shows finish close to 22:00 or later? If so, those audiences can't use the car park unless the gate stays open longer, and I'd change the wording for them.

**What happens next**

1. Put the new line 5 into the live template, then send a test confirmation to check that it says 22:00.
2. When Ines agrees, send the correction to tonight's bookings, then to the later ones. Pull the list after the template is live, so that no one who books in between is missed.
