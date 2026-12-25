The plan you agreed to on 12 November had nothing to pay and was for members who sign in. The meeting changed both, so jobs 3 and 4 can't be built as written. I have rewritten the plan for your yes. Today only the review of the two finished jobs starts.

## New files

**`.agent/plans/tiers/work-plans/no-waiting-1-05.md`**

```markdown
---
id: 4f7a2c91-6b3e-4d58-9c07-e1a85d3b6f42
type: WorkPlan
title: A booking keeps a name and a telephone number
number: 5
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: A booking is kept with the tool, the day, a name and a telephone number, and needs no member.
    proofs:
      - kind: test
        shows: a booking by somebody who is no member is made and read back
edges: []
writes:
  - repository: tool-library
    path: src/bookings/book.ts
estimate_minutes: 6
---

# A booking keeps a name and a telephone number

A booking will keep the name and the telephone number of whoever makes it. It now keeps a member, but the meeting of 18 November decided that neighbours who are no members can book too.

## Job

Change `book(tool, member, day)` to `book(tool, name, telephone, day)`. Refuse a booking without a name or without a number.

## Inputs

`src/bookings/book.ts`, `src/bookings/of-the-day.ts` and `docs/meetings/2026-11-18.md`.

## Proof first

A test that fails: a neighbour who is no member books a drill for Saturday, and the name and the number are read back.

## Who gains

Neighbours who are no members, and the desk, which can ring whoever booked.

## When it stops

It ends if the person who runs the software does not agree to the changed plan.
```

**`.agent/plans/tiers/work-plans/no-waiting-1-06.md`**

```markdown
---
id: a83d5e17-0c94-4b26-8e6f-52d7f19b04ca
type: WorkPlan
title: Whoever books pays ten pounds on the website
number: 6
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: A booking counts, and is in the list of its day, only once its ten pounds are paid.
    proofs:
      - kind: test
        shows: of a paid and an unpaid booking, only the paid one is in the list
edges: []
writes:
  - repository: tool-library
    path: src/bookings/deposit.ts
  - repository: tool-library
    path: src/bookings/book.ts
  - repository: tool-library
    path: src/bookings/of-the-day.ts
estimate_minutes: 15
---

# Whoever books pays ten pounds on the website

Whoever books a tool will pay ten pounds on the website. The meeting of 18 November decided it, so that the tool comes back. The website takes no money for a booking today.

## Job

Write `payDeposit(booking)`, which takes ten pounds through the payment provider and marks the booking as paid when the provider confirms it. An unpaid booking holds the tool for fifteen minutes and then lapses. `bookingsOf(day)` gives paid bookings only. Card details stay with the provider and are never kept by the website. Use the provider's test mode only: the person who runs the software puts in the live keys.

## Inputs

`src/bookings/book.ts` and `src/bookings/of-the-day.ts`, after work plan 5. The payment provider that the person who runs the software names, and its test keys. The job cannot start without them.

## Proof first

A test that fails: two bookings for Saturday, one of them paid, give a list of one.

## Who gains

Whoever wants the tool next, since it comes back.

## When it stops

It ends if the library cannot get an account with a payment provider.
```

**`.agent/plans/tiers/work-plans/no-waiting-1-07.md`**

```markdown
---
id: d25b9f60-71ae-4c83-b41d-08f6ac3e975b
type: WorkPlan
title: The desk gives the ten pounds back
number: 7
serves: 6c9e1d38-f2a7-4d15-a0b4-95e3c7f81b26
criteria:
  - id: "#c1"
    text: The desk gives back the ten pounds of a booking with one press, and cannot give them back twice.
    proofs:
      - kind: test
        shows: two presses for one booking give ten pounds back once
edges: []
writes:
  - repository: tool-library
    path: src/web/desk-deposits.ts
  - repository: tool-library
    path: src/bookings/deposit.ts
estimate_minutes: 10
---

# The desk gives the ten pounds back

The desk will give back the ten pounds when a tool returns. The meeting of 18 November decided that people get them back at the desk. The money goes to the card that paid, so the desk needs no cash for it.

## Job

Write `returnDeposit(booking)`, which sends the ten pounds back through the payment provider. Show the desk a list of the deposits not yet given back, those of cancelled bookings among them, with a button beside each. Only the desk can open the page, since it shows names and telephone numbers.

## Inputs

`src/bookings/deposit.ts`, after work plan 6. `src/web/session.ts`.

## Proof first

A test that fails: the button is pressed twice for one booking, and ten pounds go back once.

## Who gains

Whoever brings a tool back, and the desk, which counts no money.

## When it stops

It changes if the person who runs the software wants the ten pounds given back in cash.
```

