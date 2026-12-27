# Proportionality: the dependency sweep that became an audit

Part of [the `proportionality` skill](../SKILL-CANONICAL.md). Read this when a bounded ask (an
update, a fix) is growing step by defensible step into a wider engagement, or when deciding whether
a further edit to a landed record earns a cycle. What to do is in the skill, under "Stop when the
ask is met"; this is an example of it.

## How a small ask grows

The ask is to update the dependencies. Each step below is easy to defend, and together they turn
an update into a security engagement that nobody asked for:

1. An audit shows some advisories.
2. The advisories raise a question: is the product exposed?
3. That question leads to tracing the import graph.
4. The trace leads to checks of the deployment.
5. The checks end in a question about an environment, put to the owner.

## Where it should stop

- **At the ask.** The work ends when the dependencies are updated.
- **At the product's own threat model.** The product puts free educational material in the hands of
  teachers. An update of its dependencies is no overhaul of settled architecture (the owner,
  2026-07-25).
- **With one sentence for each alarming find,** sent to its home and never opened as a lane. One
  that does harm now is told at once, as the skill says.

The same measure holds once a landing is in reach. A further edit to its records earns a cycle only
if it changes what a successor would do: a wrong fact does, a pointer or a heading's date does not
(the owner, 2026-09-02).
