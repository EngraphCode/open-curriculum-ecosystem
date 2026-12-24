---
id: bf51341a-a2e6-47df-9e91-5bac05c1f9c5
type: DeliveryPlan
title: Read stations that send tenths of a degree
themes:
  - readings
state: written
place: 3
serves: bd3d7502-1909-4a6b-91c8-0f25d7d1c580
kind: maintenance
upkeep:
  changed_outside: The maker of the weather stations now sends the temperature in tenths of a degree, and not in whole degrees
criteria:
  - id: "#c1"
    text: Every station gives the right temperature, whichever way it sends it.
    proofs:
      - kind: test
        shows: A file from an older station and one from a newer station, both taken at four degrees, are both read as four degrees.
advances:
  - bd3d7502-1909-4a6b-91c8-0f25d7d1c580#c1
reviews:
  - perspective: Does each station still give what it gave before, and nothing new?
    reviewer: a reviewer who has not worked on the stations
    moment: before the pull request opens
work_plan_reviews:
  - perspective: Does the work do what its criteria say, and nothing beside it?
    reviewer: a reviewer other than the Implementer
    moment: when the work plan's own proofs pass
briefed_by: the delivery lead
checkpoints:
  - pull request
stages:
  - [6e31925a-93f9-468d-b131-d3bd47cf5df4]
pull_requests:
  - id: "#A"
    repository: beta
    risk: ordinary
    work_plans:
      - 6e31925a-93f9-468d-b131-d3bd47cf5df4
edges: []
---

# Read stations that send tenths of a degree

The weather service will read the newer stations as well as the older ones. The maker of the stations now sends tenths of a
degree, so four degrees arrives as forty, and a cold evening looks like a hot one: no grower would be warned. The part that reads
a station's file will tell the two kinds apart by the version that each file states, and turn both into degrees.

## Intent

It keeps the readings right after the maker's change. It does not show growers tenths of a degree: nobody has asked for them.

## Who gains

- A grower whose street has a newer station is warned before a frost, as before.
- Whoever puts up a station need not ask which kind it is.

## Riskiest assumption

That every file states the version of its station. The one work plan, "Tell the two kinds of station file apart", tests it on the
files of one week.

## When it stops

It stops if some files state no version, since the two kinds could then not be told apart from the file alone.

## Settled here

- `advances` names the warning before a frost because a plan that serves must name a criterion. This work
  brings none nearer.
