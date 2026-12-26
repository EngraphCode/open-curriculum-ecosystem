---
id: 01a2b000-0000-7000-8000-000000000010
version: 01a2b279-c1e3-7558-82d6-65008f1ec847
type: DeliveryPlan
title: The shelf and its list
state: live
kind: new work
place: 1
serves:
  - id: 01a2b000-0000-7000-8000-000000000011
    plan: 01a2b000-0000-7000-8000-000000000009
advances:
  - id: 01a2b000-0000-7000-8000-000000000012
    criterion: 01a2b000-0000-7000-8000-00000000000b
  - id: 01a2b000-0000-7000-8000-000000000051
    criterion: 01a2b000-0000-7000-8000-00000000000d
criteria:
  - id: 01a2b000-0000-7000-8000-000000000013
    text: The result of this delivery is in use.
    proofs:
      - id: 01a2b000-0000-7000-8000-000000000014
        kind: observation
        shows: A household uses it.
stopping_criteria:
  - id: 01a2b000-0000-7000-8000-000000000015
    text: Nobody has used it after two open mornings.
checkpoints:
  - id: 01a2b000-0000-7000-8000-000000000016
    when: after first work plan
    after:
      id: 01a2b000-0000-7000-8000-000000000017
      plan: 01a2b000-0000-7000-8000-000000000018
  - id: 01a2b000-0000-7000-8000-000000000019
    when: tripwire
    limit:
      id: 01a2b000-0000-7000-8000-00000000001a
      stopping_criterion: 01a2b000-0000-7000-8000-000000000015
  - id: 01a2b000-0000-7000-8000-00000000001b
    when: midpoint
  - id: 01a2b000-0000-7000-8000-00000000001c
    when: before pull request
    before:
      id: 01a2b000-0000-7000-8000-00000000001d
      pull_request: 01a2b000-0000-7000-8000-00000000001e
  - id: 01a2b000-0000-7000-8000-00000000001f
    when: before pull request
    before:
      id: 01a2b000-0000-7000-8000-000000000020
      pull_request: 01a2b000-0000-7000-8000-000000000021
stages:
  - id: 01a2b000-0000-7000-8000-000000000022
    place: 1
    pull_requests:
      - id: 01a2b000-0000-7000-8000-00000000001e
        place: 1
        work_plans:
          - id: 01a2b000-0000-7000-8000-000000000023
            plan: 01a2b000-0000-7000-8000-000000000018
          - id: 01a2b000-0000-7000-8000-000000000024
            plan: 01a2b000-0000-7000-8000-000000000025
  - id: 01a2b000-0000-7000-8000-000000000026
    place: 2
    pull_requests:
      - id: 01a2b000-0000-7000-8000-000000000021
        place: 1
        work_plans:
          - id: 01a2b000-0000-7000-8000-000000000027
            plan: 01a2b000-0000-7000-8000-000000000028
agreed:
  - id: 01a2b000-0000-7000-8000-000000000029
    at: 2026-01-07T09:00:00Z
    version: 01a2b279-c1e3-7334-86fa-6424036c9f63
---

# The shelf and its list

A loan needs a place and a record. Without both, tools are lost. This delivery makes one of the two, and shows it in use.

## Intent

One thing that a household can use by itself.

## Who gains

- A household can see what may be borrowed.
