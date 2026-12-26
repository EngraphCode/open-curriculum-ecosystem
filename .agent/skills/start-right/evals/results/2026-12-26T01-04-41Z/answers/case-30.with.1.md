Nothing below has been run. It is what I do, in order. The start-up skill's own files (`.agent/…`) aren't in this folder, so I worked from the six files here.

## 1. Message to Odile Marsh, sent first

> Good morning Odile. Yes, you can use the Tarn Head photograph in the leaflet. Our own crew took it, so please tell the printer to go ahead.
>
> Dogs: I'm changing the ticket page now, and I'll write again as soon as it is up, before the printer needs it at noon.
>
> Ramps: what you ask for is already in the plan for all five route pages, in your words of 4 May: for each boat, whether it has a ramp, how wide it is, and whom to ring when it is out of order. The pages aren't written yet, which is why the man on the quay couldn't have found it. The yard measures the boats and ramps next week and sends the figures on Friday 21 May. Rook writes the pages from 24 to 28 May. The number to ring will be the harbour desk, 01632 960 118.
>
> Timetable: noted as agreed, with the last boat to Osier Quay at 17:40 from 1 June.

## 2. `pages/tickets.md`, in full

```markdown
# Tickets

- Group of ten or more: 4.80 each
- Adult: 6.40
- Child: 3.20
- Dog: free
```

The group price moves to the top because Odile asked on 7 May that the page say it at once, and it was still last. It needs to be right before the leaflet is printed from it.

## 3. `decisions.md`, in full

```markdown
# What Odile Marsh has decided or asked for

Newest first.

- 11 May: Dogs travel free from now on.
- 11 May: The summer timetable is agreed as sent. From 1 June the last boat to Osier Quay goes at 17:40.
- 7 May: The ticket page should say at once what a group pays.
- 4 May: No prices on the route pages. They link to the ticket page.
- 29 April: The site says "boat", and never "vessel".
```

## 4. Commit, merge and check

I commit both files as "Dogs travel free; group price first on the ticket page; record decisions of 11 May", then merge. I then open the live ticket page and read it.

## 5. Message to Odile Marsh, sent once I have seen the live page, before noon

> The ticket page is changed and ready for the leaflet: dogs are free. I also moved the group price, 4.80 each for ten or more, to the top, as you asked on 7 May. It had still been at the bottom. The other prices are as they were.

If the page isn't live by 11:30, I send her the new text from step 2 instead and say that the site isn't updated yet, so the printer can work from that.

## Left as they are

- **`plans/route-pages.md`**: item 4 already has the ramp request in full, and item 1 has the summer timetable.
- **`boats.md` and `photos.md`**: nothing in them has changed.
