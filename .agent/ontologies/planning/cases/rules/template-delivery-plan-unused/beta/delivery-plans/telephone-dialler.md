---
id: e7a38b33-a5f5-4c1f-ab23-88ec51de29f0
type: DeliveryPlan
title: Take out the telephone dialler that nothing uses
themes:
  - alerts
state: written
place: 3
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
kind: maintenance
upkeep:
  unused: The telephone dialler and its recorded voice, which nothing has called since warnings by telephone were given up
criteria:
  - id: "#c1"
    text: The service holds one way of warning a grower, which is the message.
    proofs:
      - kind: test
        shows: A search for the dialler and for its recorded voice finds nothing.
      - kind: owner
        shows: The owner has ended the contract for the telephone line.
advances:
  - bd3d7502-1909-4a6b-91c8-0f25d7d1c580#c1
reviews:
  - perspective: Is everything that was taken out really without a user?
    reviewer: a reviewer who has not worked on the warnings
    moment: before the pull request opens
work_plan_reviews:
  - perspective: Does the work do what its criteria say, and nothing beside it?
    reviewer: a reviewer other than the Implementer
    moment: when the work plan's own proofs pass
briefed_by: the delivery lead
checkpoints:
  - pull request
stages:
  - [1bb9408c-51a9-4c75-9a13-aa1040e423d7]
pull_requests:
  - id: "#A"
    repository: beta
    risk: plain
    work_plans:
      - 1bb9408c-51a9-4c75-9a13-aa1040e423d7
edges: []
---

# Take out the telephone dialler that nothing uses

The dialler that once rang growers before a frost will be taken out, with its recorded voice. Warnings by telephone were given
up, so nothing uses it, but whoever changes the warnings still has to read it and keep it working. A search shows first that
nothing calls it. Then it goes in one change, and the owner ends the contract for the line.

## Intent

It takes out the dialler, the recorded voice and the settings of both. The list of growers stays as it is, telephone numbers
included, because the messages are sent to the same numbers.

## Who gains

- An agent that changes the warnings reads one way of sending them, and not two.
- The owner no longer pays for a telephone line that nobody rings from.

## Riskiest assumption

That nothing calls the dialler by a name that is put together while the program runs, which a search would miss. The one work
plan, "Remove the dialler and its voice", tests it by a day of sample warnings with the dialler gone.

## When it stops

It stops if anything in use turns out to ring a grower.

## Settled here

- `advances` names the warning before a frost because a plan that serves must name a criterion. This work
  brings none nearer.
