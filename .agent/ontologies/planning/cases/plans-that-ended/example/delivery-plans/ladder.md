---
id: 01a2b0f0-7317-7728-8492-8b6372b4f76a
version: 01a2b929-0fc1-7018-884b-271ec4a209b3
type: DeliveryPlan
title: The ladder on its rail
state: done
kind: new work
place: 1
serves:
  - id: 01a2b0f0-7317-7640-8afe-f92b3795e84e
    plan: 01a2b0f0-7317-77f4-8bd9-28e205c89660
advances:
  - id: 01a2b0f0-7317-7e60-8308-9d2eaee51f81
    criterion: 01a2b0f0-7317-73a0-8180-0806cba53938
criteria:
  - id: 01a2b0f0-7317-74c5-846f-013b6b15202f
    text: The ladder hangs in the yard and is used.
    proofs:
      - id: 01a2b0f0-7317-72d2-8467-a629122ba086
        kind: observation
        shows: Two households took it in the first week.
stopping_criteria:
  - id: 01a2b0f0-7317-713a-8d21-a8e0862cd20a
    text: Nobody has taken it after two weeks.
checkpoints:
  - id: 01a2b0f0-7317-7951-82c4-9121ba0bd5a2
    when: after first work plan
    after:
      id: 01a2b0f0-7317-7de1-879a-72355876a530
      plan: 01a2b0f0-7317-7dd3-814e-ab2465004f4b
  - id: 01a2b0f0-7317-7fed-87f5-9c28c343c930
    when: tripwire
    limit:
      id: 01a2b0f0-7317-700a-82ae-078d1aaa478d
      stopping_criterion: 01a2b0f0-7317-713a-8d21-a8e0862cd20a
  - id: 01a2b0f0-7317-7174-854c-fcdfd7bbf1f0
    when: before pull request
    before:
      id: 01a2b0f0-7317-7b8e-86fa-e4f5ca6db435
      pull_request: 01a2b0f0-7317-7ddb-859c-0ba0e3d860b9
stages:
  - id: 01a2b0f0-7317-7055-8b7d-193ae045adef
    place: 1
    pull_requests:
      - id: 01a2b0f0-7317-7ddb-859c-0ba0e3d860b9
        place: 1
        work_plans:
          - id: 01a2b0f0-7317-71a9-8523-82667bd3fb25
            plan: 01a2b0f0-7317-7dd3-814e-ab2465004f4b
---

# The ladder on its rail

The ladder needs a place that all can reach. In a shed it helps one house. A rail in the yard holds it for everybody.

## Why

The only ladder stands in a shed, and one house has the key.

## Intent

A ladder that any household can take by itself.

## Who gains

- **A household with a full gutter**
  - **When:** It rains, and the house with the key is empty.
  - **Value:** Take the ladder with no key.
  - **Happened:** Two gutters ran over in March while the ladder was locked in.

## Impact

Small repairs are done on the day, before they become large ones.
