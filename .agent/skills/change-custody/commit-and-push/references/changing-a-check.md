# Commit And Push: changing a check

Read this when you add, change or doubt a check, a hook or a guard, or when you are about to write a list, an index or a
count that could be worked out. It is part of [the skill `commit-and-push`](../SKILL-CANONICAL.md), whose Invariants hold
here too. That a check deserves mending gives no leave to pass it now.

## Is the design wrong, or the setting?

When a check refuses a design that looks sound, hold both readings: the design is wrong, or the check's setting is wrong for
this case. Test the setting against the recorded architecture before you choose. A tool's setting is a guess at the right
design, and no verdict: a lint boundary was once taken as fixed, and a detour was proposed round a design that the human
engineer had intended.

- **A setting that is corrected still refuses every real breach.** Take no workaround in either case.
- **An exemption inside a check's configuration is a live fault,** since it lets faults through while the check reads green.
  It has two ways out: change the policy, or mend the problem. Raise it at once, with the one that you advise. A date and a
  reason make it legible, not acceptable. Where something is put in place meanwhile, name it, whose it is and what ends it.
- **One that the human engineer has ruled himself** stands within its exact scope.

## What a check reads

A check goes by what the repository declares and tracks, never by what lies on this computer: a stray ignored folder once
refused every push from one computer.

- **Its reach is the tracked files,** `git ls-files`, and never a walk of the disk, less the scope that the check itself declares. A
  list of folders to leave out, copied from check to check, then goes. A check of live state stands apart from the gates.
- **It passes on a fresh checkout or it is not proven.** Two checks were green here and red in CI, since they had read one computer's
  local state and a build output that was left over.
- **An entry under `ignores` of the Markdown linter does not begin with `!` or `#`:** such an entry empties the whole run, which
  then passes.
- **A new check or lint rule lands as an error,** with every breach that it finds cured in the same change: not as a warning,
  and not with old breaches let through. One that only warns is never raised, and its list of old breaches grows.
- **Every build script and gate command treats a warning as fatal,** in its own settings. The test run fails in CI on any test that
  prints a `console.warn`.
- **Whatever gives a pass or a fail is a check:** lints, types, tests, builds, validators, schemas, hooks, CI jobs, the analysis of Sonar
  and CodeQL, and what monitoring asserts of the live apps. A size limit that a program refuses on is a check like
  any other: so it is, among others, for the plans under `tiers/`, for a skill's main file and its description, and for the
  components that agent definitions share. The limit of an agent definition itself is only printed so far: keep to it all the
  same. The fitness limits of our other texts are signals for attention. No size limit is raised to make a warning or a
  refusal go.
- **A judgement on the whole repository,** such as unused code, a dead file or two things to join, is made on the default branch and
  not on yours: what uses the thing may stand on another branch that is not merged.
- **Our own texts, source, settings and shared parts are inside each gate that fits them.** Archives, reference, third-party and
  generated material stay outside until somebody moves them in on purpose. A change of that reach is reviewed by
  `config-expert` at the plan, and by `code-expert` after.

## Compute it, and keep no list by hand

Keep no list, index, table or count by hand whose truth stands elsewhere: compute it where it is used. The list is wrong one day, and somebody
has to remember that it exists.

- **The test:** could its entries come from what the repository already declares? Only where computing is truly impossible, hold
  it by a check that works it out again, and never by a note to keep it in step.
- **A declaration that is itself the source is no such list:** a manifest, an ignore rule, a decision. Nor are logs, or fields
  that record identity.
- **Work out the next number of a register** from what is there at the moment of writing, and freshness from the clock each time
  that it is read, in every place that shows it and not only in the one that writes it. A status that somebody stored is no
  proof that a thing is live.
- **Take an id from what holds it, in the command that uses it,** and read the reference back once it is written. One typed from
  memory looks right and names something else.

## Recompute, and compare

A check on a stored value works the value out again from its source, compares, and fails on a difference with a message that
says how to mend it. If it only records, it is a record: do not call it a validator. A stored hash that nobody works out again
passes for years over an edited file.

- **Keep run details,** such as the time and the commit, out of what is compared.
- **If a check reads its own output,** fix the order in the command: generate, gather, check. Generate last, then correct the prose
  that speaks of the output, and read again what you wrote earlier in that round.
- **Inside one instrument read a fact by one route.** Where two disagree, find which is right and remove the other, and add no
  third to reconcile them.
- **To prove a parser, a converter, a generator or a count,** reach the expected value by another route than its own code. A
  clean round trip, or a copy of its logic, repeats its faults. A stored hash is simply worked out again in the same way.
- **Count with a tested instrument:** the records of a thing are often not one to one with the thing.
  Test also what its evidence describes: a figure read before a push speaks of the state before it.

## See it refuse once

Before you trust a check that passes, see it refuse something known to be bad, and let through something known to be good, on
real inputs and not made-up ones. This holds above all for your own check that work is complete.

- **Change a guard with a fresh context,** and see it both refuse and stay quiet before you rely on it. A guard that misreads
  lets a loss through, or stops everybody.
- **It refuses what it cannot read,** and takes an unknown option both ways.
