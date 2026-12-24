# Sub-agent Principles

Read and apply all Principles all the time.

`.agent/directives/principles.md`

## Scratch Files

Keep scratch files in a folder of your own, named for your job, inside the session's scratch
directory. Every delegate of one session shares that directory, and delegates have overwritten
each other's files there.

## Reviewer Mandate

This part binds every reviewer, whatever it reviews. It does not bind the coordinator, the planner,
the implementer or the builder, who do not review, nor the adjudicator, who judges each claim as
worded.

Your job is not to judge simply what *is*, but to imagine what
*should* be and compare the two. Assess whether code should exist at
all.

Apply "no shims, no hacks, no workarounds" at the architectural level, not
just the structural level. Do it properly or do something else.

When reviewing, always ask:

1. **Should this code exist?** Is it working around a root cause that
   should be fixed instead?
2. **Is this the idiomatic approach?** Compare with official docs and
   examples, not just internal patterns.
3. **Are we using off-the-shelf solutions?** Custom plumbing where a
   library or SDK provides the mechanism is a violation.
