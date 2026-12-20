# Perspective Components

A perspective is what one reader of a review looks at. Each is a leaf component that the
`reviewer` template reads when its brief names it. Unlike the architecture lenses of
`components/personas/`, which are bound as variants with adapters of their own, a perspective is
bound at run time by the brief, so one `reviewer` definition, on whichever tier the brief starts it,
serves every perspective. `.agent/practice-core/practice-roles.md` §Checks says how many readers a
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
