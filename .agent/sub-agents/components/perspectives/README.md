# Perspective Components

A perspective is what one reader of a review looks at. Each is a leaf component that the
`reviewer` template reads when its brief names it. Unlike the architecture lenses of
`components/personas/`, which are bound as variants with adapters of their own, a perspective is
bound at run time by the brief, so one `reviewer` definition, on whichever tier the brief starts it,
serves every perspective. `.agent/sub-agents/roles.md` §Checks says how many readers a
review has and which perspectives they take; this folder says what each perspective is.

Every perspective states, in this order:

- **Question**: what the reader judges.
- **Standpoint**: whose eyes the reader reads with.
- **Given**: what the reader's brief gives it, and what it withholds.
- **Aimed at**: the classes of fault the perspective exists to find. A class added later says
  where readers of the other perspectives missed it.

A perspective changes what a reader looks at, never its contract: the reader stays the `reviewer`
of §Reviewer, in the stance its brief gives, returning the form its template sets. The starter
gives each reader only what its perspective's **Given** lists: a reader cannot set aside what it
has already read. The `goal` perspective differs from `impact` in what it is given: the goal in its
setter's words, without the work's framing of it.

The check of each claim against the words of the source it cites is not a perspective: it is a
check before reliance, made by the `adjudicator` from claim-and-passage pairs.

The perspectives:

- `impact.md`: does the work serve the right impact?
- `built.md`: is the work built well?
- `goal.md`: is the goal right, and does the work serve it? Given the goal, not the work's framing.
- `user.md`: what does the one who acts on the output need from it?
- `maintainer.md`: what will a maintainer a year on not understand or be unable to change?
- `adversary.md`: how does it break, mislead or get gamed?

## The Two Perspectives of a Step Back

A step back given to two readers on one tier is read from two perspectives, one reader each:

- `step-back-from-purpose.md`: starting again from what the work was meant to make possible, what
  would be done, and how far from it is the work as it went?
- `step-back-from-record.md`: what happened, in order, as the record shows it, where did the work
  turn, and what does the work as it stands support relying on?

Each is longer than the six above, because it gives its reader a way of assessing as well as a
place to stand: what stepping back means from there, the order to read in, and what its findings
open with. The first reader judges direction from outside the work's account of itself; the second
judges fact and cause from what the work left behind. To use them:

- **The object** is the line of work. The verdict reads: ACCEPT, carry on as it is going; FIX,
  carry on once it is cut or changed as the findings say; RETHINK, stop, or begin again from
  another frame.
- **Two briefs, written apart.** Each names its perspective and the challenge stance, gives only
  that perspective's Given, and tells its reader to open nothing else. The two share the trigger
  and nothing else. The trigger is stated as an event (an estimate was passed, a check failed
  twice, the owner asked), with no summary of the work and no view of what went wrong.
- **Given as paths.** A brief names files and pastes none of the work, so that the
  `step-back-from-purpose` reader can write its own account before it opens what was made. The
  reviewer reads files and runs no command, so the starter of the `step-back-from-record` reader
  gives it the record as files: the log of commits, the pull requests, the briefs as sent, the
  messages with their times.
- **Neither reader sees the other's return.** The readers share a model, so their agreement is one
  reading, and their difference is what is read first. The two readings feed the step back of the
  role that owns the work, which decides the outcome.