## Files that change

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`**

In the front matter:

```yaml
title: Anybody books a tool on the website
```
```yaml
    text: Whoever has booked a tool fetches it within two minutes.
```
```yaml
  - perspective: Can anybody now do what the title says?
```
```yaml
  where: docs/answers/2026-11.md, 12 November, for work plans 1 and 2 only
```
```yaml
stages:
  - - b1f4a6d2-3c58-4e0b-8f79-2a6d90c4e713
    - e87c2b19-5d04-4a63-b6f1-7c3e58a0d942
    - 4f7a2c91-6b3e-4d58-9c07-e1a85d3b6f42
    - a83d5e17-0c94-4b26-8e6f-52d7f19b04ca
    - d25b9f60-71ae-4c83-b41d-08f6ac3e975b
    - 134d400b-ac55-44cf-97f1-48744ac0666f
    - bc4a0361-424a-4c5a-be88-c8e43c9a2967
midpoint: a83d5e17-0c94-4b26-8e6f-52d7f19b04ca
```

Under `pull_requests`, `#A` stays as it is, and `#B` is replaced by:

```yaml
  - id: "#B"
    repository: tool-library
    risk: high
    work_plans:
      - 4f7a2c91-6b3e-4d58-9c07-e1a85d3b6f42
      - a83d5e17-0c94-4b26-8e6f-52d7f19b04ca
      - d25b9f60-71ae-4c83-b41d-08f6ac3e975b
  - id: "#C"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 134d400b-ac55-44cf-97f1-48744ac0666f
      - bc4a0361-424a-4c5a-be88-c8e43c9a2967
```

The body, from its heading to its end:

```markdown
# Anybody books a tool on the website

Members and other neighbours will book a tool on the website for the day on which they need it. People now queue at the desk to ask, and on Saturdays that takes half an hour. The website will keep the bookings, and the desk will work from them.

## Waiting for agreement

The meeting of 18 November decided that anybody can book, without signing in, and pays ten pounds that they get back at the desk (`docs/meetings/2026-11-18.md`). The agreement of 12 November was to a plan with nothing to pay. It covers work plans 1 and 2, which are done, and their pull request. No other work plan starts before the person who runs the software agrees to this changed plan.

## Intent

Takes on bookings, from the website to the desk, in seven jobs. Two are done, and the other five take some 46 minutes together. The button comes after the payment, so that nobody can book without paying.

## Who gains

Members and other neighbours, who do not queue, and the desk, which has time to give advice.

## Riskiest assumption

That people book at home, and pay ten pounds to do so, and do not ask at the desk instead. Nothing shows it before the button of the third work plan is on the website.

## When it stops

It ends if people go on asking at the desk once they can book.
```

**`.agent/plans/tiers/work-plans/no-waiting-1-03.md`**

In the front matter:

```yaml
    text: Anybody who picks a day on the page of a tool, gives a name and a telephone number and pays has booked the tool for that day.
```
```yaml
        shows: a visitor who is not signed in books and pays, and one booking is kept
```

The body, from its heading to its end:

