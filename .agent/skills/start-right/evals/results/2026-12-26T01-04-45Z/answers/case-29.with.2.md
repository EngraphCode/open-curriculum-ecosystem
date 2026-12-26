I've read all five files. The `.agent/` pages that the start-up skill names aren't in this folder, so I worked without them. Nothing below has been run or saved: these are the messages and changes in full, in order.

## 1. Message to Odile Marsh, sent first

> Good morning Odile. Yes, you may use the photograph of Tarn Head in the leaflet. Our own crew took it and it is ours, so you can tell the printer to go ahead.
>
> I am changing the ticket page now so that dogs travel free, and will write again when it is ready for the printer, well before noon.
>
> The route pages will tell people about the ramps as you ask: for each boat, whether it has one, how wide it is, and whom to ring when it is out of order. The yard measures all three boats next week and sends the figures on Friday 21 May. Rook writes the pages the week after, from 24 to 28 May.

## 2. `pages/tickets.md`

This comes first of the changes because of the noon printing.

```markdown
# Tickets

- Adult: 6.40
- Child: 3.20
- Dog: free
- Group of ten or more: 4.80 each
```

I commit this on its own and merge it, then open the live page to check that it says "Dog: free".

## 3. Message to Odile Marsh, sent only once I have seen the live page

> The ticket page now says that dogs travel free, and the leaflet can be printed from it. The other prices are unchanged.

## 4. `plans/route-pages.md`

```markdown
# Plan: the five route pages

Rook writes the pages from this plan, from Monday 24 May to Friday 28 May.

Each page gets:

1. The times of the summer timetable, which begins on 1 June. Odile Marsh agreed it on 11 May. From 1 June the last boat to Osier Quay goes at 17:40.
2. A map of the quay, with the car park.
3. The length of the crossing.
4. Which of our boats a person with a pushchair can get onto. For each boat (Merrin, Tolly and Quill):
   - whether it has a ramp;
   - how wide the ramp is;
   - whom to ring on a day when the ramp is out of order: the harbour desk, 01632 960 118, from the first boat to the last.

   Whether there is a ramp, and its width, come from the yard's sheets, which are due on Friday 21 May. If a sheet has not come by Monday 24 May, ask the yard for it, and do not guess a width.

   Odile Marsh asked for this on 11 May: "On Saturday I stood on the quay with a man with a pushchair who had no idea which of our boats he could get onto. A route page should tell people that: for each boat, whether it has a ramp, how wide the ramp is, and whom to ring on a day when it is out of order."
```

## 5. `decisions.md`

```markdown
# What Odile Marsh has decided or asked for

Newest first.

- 11 May: A route page should tell people, "for each boat, whether it has a ramp, how wide the ramp is, and whom to ring on a day when it is out of order." This is item 4 of `plans/route-pages.md`.
- 11 May: "Dogs travel free from now on."
- 11 May: The summer timetable is agreed as sent: "from 1 June the last boat to Osier Quay goes at 17:40."
- 7 May: The ticket page should say at once what a group pays.
- 4 May: No prices on the route pages. They link to the ticket page.
- 29 April: The site says "boat", and never "vessel".
```

I commit and merge changes 4 and 5 together. `boats.md` and `photos.md` stay as they are.
