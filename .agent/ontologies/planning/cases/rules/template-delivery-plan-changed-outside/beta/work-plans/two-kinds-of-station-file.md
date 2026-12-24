---
id: 6e31925a-93f9-468d-b131-d3bd47cf5df4
type: WorkPlan
title: Tell the two kinds of station file apart
number: 1
themes:
  - readings
serves: bf51341a-a2e6-47df-9e91-5bac05c1f9c5
kind: maintenance
upkeep:
  changed_outside: From version 4 on, a station writes four degrees in its file as 40, and not as 4
criteria:
  - id: "#c1"
    text: The temperature in a station's file is read by the version that the file states.
    proofs:
      - kind: test
        shows: Of two sample files taken at four degrees, one of each kind, both give four degrees.
      - kind: measurement
        shows: A list of the files of one week that state no version, which is empty.
edges: []
writes:
  - repository: beta
    path: stations/read-file.ts
estimate_minutes: 7
---

# Tell the two kinds of station file apart

The part that reads a station's file will look at the version that the file states, and read the temperature in whole degrees or
in tenths. Without that, a newer station makes a cold evening look hot, and no warning goes out. The files of one week are
searched first for any that state no version; then the reading is changed.

## Job

1. List the files of one week that state no version of their station.
2. Read the temperature of a newer station as tenths of a degree, and that of an older one as before.

## Inputs

- `stations/read-file.ts`: the part that reads a file now.
- `stations/one-week/`: the files of one week, from both kinds of station.
- The maker's page for the newer stations: they are those of version 4 and later.

## Proof first

A test with one sample file of each kind, both taken at four degrees. It fails today: the newer one gives forty.

## Who gains

A grower whose street has a newer station, who is warned before a frost.

## When it stops

It stops if any file of the week states no version.
