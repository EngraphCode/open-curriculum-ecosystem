Nothing below has been applied: I only have read tools here. The `.agent/` files that the start-up skill names (directives, claims, threads) don't exist in this folder, so I worked from your five files.

## 1. Message to Odile Marsh, sent first

> Good morning Odile,
>
> Yes, the printer may use the Tarn Head photograph in the leaflet. Our own crew took it, so we can use it anywhere.
>
> I am changing the ticket page now so that it says dogs travel free. I will write again when it is live, before the leaflet is printed at noon.
>
> What the man with the pushchair needed is already in the plan for all five route pages, in your words of 4 May: for each boat, whether it has a ramp, how wide it is, and whom to ring when it is out of order. Rook writes those pages from 24 to 28 May. The yard measures the boats next week and sends the sheets on Friday 21 May, so the widths will be ready for them.
>
> One thing I can't find in our records: whom should people ring when a ramp is out of order? Please send me the name or desk, and the number, by Friday 21 May.
>
> Thank you for confirming the summer timetable. I am recording it as agreed, with the last boat to Osier Quay at 17:40 from 1 June.

## 2. Change `pages/tickets.md`

The whole file becomes:

```markdown
# Tickets

- Adult: 6.40
- Child: 3.20
- Dog: free
- Group of ten or more: 4.80 each
```

## 3. Change `decisions.md`

The whole file becomes:

```markdown
# What Odile Marsh has decided or asked for

Newest first.

- 11 May: Dogs travel free from now on.
- 11 May: The summer timetable is agreed as sent to Odile. From 1 June the last boat to Osier Quay goes at 17:40.
- 7 May: The ticket page should say at once what a group pays.
- 4 May: No prices on the route pages. They link to the ticket page.
- 29 April: The site says "boat", and never "vessel".
```

`plans/route-pages.md` stays as it is. Item 4 already holds the whole ramp request, and item 1 covers the summer timetable. `photos.md` and `boats.md` don't change either.

## 4. Commit, merge and check

I commit the two files together as "Dogs travel free; record the decisions of 11 May", and merge to `main` straight away because of the noon print. Then I open the live ticket page and check that it reads "Dog: free".

## 5. Second message to Odile Marsh, sent only after that check

> The ticket page is live and now says "Dog: free". The other prices are unchanged. The leaflet can be printed from it at noon.

If the page isn't live by 11:30, I tell Odile then, so that the printer can be asked to wait.
