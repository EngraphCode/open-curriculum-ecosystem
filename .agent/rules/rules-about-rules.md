---
classification: core
description: "What every rule must be: unambiguous, nothing but its constraint, with no carve-outs, and constraining exactly one thing. Also what the ids of a rule are."
---

# Rules About Rules

These rules say what a rule must be. They hold for the rules in `.agent/rules/` and for the rules of the ontology, in `.agent/ontologies/`.

## What the words mean

The ids of rules are those of the rules in `.agent/rules/`. The canonical id is the six random hex characters in code type. The readable id is in square brackets and says which file the rule came into. Its number is not an order.

A condition that says what a rule binds, or from when, is part of its constraint.

## What a rule must be

- [rul-001] `c28831` A rule must be unambiguous.
- [rul-002] `74083e` A rule must contain nothing but its constraint.
- [rul-003] `73daad` A rule must have no carve-outs.
- [rul-004] `c9b24b` A rule must constrain exactly one thing.

## The ids of a rule

- [rul-005] `4ddc6b` Every rule has exactly one canonical id.
- [rul-006] `0226f2` Every rule has a readable id.
- [rul-007] `d388a0` No two rules have the same canonical id.
- [rul-008] `6a414a` A canonical id never changes.
- [rul-009] `bcb262` A rule is cited by its canonical id.
- [rul-010] `a808b9` No readable id is given to a second rule.
- [rul-011] `2ca1a5` A rule that moves to another file keeps its readable ids.
- [rul-012] `bb1d16` A rule that moves to another file gets a readable id from that file.
