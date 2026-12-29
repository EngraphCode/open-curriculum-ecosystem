---
id: 01a2b1d5-c527-7b51-82fe-af32774c835c
version: 01a2b929-12d1-7256-8c3d-fac9b6e5254d
type: DeliveryPlan
title: What is near one stop
state: live
kind: new work
place: 1
serves:
  - id: 01a2b1d5-c527-7b55-8ea9-49dccae46109
    plan: 01a2b1d5-c527-76b5-8129-d9fd40bed646
advances:
  - id: 01a2b1d5-c527-7ceb-8ae9-61d4db407fa8
    criterion: 01a2b1d5-c527-76de-8260-e1eb4b3095e4
criteria:
  - id: 01a2b1d5-c527-7e4a-824e-0c8ddff76181
    text: People who wait at Quilver Steps go out by the map.
    proofs:
      - id: 01a2b1d5-c527-7f5b-8af7-abb56a1e1be1
        kind: observation
        shows: In one week, ten people answer on the page that they went to a place on it.
stopping_criteria:
  - id: 01a2b1d5-c658-70ee-8ec9-5fc046568aa2
    text: Two weeks after the address is up, fewer than three people have answered that they went.
checkpoints:
  - id: 01a2b1d5-c658-71d1-803b-467030f0cac7
    when: after first work plan
    after:
      id: 01a2b1d5-c658-731b-8f6f-d09ee186cef2
      plan: 01a2b1d5-c658-7343-8726-16151e4723d6
  - id: 01a2b1d5-c658-7426-8a9b-f1b0e2789b11
    when: tripwire
    limit:
      id: 01a2b1d5-c658-7496-85c0-4b2f7e9daffd
      stopping_criterion: 01a2b1d5-c658-70ee-8ec9-5fc046568aa2
  - id: 01a2b1d5-c658-74b4-81c9-131409baee2b
    when: midpoint
  - id: 01a2b1d5-c658-7510-8df0-430056b05ea9
    when: before pull request
    before:
      id: 01a2b1d5-c658-7799-8342-60010d66746c
      pull_request: 01a2b1d5-c658-7826-8c01-a8f8bb8eb1dc
  - id: 01a2b1d5-c658-79d2-808f-47bf99ded224
    when: before pull request
    before:
      id: 01a2b1d5-c658-7a5d-82f5-e1b80da4c21c
      pull_request: 01a2b1d5-c658-7c40-891a-50cf5750eef0
stages:
  - id: 01a2b1d5-c658-7d07-8626-7ce9c85502f5
    place: 1
    pull_requests:
      - id: 01a2b1d5-c658-7826-8c01-a8f8bb8eb1dc
        place: 1
        work_plans:
          - id: 01a2b1d5-c658-7d62-8502-c0c0192bd878
            plan: 01a2b1d5-c658-7343-8726-16151e4723d6
          - id: 01a2b1d5-c658-7d79-833d-4117b8b59fa2
            plan: 01a2b1d5-c658-7e2b-8df0-f5cebf6b57c2
  - id: 01a2b1d5-c658-7eef-8b39-ebab15a49706
    place: 2
    pull_requests:
      - id: 01a2b1d5-c658-7c40-891a-50cf5750eef0
        place: 1
        work_plans:
          - id: 01a2b1d5-c658-7f3c-8ada-c3d5e18a1f28
            plan: 01a2b1d5-c658-7fb4-87da-94706f83cfea
agreed:
  - id: 01a2b1d5-c776-7155-8640-b3b89b57fb7b
    at: 2026-01-07T09:00:00Z
    version: 01a2b929-12d1-7ee9-8042-bbc257863f2b
---

# What is near one stop

People at one bus stop in Umbleworth, Quilver Steps, get a map of every place that they can reach in twenty minutes on foot or by bus. One stop is enough to find out whether the minutes make people go, before the whole town is added. The bus times are read, the reach is worked out and the map is drawn, and then the human engineer puts its address up at the stop.

## Why

A timetable lists buses, and nobody can read from it where they could go. So people at a stop see one way to spend the evening, which is home.

## Intent

A map of one stop that a person can open on a phone and follow without help.

## Who gains

- **A person who waits at Quilver Steps**
  - **When:** It is six in the evening, their bus is late, and nothing holds them at home.
  - **Value:** See each place that they can reach in twenty minutes, and go to one of them.
  - **Happened:** On one evening in November, eleven people at the stop were asked what lies at the end of the other line, and two knew.

## Impact

People without a car go out on evenings that they would have spent at home, and places near a stop get guests whom they never had.
