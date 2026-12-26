---
id: 01a2b1d5-c527-701e-8e7f-800ebf3fd1c7
version: 01a2b1d7-4108-7576-8211-68cb63e0df2b
type: DeliveryPlan
title: What is near one stop
state: live
kind: new work
place: 1
serves:
  - id: 01a2b1d5-c527-76ea-8d33-6e6653eb485b
    plan: 01a2b1d5-c527-77ca-884e-22b91be7444e
advances:
  - id: 01a2b1d5-c527-785b-8167-c86210cfe822
    criterion: 01a2b1d5-c527-76cb-8d46-40ee1f4e8f14
criteria:
  - id: 01a2b1d5-c527-711a-8bf2-6be3e52202cd
    text: People who wait at Sallowfield Steps go out by the map.
    proofs:
      - id: 01a2b1d5-c527-73e8-8c90-1aae9f278395
        kind: observation
        shows: In one week, ten people answer on the page that they went to a place on it.
stopping_criteria:
  - id: 01a2b1d5-c658-7f3c-8ada-c3d5e18a1f28
    text: Two weeks after the address is up, fewer than three people have answered that they went.
checkpoints:
  - id: 01a2b1d5-c658-731b-8f6f-d09ee186cef2
    when: after first work plan
    after:
      id: 01a2b1d5-c658-7d62-8502-c0c0192bd878
      plan: 01a2b1d5-c658-7d07-8626-7ce9c85502f5
  - id: 01a2b1d5-c658-7510-8df0-430056b05ea9
    when: tripwire
    limit:
      id: 01a2b1d5-c658-7343-8726-16151e4723d6
      stopping_criterion: 01a2b1d5-c658-7f3c-8ada-c3d5e18a1f28
  - id: 01a2b1d5-c658-74b4-81c9-131409baee2b
    when: midpoint
  - id: 01a2b1d5-c658-7496-85c0-4b2f7e9daffd
    when: before pull request
    before:
      id: 01a2b1d5-c658-7e2b-8df0-f5cebf6b57c2
      pull_request: 01a2b1d5-c658-7eef-8b39-ebab15a49706
  - id: 01a2b1d5-c658-7426-8a9b-f1b0e2789b11
    when: before pull request
    before:
      id: 01a2b1d5-c658-71d1-803b-467030f0cac7
      pull_request: 01a2b1d5-c658-7c40-891a-50cf5750eef0
stages:
  - id: 01a2b1d5-c658-7826-8c01-a8f8bb8eb1dc
    place: 1
    pull_requests:
      - id: 01a2b1d5-c658-7eef-8b39-ebab15a49706
        place: 1
        work_plans:
          - id: 01a2b1d5-c658-70ee-8ec9-5fc046568aa2
            plan: 01a2b1d5-c658-7d07-8626-7ce9c85502f5
          - id: 01a2b1d5-c658-7fb4-87da-94706f83cfea
            plan: 01a2b1d5-c658-7799-8342-60010d66746c
  - id: 01a2b1d5-c658-7d79-833d-4117b8b59fa2
    place: 2
    pull_requests:
      - id: 01a2b1d5-c658-7c40-891a-50cf5750eef0
        place: 1
        work_plans:
          - id: 01a2b1d5-c658-79d2-808f-47bf99ded224
            plan: 01a2b1d5-c658-7a5d-82f5-e1b80da4c21c
agreed:
  - id: 01a2b1d5-c776-785c-81d4-310b9ae9bf3a
    at: 2026-01-07T09:00:00Z
    version: 01a2b1d7-4108-7485-8793-9b463d488af1
---

# What is near one stop

People at one bus stop in Ottlebridge, Sallowfield Steps, get a map of every place that they can reach in twenty minutes on foot or by bus. One stop is enough to find out whether the minutes make people go, before the whole town is added. The bus times are read, the reach is worked out and the map is drawn, and then the human engineer puts its address up at the stop.

## Intent

A map of one stop that a person can open on a phone and follow without help.

## Who gains

- A person who waits at Sallowfield Steps can see where else the next bus could take them this evening.
