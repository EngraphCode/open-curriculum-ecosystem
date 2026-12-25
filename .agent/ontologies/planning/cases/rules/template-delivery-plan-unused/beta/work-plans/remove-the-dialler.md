---
id: 1bb9408c-51a9-4c75-9a13-aa1040e423d7
type: WorkPlan
title: Remove the dialler and its voice
number: 1
themes:
  - alerts
serves: e7a38b33-a5f5-4c1f-ab23-88ec51de29f0
criteria:
  - id: "#c1"
    text: No file of the service belongs to the dialler, and every warning still goes out.
    proofs:
      - kind: test
        shows: A search for the names of the dialler and of its voice finds nothing.
      - kind: test
        shows: A day of sample warnings gives the same messages as before.
edges: []
writes:
  - repository: beta
    path: calls/
  - repository: beta
    search: every line of the settings that names the dialler or its recorded voice
estimate_minutes: 5
---

# Remove the dialler and its voice

The folder of the telephone dialler will go, and with it each setting that only the dialler read. Nothing rings growers any more,
and what is left of it has to be read by whoever changes the warnings. A search finds what names it, the folder and the settings
are taken out, and a day of sample warnings shows that every message still goes out.

## Job

1. Search for the names of the dialler and of its recorded voice, and list what names them.
2. Take out the folder `calls/`, and each line of the settings that names either.

## Inputs

- `calls/`: the dialler and its recorded voice.
- `settings.txt`: the settings of the whole service.
- `forecast/samples/`: a day of forecasts, with the messages that each should send.

## Proof first

The search, which finds the dialler today.

## Who gains

An agent that changes the warnings, who has one way of sending them to read.

## When it stops

It stops if the search finds a caller outside `calls/`.
