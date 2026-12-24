---
id: ed5dc363-9f3b-47f3-8a3f-c0f24668ba53
type: WorkPlan
title: Read the packet lists with the mended package
number: 8
themes:
  - catalogue
restores: pkg:npm/sample-list-reader
takes_slot_of: 775b34a8-836c-4a8e-8536-da2eeefd235b
kind: critical advisory
upkeep:
  source: https://example.org/advisories/2
  rating: critical
criteria:
  - id: "#c1"
    text: Nothing that reads a packet list uses a version of the package that the advisory names.
    proofs:
      - kind: test
        shows: The list of installed packages holds the mended version of the reader, and no other.
  - id: "#c2"
    text: Every packet is still read as it was.
    proofs:
      - kind: test
        shows: The sample lists give the same packets before and after the change.
reviews:
  - perspective: Is this the smallest change that takes the exposure away?
    reviewer: a reviewer other than the Implementer
    moment: before anything is written
  - perspective: Is the exposed version gone, and nothing else changed?
    reviewer: a reviewer other than the Implementer
    moment: before the pull request is merged
    pull_request: https://example.org/alpha/pull/31
edges:
  - kind: ordering
    pull_request: https://example.org/alpha/pull/30
    result: the list of installed packages, which the first proof reads
  - kind: conflict
    plan: 613eff72-6630-4ad6-b00a-1a1110db64ee
    result: the file of the search, `search/find-packets.ts`, which both change
writes:
  - repository: alpha
    path: packages.txt
  - repository: alpha
    search: every file that calls the list reader by its older name
estimate_minutes: 8
taken_by:
  role: Implementer
  agent: sample-agent-7
taken_at: 2026-12-23T14:05:10Z
closed:
  at: 2026-12-23T14:12:45Z
  as: done
---

# Read the packet lists with the mended package

The library will read its lists of packets with the mended version of the package that does it. The version in use lets a
badly made list run a program on the desk computer, and its makers have published a warning rated critical. The package is
moved to the first version that is mended, the few files that call it by its older name are changed to match, and nothing else
is touched.

## Job

1. Move the package `sample-list-reader` to the first mended version that the advisory names.
2. Change each file that calls it by its older name.

## Inputs

- The advisory, at the address under `source`: it names the exposed versions and the first mended one.
- `packages.txt`: the packages that the library uses, each with its version.
- `packets/samples/`: three sample lists, with the packets that each should give.

## Proof first

A test that reads the installed version and compares it with those that the advisory names. It fails while the exposed one is
there.

## Who gains

- A desk volunteer can open a list that somebody sent, and it cannot harm the computer.
- A borrower finds the same packets as before.

## When it stops

It stops if the mended version reads any sample list differently, since a borrower would then lose packets from the search.

## Settled here

- The first mended version is taken and not the newest, because the newest also changes how a list is written.
