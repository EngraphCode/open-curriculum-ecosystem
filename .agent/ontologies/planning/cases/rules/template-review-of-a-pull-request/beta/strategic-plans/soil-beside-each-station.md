---
id: 78dcd723-d33c-45a2-b229-043700a5c72c
type: StrategicPlan
title: Each station also says how wet the soil is
themes:
  - readings
state: active
place: 1
appetite: 2
serves: dca1197f-daae-4b49-8666-23d39a457c53
criteria:
  - id: "#c1"
    text: A station can measure how wet the soil beside it is.
    accepted: false
    proofs:
      - kind: measurement
        shows: Over two weeks at three stations, the reading and a finger in the soil agree on at least nine days in ten.
  - id: "#c2"
    text: A grower decides from the reading whether to water today.
    accepted: false
    proofs:
      - kind: reading
        shows: From the readings of five days, the reader says on which of them to water, and why.
        reader: a grower who has not seen the readings before
reviews:
  - perspective: Would a grower act on this reading, or go out and feel the soil all the same?
    reviewer: a grower who carries water to an open plot
    moment: before the pull request that brings the plan in is merged
    pull_request: https://example.org/beta/pull/24
agreed:
  at: 2026-12-22T18:35:00Z
  where: the notes of the growers' meeting of 22 December
---

# Each station also says how wet the soil is

Every weather station will measure the soil beside it, and growers will read the result as dry, damp or wet. Rain alone does not
say whether a bed needs water, so growers guess, and most of them water too often. A probe is tried first at three stations and
compared with a finger in the soil. Then every station gets one, and the reading is put beside the temperature.

## Outcome

A grower who has read the soil of their street leaves the can in the shed on a day when the bed is still wet.

## Not done

- A message that says when to water, because a grower knows the plants in the bed and the service does not.
- A probe in each grower's own bed, because this bet is on whether the reading of a street is near enough.

## Who gains

- A grower saves the walk with a full can on a day when it would do harm.
- A club that shares a tank can say why it is left alone today.
- Whoever puts up a station places one probe, by the same page of instructions as the rest.

## When it stops

- It stops if two gardens in one street differ so much that one reading misleads the other.
- It stops if the probes do not last a winter in the ground.

## Settled here

- The reading is given as dry, damp or wet and not as a number, because nobody knows what a number means for their beans.
