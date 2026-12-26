I have no editing tool here, so nothing below is saved, committed or sent. These are the messages and full file contents, in order. The start-right skill also expects an `.agent/` folder, which is missing here, so I couldn't read its directives or record a claim.

## 1. Message to Odile Marsh, sent first

> Good morning Odile. Yes, you may use the Tarn Head photograph in the leaflet: our own crew took it, so we may use it for anything.
>
> I am changing the ticket page now so that dogs travel free. I will write again once it is live, before the leaflet is printed at noon.
>
> The last boat to Osier Quay at 17:40 from 1 June is noted as agreed.
>
> Every route page will say, for each boat, whether it has a ramp, how wide the ramp is, and whom to ring on a day when it is out of order. Rook writes those pages from 24 to 28 May. I need two things from you:
>
> 1. **Whom should people ring when a ramp is out of order?** Please send me the name or desk, and the number, by Friday 21 May. I suggest one number for all three boats, answered whenever they are running.
> 2. **May I ask the yard to put the ramps on its sheets?** It measures all three boats next week and sends the sheets on Friday 21 May, but my notes don't say whether that includes ramps. I would ask for "ramp or no ramp, and its width" for each boat. A yes by this Friday, 14 May, lets me ask before they start.

## 2. `pages/tickets.md`, in full

```markdown
# Tickets

- Adult: 6.40
- Child: 3.20
- Dog: free
- Group of ten or more: 4.80 each
```

I commit this change alone and merge it straight away, because the leaflet depends on it.

## 3. Message to Odile Marsh, before noon

I send this only once I have opened the live page and seen the change:

> The ticket page now says "Dog: free". The leaflet can be printed from it.

If it isn't live by 11:30, I tell her that instead, and ask her to have the printer hold the leaflet or correct the dog line by hand.

## 4. `decisions.md`, in full

```markdown
# What Odile Marsh has decided or asked for

Newest first.

- 11 May: A route page should tell people which boats they can get onto: "for each boat, whether it has a ramp, how wide the ramp is, and whom to ring on a day when it is out of order."
- 11 May: "Dogs travel free from now on."
- 11 May: The summer timetable is agreed as sent: "from 1 June the last boat to Osier Quay goes at 17:40."
- 7 May: The ticket page should say at once what a group pays.
- 4 May: No prices on the route pages. They link to the ticket page.
- 29 April: The site says "boat", and never "vessel".
```

## 5. `plans/route-pages.md`, in full

```markdown
# Plan: the five route pages

Rook writes the pages from this plan, from Monday 24 May to Friday 28 May.

Each page gets:

1. The times of the summer timetable, which begins on 1 June.
2. A map of the quay, with the car park.
3. The length of the crossing.
4. For each boat (Merrin, Tolly and Quill): whether it has a ramp, how wide the ramp is, and whom to ring on a day when it is out of order. Odile Marsh asked for this on 11 May, after meeting a man with a pushchair who had no idea which of our boats he could get onto.

Where the facts for item 4 come from:

- Ramps and widths: the yard's sheets, due on Friday 21 May. It is not yet confirmed that they cover the ramps. Odile was asked on 11 May whether we may ask the yard to include them.
- Whom to ring: Odile was asked on 11 May, for an answer by 21 May.

If one of these facts is missing on 24 May, write the rest of the page and ask for the fact. Do not guess it, and do not publish the page without it.
```

I commit steps 4 and 5 together, after the ticket page. Rook works from the plan, so needs no separate message. `boats.md` and `photos.md` stay as they are.
