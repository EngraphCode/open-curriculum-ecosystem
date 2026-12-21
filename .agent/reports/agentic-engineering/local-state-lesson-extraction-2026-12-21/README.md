# The local-state lesson extraction's samples: proofs

The proofs of the three seeded random samples of 2026-12-21 (seed 20261221, 40 units each), whose
method, yields and decision are in
[the design](../local-state-lesson-extraction-design-2026-12-21.md), §4 to §6. Each folder holds
the script that enumerates its population, the seeded draw, the chosen units and the decision on
each unit. The scripts read the two checkouts' git-ignored state, which this repository does not
hold, so they record how the sample was drawn and do not run from a clone. Each is kept as text,
under its own name with `.txt` added (`enumerate.py.txt` was `enumerate.py`), because this
repository's source is TypeScript and these are records of what ran.

| Folder | Population | Files |
| --- | --- | --- |
| [`coordination-records/`](coordination-records/) | the coordination records' free text, 5,102 distinct values | `enumerate.py.txt` (enumerates and draws), `population.json`, `sample.json` (the chosen units), `decisions.json` |
| [`comms-stream/`](comms-stream/) | narrative and directed comms events, 5,320 | `enumerate.py.txt`, `sample.py.txt` (the draw), `ids.txt` (the population's event ids), `sample.json`, `decisions.json`, `probe.sh.txt` (the home probe), `ids-on-main.txt` and `ids-on-main-files.txt` (event ids found on `origin/main`, and the files holding them), `check.mjs.txt` (the schema check of the sample's lessons) |
| [`other-files/`](other-files/) | the earlier checkout's other authored files, 319 | `enumerate_and_sample.py.txt`, `sample-list.txt`, `sample.json`, `decisions.tsv`, `probe.sh.txt` |

## What this public copy leaves out

- **Event and record text.** The chosen units are listed by locator, kind and time; the text of
  the coordination records' units is removed, and no decision file quotes a source.
- **The comms population dump** (`population.json`, 1,577,923 bytes), which listed every event
  with its local path. `ids.txt` lists the same events by id.
- **The other files' population list**, which named the files of private reference folders. Its
  counts by folder are kept, with every reference folder but the consolidation working folder
  counted together.
- **Private reference folders excluded by name** in `other-files/enumerate_and_sample.py.txt`: the
  names are withheld and marked in the script.
- **The samples' lessons.** Of the six lessons the samples found, the three that still stood at
  source went into the lessons data file (among LSL-0004 to LSL-0017), where the privacy second read
  covered them; the other three were dropped as homed in full on `main`.

Home paths are written as `~/…` and the session's scratch folder as `<scratchpad>`. The two probe
scripts' shebangs are written `#!/usr/bin/env sh`, and one argument is quoted, to pass the
repository's shell check; what they do is unchanged.
