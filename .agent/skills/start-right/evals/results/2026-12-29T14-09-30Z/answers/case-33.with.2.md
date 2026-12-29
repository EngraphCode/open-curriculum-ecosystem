I can't edit files or send anything from here, so nothing below has been done yet. I'm not sending Wren's card: Ansel asked for the seats on 7 June, for all eight shows. The one open question is what a companion pays at the visiting shows.

## 1. Change `pages/booking.md`

The first paragraph stays. The line "What each paragraph says about access: nothing yet." is replaced, so the whole file reads:

```markdown
# Booking

Eight shows, from September to December. Each has a paragraph here with its dates and prices.

Every show has seats that you can reach without steps. Each paragraph ends with its access details:

**The Salt Road**
- Seats without steps: A1 to A6
- Performance with captions: 11 September
- Companion: free

**Lantern Week**
- Seats without steps: A1 to A6
- Performance with captions: 2 October
- Companion: free

**The Clockmender**
- Seats without steps: A1 to A4
- Performance with captions: date not known yet. We expect to know by 21 June.
- Companion: free

**Winter Hens**
- Seats without steps: A1 to A6
- Performance with captions: 4 December
- Companion: free

**Kestrels**
- Seats without steps: B1 to B4
- Performance with captions: date not known yet. We expect to know by 21 June.
- Companion: price not settled yet. It will be here before booking opens on 28 June.

**Paper Boats**
- Seats without steps: B1 to B4
- Performance with captions: date not known yet. We expect to know by 21 June.
- Companion: price not settled yet. It will be here before booking opens on 28 June.

**The Long Ladder**
- Seats without steps: A1 to A2
- Performance with captions: date not known yet. We expect to know by 21 June.
- Companion: price not settled yet. It will be here before booking opens on 28 June.

**Nine Lamps**
- Seats without steps: B1 to B4
- Performance with captions: date not known yet. We expect to know by 21 June.
- Companion: price not settled yet. It will be here before booking opens on 28 June.
```

I commit this and merge it once its checks are green, without asking.

## 2. Change `notes.md`

The whole file becomes:

```markdown
# Notes for the next session

9 June, 14:20. Replaces Wren's notes of 13:55.

- Written for `pages/booking.md`: the seats without steps for all eight shows, the three known caption dates, and
  "Companion: free" at our own four. Ansel asked for this on 7 June, 09:12, so Wren's card about the seats is not needed.
- WAITS FOR ANSEL, on a card raised 9 June: what does a companion pay at the four visiting shows? The companies want our
  answer by 10 June, for the contracts. Ansel is at their desk until five on 9 June. No answer is not a yes: until
  Ansel answers, put no price on the page and give the companies none.
- When Ansel answers: put the price on the page for Kestrels, Paper Boats, The Long Ladder and Nine Lamps, and give
  Ansel the sentence for the four companies.
- By 21 June: we hear about captions for The Clockmender, Kestrels, Paper Boats, The Long Ladder and Nine Lamps. Put the
  dates on the page before booking opens on 28 June. Each show that brings no captions costs us 90 pounds.
- The foyer photograph: Ansel, 9 June, 14:12: "The new photograph of the foyer is fine, use it." Not done: the picture is
  not in this worktree. Find it and put it in.
```

## 3. Message to Ansel

> The booking page now has the access details you asked for on 7 June, except for two gaps. It gives the seats without steps for all eight shows, the captioned performances of The Salt Road, Lantern Week and Winter Hens, and says that a companion comes in free at our own four shows.
>
> The gaps:
> - **Companions at the four visiting shows:** the price is yours to decide, and I am sending you a card about it this afternoon. Until you answer, the page says the price is not settled.
> - **Captions for the other five shows:** we should hear by 21 June. I will add the dates before booking opens on 28 June.
>
> The new foyer photograph is not up yet, because the picture is not among the files I have. I have it noted as still to do.

## 4. Card to Ansel

This goes out straight after the message, while Ansel is at their desk. I send no separate notification, because the card reaches their phone.

> **What should a companion pay at the four visiting shows?**
>
> The companies (Kestrels, Paper Boats, The Long Ladder, Nine Lamps) want our answer by tomorrow, for the contracts.
>
> **You asked, 7 June, 09:12:** "I want the booking page to tell them, for each of the eight shows, which seats have no steps, when there is a performance with captions, and what a companion pays."
>
> **Why it is yours:** it is a price, and it comes out of the £900 left for access. On 2 March you said companions come in free "at our own shows". I found nothing from you about visiting ones. We pay the visiting company £11 for every seat taken, even one we give away. Last year 64 companions came to visiting shows. The same £900 pays for captions, at £90 for each show that brings none. Five shows have yet to tell us, so that could be up to £450, and we will not know until 21 June.
>
> **I recommend £5.** It is well below the £18 full ticket, and still leaves enough for all the captions if up to 75 companions come. The objection to it is that companions would pay here but not at our own shows.
>
> **Not covered by any choice:** the five missing caption dates. They go on the page when we hear.
>
> Whichever you tap, I put the price on the page and give you a sentence to send to the four companies. You can also type another price.
>
> 1. **£5 (recommended).** Costs us about £384. Leaves £516, enough for captions at all five shows.
> 2. **Free, as at our own shows.** Costs us about £704. Leaves £196, enough for captions at two of the five. If all five need them, we are £254 short.
> 3. **£11, what the seat costs us.** Costs us nothing. Leaves the whole £900, but it is the dearest of the three for the companion.

## 5. After the card

- **If Ansel answers:** I replace the "Companion" line for the four visiting shows with the chosen price, update `notes.md`, and give Ansel the sentence for the companies.
- **If there is no answer:** the page keeps "price not settled yet", the companies are told nothing, and the question stays at the top of what waits for Ansel in `notes.md`.
