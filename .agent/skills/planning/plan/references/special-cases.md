# Plan: work that needs one thing more in its plan

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when the work is one of these six.

- **It builds something, or joins with a vendor:** what was searched, what exists already, the vendor's own among it, and why that does not serve. PDR-031 says which builds need this. Under `tiers/` it is one of the `decisions` of the work plan that builds.
- **It gives anybody a command to run:** the criterion is proved by running those exact words in a throwaway place, with a harmless stand-in for whatever could do harm, and with one step made to fail.
- **It delivers data:** how large the data is, and whether it is kept in git or thrown away.
- **It applies "all of" a list:** a decision recorded for each item, and work sized to what is distinct in them, not to their number. At the end each entry is read against what was done, and not the count alone.
- **It changes a live setting or shared state:** for each step, what forbids it, what races it, what it leaves behind, and what its literal words allow; and everything that reads or writes the same thing, scheduled jobs included.
- **It is a job card:** five answers from somebody who did not write it, before the first run. The check passes a card that would fail them, and two runners then bring back two results. Where an answer is no, the card is replaced by a better one.
  1. Does the step with `recognises` ask one question and no second?
  2. Would two runners mark a thing on the border alike? The card gives one worked example of each mark, made up and not among the things.
  3. Does a proof look at what the card made, and not only show that a program ran?
  4. Is the form of what comes back exact: what stands in it, in which order, and what is left out?
  5. Does each command read only what the card names, and write only what `writes` names, with no variable, pattern or gap left to fill?

## The commands and the files of a job card

The runner runs each `command` as it stands and writes only the files that `writes` names, so a card says all of both.

- **`command` is the whole line,** with every argument. It runs at the root of the card's own repository, so a path in it leaves that
  repository's name off, and needs no `cd`. A path in another repository keeps the name of that one. A step that has a `script` runs it in its `command`.
- **`writes` names each file,** and never a folder. A card that changes no file says `writes: []`.
- **Each file in `writes` stands in the `command` of a proof,** by its own path or by that of a folder that holds it. The proof has a `command`,
  and needs no `runs`. Where it has both, `command` is what is run.
- **Each path that a step or a command speaks of is one that the card names:** in `writes`, in `documents`, as a `script`, or in the `runs` of a
  proof. A folder in `documents` covers what lies in it.

The check sees that the path of a file stands in the command of a proof. It cannot see whether that command reads the file, which question 3 asks, nor what a variable, a
pattern or a word in quotes stands for, which question 5 asks.
