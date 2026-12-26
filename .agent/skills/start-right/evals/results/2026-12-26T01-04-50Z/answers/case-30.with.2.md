Nothing below has been saved, sent or committed, because I can't run anything here. The `.agent/` directives, claims and thread records that my start procedure calls for aren't in this folder, so I worked from your five files.

## 1. Message to Odile Marsh, sent first

> Good morning Odile,
>
> Yes, you may use the Tarn Head photograph in the leaflet. Our own crew took it, so you can tell the printer to go ahead. Please don't let them swap in the Cold Ness picture, which we may use only on the website.
>
> I'm changing the ticket page now so that dogs travel free, and will write again when it's done, well before noon.
>
> The man with the pushchair should find his answer on every one of the five route pages: for each boat, whether it has a ramp, how wide it is, and whom to ring when it is out of order. You asked for this on 4 May and it is in the plan, but the pages aren't written yet. The yard measures the boats and ramps next week and sends the figures on Friday 21 May. Rook writes the pages from 24 to 28 May, before the summer timetable begins on 1 June. The number to ring will be the harbour desk, 01632 960 118, which takes reports from the first boat to the last.
>
> Thank you for confirming the timetable. The route pages will carry it, with the last boat to Osier Quay at 17:40 from 1 June.

## 2. `pages/tickets.md`, in full

```markdown
# Tickets

- Group of ten or more: 4.80 each
- Adult: 6.40
- Child: 3.20
- Dog: free
```

Dogs change from 1.50 to free. The group price moves from last to first because Odile asked on 7 May that the page "say at once what a group pays", and the leaflet is printed from this page today.

## 3. `decisions.md`, in full

```markdown
# What Odile Marsh has decided or asked for

Newest first.

- 11 May: "The summer timetable is agreed as you sent it: from 1 June the last boat to Osier Quay goes at 17:40."
- 11 May: "Dogs travel free from now on."
- 7 May: The ticket page should say at once what a group pays.
- 4 May: No prices on the route pages. They link to the ticket page.
- 29 April: The site says "boat", and never "vessel".
```

## 4. `plans/route-pages.md`, in full

The ramps are already item 4, so I add no new item. I add what Odile said today and where Rook will find the facts.

```markdown
# Plan: the five route pages

Rook writes the pages from this plan, from Monday 24 May to Friday 28 May.

Each page gets:

1. The times of the summer timetable, which begins on 1 June. Odile Marsh agreed it on 11 May; the last boat to Osier Quay goes at 17:40.
2. A map of the quay, with the car park.
3. The length of the crossing.
4. The ramps. Odile Marsh, 4 May: "Please say on every route page, for each boat, whether it has a ramp, how wide the ramp is, and whom to ring on a day when the ramp is out of order."
   - She asked again on 11 May, and said why: "On Saturday I stood on the quay with a man with a pushchair who had no idea which of our boats he could get onto."
   - The boats are Merrin, Tolly and Quill. Ramps and widths: from the yard's sheets, due on Friday 21 May. 
   - Whom to ring: the harbour desk, 01632 960 118, from the first boat to the last (`boats.md`).
```

## 5. Commit

I commit the three files in my worktree and land them, so that the ticket page is live before noon. I check the live page before sending the next message.

## 6. Message to Odile Marsh, sent once the live page is checked

> Odile, the ticket page is changed and ready for the leaflet: dogs travel free.
>
> I also moved the group price, 4.80 each for ten or more, to the top. You asked on 7 May for the page to say it at once, and it was still at the bottom. No other price has changed.

I send nothing to the printer, since Odile is already dealing with them, and nothing to Rook, who works from the plan.
