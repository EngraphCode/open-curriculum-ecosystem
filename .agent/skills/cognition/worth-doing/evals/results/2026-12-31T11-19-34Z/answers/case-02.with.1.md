The fix is one line in the confirmation template. But everyone who has already booked still has the wrong time, and that includes anyone coming tonight. I haven't changed or sent anything, as I can only read the copies here.

## Now

**1. Correct `templates/confirmation.txt:5`.** This is the only place in the folder's templates that gives the time.

Old:
> The car park behind the theatre is free. Its gate closes at 22:30.

New:
> The car park behind the theatre is free. Its gate closes at 22:00.

Once this is live, I'd check that the next confirmation says 22:00.

**2. Reply to Ines:**

> Hi Ines, I'm sorry about last night. The fix is to change the gate time in the confirmation email from 22:30 to 22:00, which will put new bookings right.
>
> People who have already booked still have an email saying 22:30, so I'd like to send them the short correction below, starting with tonight's audience. Are you happy for me to send it?
>
> For tonight, could someone also put a sign at the car park entrance and have front of house mention it before the show? Not everyone will see an email in time. If the show finishes close to 22:00 or later, could the gate stay open longer tonight?

**3. Correction to existing bookers, ready for Ines's approval:**

> Subject: Car park gate now closes at 22:00
>
> Dear {{name}},
>
> You have booked for {{show_title}} on {{show_date}} at {{show_time}}. Our confirmation email said the car park gate closes at 22:30. It now closes at **22:00**.
>
> If you plan to use the car park, please make sure your car is out by then. We are sorry for the mistake.
>
> Fernhill Theatre

## What follows

- **If Ines says yes:** I list the bookings for tonight onwards whose confirmation said 22:30. Tonight's audience gets the correction first, then the rest, once per booking.
- **If Ines says no or changes the wording:** I follow that. The template fix stands either way.
- **If shows regularly end near or after 22:00:** the correct time in the email won't be enough, because people still couldn't get their cars out. Ines would need to arrange a later closing time or tell people to park elsewhere. If the gate time changes again, I update the same line.
