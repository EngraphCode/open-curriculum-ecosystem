---
id: 613eff72-6630-4ad6-b00a-1a1110db64ee
type: WorkPlan
title: The search itself
number: 2
themes:
  - catalogue
serves: 775b34a8-836c-4a8e-8536-da2eeefd235b
criteria:
  - id: "#c1"
    text: A soil and a light give the packets that suit both
    proofs:
      - kind: test
        shows: Six sample packets give the two expected
edges:
  - kind: conflict
    plan: f9ca7654-a7c3-4c9c-b307-58ab302b1037
    result: the list of packets, which both change
  - kind: conflict
    plan: f685c833-8db2-4726-86de-4892b60b5ff4
    result: the words on the shelf, which both change
writes:
  - repository: alpha
    path: search/find-packets.ts
estimate_minutes: 45
taken_by:
  role: Implementer
  agent: sample-agent-2
taken_at: 2026-12-23T12:28:40Z
---

## Job

Write the search over the list of packets.

### What it is given

One soil and one light, each from the list of words.

## Inputs

`words/soil-and-light.txt`, from work plan 1. The list of packets, in `packets/`.

## Proof first

Six sample packets, and the two that a search for clay and shade should give.

## Who gains

A borrower at the desk, who gets a list that suits.

## When it stops

If the packets do not say enough to choose by.

## Settled here

A packet that suits both comes before one that suits either, because borrowers read the top of a list.

## Generated

<!-- generated:start -->

- Count the packets in a drawer, by hand
- Count the packets in a drawer

<!-- generated:end -->
