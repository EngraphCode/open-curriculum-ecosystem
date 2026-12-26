---
id: 01a2b1d5-c9bb-7a0e-87b5-5810c32067e8
version: 01a2b1d7-4777-77c7-8f0b-997f55bc50d9
type: DeliveryPlan
title: The timetable in one file
state: done
kind: new work
place: 1
serves:
  - id: 01a2b1d5-c9bb-781f-89ed-5be73295b656
    plan: 01a2b1d5-c895-72c8-8eca-9caeaf030a2e
advances:
  - id: 01a2b1d5-c9bb-727c-887c-acdfe2e0d162
    criterion: 01a2b1d5-c895-7dbf-88ef-87d2311d1897
criteria:
  - id: 01a2b1d5-c9bb-7821-850f-818f79aedb1b
    text: The file is public and is used.
    proofs:
      - id: 01a2b1d5-c9bb-7798-8470-94c56b24bf7a
        kind: observation
        shows: Two people from outside the project took it in the first week.
stopping_criteria:
  - id: 01a2b1d5-c9bb-7152-86c9-8354db6bd6cf
    text: Nobody has taken it two weeks after it is public.
checkpoints:
  - id: 01a2b1d5-c9bb-728e-8f8a-25736637072c
    when: after first work plan
    after:
      id: 01a2b1d5-c9bb-719a-897e-2796132ad577
      plan: 01a2b1d5-c9bb-7444-831c-a00b78a42662
  - id: 01a2b1d5-c9bb-7eec-81d7-1698ba85a578
    when: tripwire
    limit:
      id: 01a2b1d5-c9bb-7914-8625-c3f8930ce0bb
      stopping_criterion: 01a2b1d5-c9bb-7152-86c9-8354db6bd6cf
  - id: 01a2b1d5-c9bb-7b3d-8b1f-274bfab57833
    when: before pull request
    before:
      id: 01a2b1d5-c9bb-74a8-8ef6-138a79bf8096
      pull_request: 01a2b1d5-c9bb-7c82-83ba-2beb1752fe2f
stages:
  - id: 01a2b1d5-c9bb-7712-85db-f7a407ed0bed
    place: 1
    pull_requests:
      - id: 01a2b1d5-c9bb-7c82-83ba-2beb1752fe2f
        place: 1
        work_plans:
          - id: 01a2b1d5-c9bb-7cfd-80e3-2e3d38a2e4a5
            plan: 01a2b1d5-c9bb-7444-831c-a00b78a42662
---

# The timetable in one file

The bus times of the whole town go into one file that a program can read. On paper they help the person at the stop, and nobody else. The file is made every night from the times that the bus company gives out, and its address stays the same.

## Intent

A file of bus times that anybody can take without help.

## Who gains

- A person who builds a map can take the times of every stop at once.
