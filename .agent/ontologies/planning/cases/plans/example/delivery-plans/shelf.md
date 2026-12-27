---
id: 01a2b000-0000-7000-8000-000000000010
version: 01a2b929-0c4e-71c7-8925-d8c936affc93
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
    version: 01a2b929-0c4e-7213-82e1-b04353f0f76e
---

# The shelf and its list

A loan needs a place and a record. Without both, tools are lost. This delivery makes one of the two, and shows it in use.

## Why

The tools lie in four sheds, and two of them were lost last year.

## Intent

One thing that a household can use by itself.

## Who gains

- **A neighbour with one evening free**
  - **When:** They want to mend a chair, and do not know who has a saw.
  - **Value:** Find the saw in one place, and take it home.
  - **Happened:** In May, one neighbour asked at five doors for a saw.

## Impact

Neighbours borrow what they need once, and fewer tools are bought twice.
