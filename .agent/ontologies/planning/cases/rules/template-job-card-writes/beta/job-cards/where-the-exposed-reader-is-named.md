---
id: bc207461-e848-427f-8b51-792467c64a52
type: JobCard
title: Take the exposed package out of the instructions for stations
themes:
  - readings
serves: 590a5c17-a3af-408d-85c5-b4faf9063902
kind: critical advisory
upkeep:
  source: https://example.org/advisories/1
  rating: critical
writes:
  - repository: beta
    path: stations/instructions/
  - repository: beta
    search: every note in `stations/` that tells somebody to install the exposed package
called_by: Implementer
tier: light
steps:
  - precondition: The folder `stations/` holds the instructions and the notes, and the script is there.
    action: Run the script over `stations/`, and keep what it prints.
    expected: One line for each place that names the package, with its file and line.
    evidence: The whole print of the script, and its exit code.
  - precondition: The script ended with exit code 0.
    action: Read each place, and take out the sentence where it tells somebody to install or to use the package.
    expected: No text in `stations/` tells anybody to install or use the package. A text that only warns of it is as it was.
    evidence: For each place, its file and line, the sentence, and whether it was taken out or left.
scripted_part:
  script: stations/find-package-name.sh
  match: the line that names the package, whole
  place: the file and the number of the line
---

# Take the exposed package out of the instructions for stations

The instructions for stations will no longer tell anybody to install the package that an advisory, rated critical, warns of.
Somebody who follows an old page would put the exposure back on their own computer. A script finds each place that names the
package, and the agent reads each one and takes out those that tell a person to use it.

## Why it is not a script

A page may name the package to recommend it, or to warn of it. Which of the two it does has to be read from the sentence, and
only the first is taken out.
