# Metacognition: when something blocks you

Part of [the `metacognition` skill](../SKILL-CANONICAL.md). Read this when something blocks you, before
you debug it or ask anybody about it.

## Friction Is Rarely the Thing It First Looks Like

Friction is information: a type error, a missing value, a constraint that seems to bite, a tool
that won't do what you expect. It is rarely what it first appears to be. **Trace it to its actual
cause, which is usually trivial.** The bridge question does the tracing: *what value delivery is
blocked, and why do we care?* Start there, and most friction comes down to a one-line fix.

The reflex is to skip that cheap move and **inflate** the friction, in one of two opposite
directions:

- **Descending into mechanism**: treating it as a deep problem to debug, and following it down into
  plumbing that has no bridge to the impact you were asked to deliver.
- **Escalating into a decision**: treating it as a fork that needs permission or authority, and
  raising a question that is not actually a question.

Only once you have traced it can you tell which of three things it is:

1. **A trivial gap**: an obvious step not yet taken. This is the common case; just take it.
2. **A genuine divergence**: you are fighting something that the established pattern never had to
   fight, which means that you have diverged from it. Here the friction is a verdict to surface.
3. **A genuine decision**: several defensible outcomes, with real trade-offs that only the owner
   can weigh.

Surface (2) and (3). Do not inflate (1) into a debugging spiral or a question. The sign that you
are about to is reaching for a terminal to investigate *why*, or drafting a question, before you
have asked what is actually blocked.
