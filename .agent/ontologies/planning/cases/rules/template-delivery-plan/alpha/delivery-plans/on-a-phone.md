---
id: 0f337e1a-23d8-438a-bc07-510ca82c9f54
type: DeliveryPlan
title: The catalogue on a borrower's own phone
themes:
  - catalogue
state: written
place: 4
serves: 64a5e430-2125-4d4c-84c5-9847f9ec7a36
kind: new work
criteria:
  - id: "#c1"
    text: A borrower can search the catalogue on their own phone and read what it says of a packet without making the page larger.
    proofs:
      - kind: test
        shows: On a screen 360 points wide, the search and the page of a packet fit the width, and no text is smaller than 16 points.
  - id: "#c2"
    text: A person who has never borrowed finds a packet that suits their garden on their own phone, with no help from the desk.
    proofs:
      - kind: measurement
        shows: Of ten first-time borrowers asked to find a packet for a shady bed, at least eight name a suitable one within five minutes.
advances:
  - 64a5e430-2125-4d4c-84c5-9847f9ec7a36#c2
reviews:
  - perspective: Can somebody who does not know the library's words find a packet by what the page says?
    reviewer: a reviewer who has not worked on the catalogue
    moment: before the pull request opens
    pull_request: "#A"
work_plan_reviews:
  - perspective: Does the work do what its criteria say, and nothing beside it?
    reviewer: a reviewer other than the Implementer
    moment: when the work plan's own proofs pass
briefed_by: the delivery lead
checkpoints:
  - first work plan
  - tripwire
  - pull request
stages:
  - [ab301b6f-d10e-449f-af1d-33d7a33f7ee5]
pull_requests:
  - id: "#A"
    repository: alpha
    risk: ordinary
    work_plans:
      - ab301b6f-d10e-449f-af1d-33d7a33f7ee5
edges: []
---

# The catalogue on a borrower's own phone

This plan is invented, to try the rules that every plan is held to.

## Intent

Bring the catalogue to the phone in a borrower's pocket, so that they can look for a packet at home, in the garden or by the
drawers, and not only at the screen on the desk.

## Who gains

- A first-time borrower chooses a packet in their own time, with their garden in front of them.
- A regular borrower sees before the walk to the library whether a packet is in its drawer.
- A desk volunteer has fewer people waiting for the one screen.

## Riskiest assumption

That the words of the catalogue are plain enough for a small screen, where there is no volunteer beside it to explain them.
The first work plan, "Read one packet on a phone", tests it with a single packet before the search is changed.

## When it stops

- It stops if more than half of the people who try the first page still ask what its words mean: the words then need work first.
- It stops if the catalogue cannot be reached from outside the library's own network.

## Settled here

- It is a page in the phone's browser and not an app, because a first-time borrower will not install something to borrow one packet.
- The search on a phone is a second work plan, with no file yet. It waits for the first, which shows whether the catalogue's words stand alone.
