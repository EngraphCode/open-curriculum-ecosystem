---
id: 8d02e7d1-e4df-4c32-85da-de440d4cb612
type: WorkPlan
title: Print the list of packets that a search found
number: 7
themes:
  - catalogue
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
kind: new work
criteria:
  - id: "#c1"
    text: A borrower who has searched the catalogue can print every packet found, with its name and its drawer, in the order on the screen.
    proofs:
      - kind: test
        shows: A search that finds 30 packets gives a printed page with the same 30, in the same order, each with its name and drawer.
  - id: "#c2"
    text: The printed list holds nothing that is of no use on paper, such as the search box and the buttons.
    proofs:
      - kind: reading
        shows: On one printed sheet the reader finds only the search words, the date and the packets.
        reader: a desk volunteer
edges: []
writes:
  - repository: alpha
    path: catalogue/search-results
estimate_minutes: 8
---

# Print the list of packets that a search found

This plan is invented, to try the rules that every plan is held to.

## Job

Add a "Print this list" button to the page of search results. It prints the packets found, one to a line, under the words
that were searched for and the date.

## Inputs

- `catalogue/search-results/page.html`: the page that shows what a search found, in the order to keep.
- `catalogue/packets.csv`: the name and the drawer of each packet.
- The desk printer takes A4 and prints in black only, so nothing on the list may depend on colour.

## Proof first

A test that searches for a word found in 30 packets, asks for the printed page and compares its lines with the results. It
fails before the button is there.

## Who gains

- A borrower walks to the drawers with the list in hand, and need not remember it or come back to the screen.
- A desk volunteer is asked less often where a packet is kept.

## When it stops

It stops if the page of results does not hold the drawer of each packet, since the list would then need a change to the
catalogue itself, which is another piece of work.

## Settled here

- The list prints every packet found and not only those on the screen, because a borrower cannot scroll on paper.