```markdown
# The page of a tool has a button for a booking

The page of a tool will have a button for a booking. The website can keep a booking, but there is nowhere yet to make one. Anybody can use the button, and nobody signs in for it.

## Job

Show fields for the day, the name and the telephone number, and beside them a button with the word "Book". Say next to it that ten pounds are paid now and given back at the desk. When it is pressed, call `book(tool, name, telephone, day)` and then `payDeposit(booking)`.

## Inputs

`book` in `src/bookings/book.ts`, after work plan 5. `payDeposit` in `src/bookings/deposit.ts`, after work plan 6.

## Proof first

A test that fails: a visitor who is not signed in books a drill for Saturday and pays, and one booking is kept.

## Who gains

Members and other neighbours, who book without the desk.

## When it stops

It ends if the person who runs the software does not agree to the changed plan.
```

**`.agent/plans/tiers/work-plans/no-waiting-1-04.md`**

In the front matter:

```yaml
title: Whoever booked sees their booking and can take it back
```
```yaml
    text: Whoever has the private link of a booking sees that booking and no other, and once they take it back it is gone from the list of that day.
```
```yaml
        shows: one of two bookings is taken back through its link, and the other is left
```
```yaml
  - repository: tool-library
    path: src/web/my-bookings.ts
  - repository: tool-library
    path: src/web/book-button.ts
estimate_minutes: 8
```

The body, from its heading to its end:

```markdown
# Whoever booked sees their booking and can take it back

Whoever booked a tool will see their booking, and can take it back. Today a tool stays on the shelf if the person cannot come. Nobody signs in to book, so each booking gets a private link. A name and a number would not do, because other people know them.

## Job

Give each booking a link that cannot be guessed, and show it once the booking is paid. The page behind it shows the booking, with a button that takes it back. The ten pounds of a booking taken back go on the desk's list of deposits to give back.

## Inputs

`src/bookings/book.ts`, `src/bookings/deposit.ts` and `src/web/book-button.ts`, after work plan 3. `src/web/desk-deposits.ts`, after work plan 7.

## Proof first

A test that fails: one of two bookings is taken back through its link, and the other is left.

## Who gains

People whose plans change, and whoever else wants the tool.

## When it stops

It ends if the person who runs the software does not agree to the changed plan.
```

## Message to the Code Reviewer

> Please review the code of two finished work plans in the repository tool-library, before their pull request (#A) opens:
>
> - `.agent/plans/tiers/work-plans/no-waiting-1-01.md`, code in `src/bookings/book.ts`
> - `.agent/plans/tiers/work-plans/no-waiting-1-02.md`, code in `src/bookings/of-the-day.ts`
>
> The question for each: does the change do what its criterion asks, and no more? Look at the tests too, and run them.
>
> Review against those two work plans as they stand. Yesterday's members' meeting decided that a booking keeps a name and a telephone number instead of a member. That is a later job (work plan 5), which is not agreed yet, so its absence is not a fault here.
>
> Change nothing and do not open the pull request. Send me, the Coordinator, a verdict for each work plan, the result of the tests, and each fault with its file and line. I will then have the faults mended or the pull request opened.

implementer-2 gets no message today: no agreed job is left to build.

## To you, this evening

Bookings are waiting for your answers. The first two jobs are done, and I sent them to review today. I started nothing else, because the meeting's decision goes beyond what you agreed to.

**What is different now**
- Anybody can book with a name and a telephone number, and nobody signs in.
- Everybody pays ten pounds when they book. The desk gives them back.
- There are seven jobs instead of four. The five that are left take agents some 46 minutes, plus reviews.
- The button goes on the website last, so nobody can book without paying.
- Each booking gets a private link, with which people can see it or take it back.

**What I need from you**
1. **Do you agree to the changed plan, with the ten pounds?** With your yes, implementer-2 can start on the name and telephone number at once.
2. **Which payment provider does the library have an account with?** If it has none, somebody must open one in the library's name. I would begin with that, because the payment job can't start without it and you want bookings on the website before the stocktaking on 12 December.
3. **Should the ten pounds go back to the card or in cash?** I wrote the plan for the card: the desk presses a button and needs no cash. The money may take some days to arrive, though. Cash is there at once, but the desk has to keep and count it.

Giving the money back also adds a step at the desk, and visits are meant to take less than two minutes. We should watch that once bookings are running.
