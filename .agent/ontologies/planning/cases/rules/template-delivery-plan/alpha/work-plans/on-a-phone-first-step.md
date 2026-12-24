---
id: ab301b6f-d10e-449f-af1d-33d7a33f7ee5
type: WorkPlan
title: Read one packet on a phone
number: 1
themes:
  - catalogue
serves: 0f337e1a-23d8-438a-bc07-510ca82c9f54
criteria:
  - id: "#c1"
    text: The page of a packet can be read on a phone without making it larger or moving it sideways.
    proofs:
      - kind: test
        shows: On a screen 360 points wide, the page of the packet "Broad bean, early" fits the width, and no text is smaller than 16 points.
  - id: "#c2"
    text: Somebody who has never borrowed understands the page of a packet on a phone.
    proofs:
      - kind: reading
        shows: The reader says when to sow the packet, how much sun it needs and which drawer it is in, from the page alone.
        reader: a person who has never borrowed from the library
edges: []
writes:
  - repository: alpha
    path: catalogue/packet-page
estimate_minutes: 9
---

# Read one packet on a phone

This plan is invented, to try the rules that every plan is held to.

## Job

Lay out the page of a packet so that it reads well on a phone: the name first, then when to sow, how much sun, and the drawer.

## Inputs

- `catalogue/packet-page/page.html`: the page as the desk screen shows it now.
- `catalogue/packets.csv`: what is known of each packet.
- The width of 360 points and the text of 16 points are from criterion `#c1` of the delivery plan.

## Proof first

A test that opens the page of "Broad bean, early" at a width of 360 points and measures the page and its text. It fails today,
because the page is laid out for the desk screen.

## Who gains

- A borrower reads about a packet by the drawer or in the garden.
- The delivery lead learns whether the catalogue's words stand alone, before the search is built on them.

## When it stops

It stops if the page of a packet cannot be opened on a phone at all, since the way in then has to be made first.
