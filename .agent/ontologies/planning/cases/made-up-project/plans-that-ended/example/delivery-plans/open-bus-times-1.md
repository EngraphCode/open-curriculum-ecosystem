---
id: 01a2b1d5-c9bb-7c82-83ba-2beb1752fe2f
version: 01a2b929-1605-7a16-8235-2ab68ef12942
type: DeliveryPlan
title: The timetable in one file
state: done
kind: new work
place: 1
serves:
  - id: 01a2b1d5-c9bb-7a0e-87b5-5810c32067e8
    plan: 01a2b1d5-c9bb-7cfd-80e3-2e3d38a2e4a5
advances:
  - id: 01a2b1d5-cadb-7bc2-8037-125dafee837f
    criterion: 01a2b1d5-c9bb-7798-8470-94c56b24bf7a
criteria:
  - id: 01a2b1d5-c9bb-7914-8625-c3f8930ce0bb
    text: People outside the project find the file and use it.
    proofs:
      - id: 01a2b1d5-c9bb-7712-85db-f7a407ed0bed
        kind: observation
        shows: Two people from outside the project took it in the first week.
stopping_criteria:
  - id: 01a2b1d5-c9bb-728e-8f8a-25736637072c
    text: Two weeks after the guide says where the file is, nobody has taken it.
checkpoints:
  - id: 01a2b1d5-c9bb-7d96-8d20-3df262dc7818
    when: after first work plan
    after:
      id: 01a2b1d5-cadb-7b33-89c2-73ec57142192
      plan: 01a2b1d5-cadb-734a-84e7-0c4cf9b401fc
  - id: 01a2b1d5-cadb-7d5c-849b-1f988491d073
    when: tripwire
    limit:
      id: 01a2b1d5-c9bb-7152-86c9-8354db6bd6cf
      stopping_criterion: 01a2b1d5-c9bb-728e-8f8a-25736637072c
  - id: 01a2b1d5-c9bb-7444-831c-a00b78a42662
    when: before pull request
    before:
      id: 01a2b1d5-c9bb-7eec-81d7-1698ba85a578
      pull_request: 01a2b1d5-cadb-744c-8d4c-fce598d92d8d
stages:
  - id: 01a2b1d5-c9bb-719a-897e-2796132ad577
    place: 1
    pull_requests:
      - id: 01a2b1d5-cadb-744c-8d4c-fce598d92d8d
        place: 1
        work_plans:
          - id: 01a2b1d5-c9bb-74a8-8ef6-138a79bf8096
            plan: 01a2b1d5-cadb-734a-84e7-0c4cf9b401fc
---

# The timetable in one file

People outside the bus company can find the file of the town's bus times, and read it. The company already makes this public file every night, but says nowhere what its columns hold. The guide now says where it is and how to read it.

## Why

The bus company makes a file of its times each night, and nobody outside the company knew that it was there.

## Intent

A file of bus times that anybody can take without help.

## Who gains

- **A person who builds a map**
  - **When:** They need the times of every stop, and have only the timetables on paper.
  - **Value:** Take the times of the whole town at once.
  - **Happened:** In September, somebody typed the times of forty stops by hand.

## Impact

More people build things for those who travel by bus, since the times cost them no work.
