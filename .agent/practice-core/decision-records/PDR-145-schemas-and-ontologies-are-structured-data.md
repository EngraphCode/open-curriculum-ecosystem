---
pdr_kind: governance
---

# PDR-145: Schemas and Ontologies Are Structured Data

**Status**: Accepted (owner-directed, 2026-12-21); amended 2026-12-21: clause 3 binds a
repository whether or not the Practice is installed there, and a definition held as prose is
brought to data as a step of a plan.
**Date**: 2026-12-21
**Related**:
[PDR-038](PDR-038-stated-principles-require-structural-enforcement.md)
(a stated principle is paired with a structural enforcement surface; a definition held as data is
what a validator can read);
[PDR-144](PDR-144-the-practices-roles-are-defined-in-one-place.md)
(the roles file, whose closed list of roles is the instance named below).

## Context

A schema or an ontology states what may exist and how it may be shaped: a closed vocabulary, a set
of entities and the relations between them, the fields of a record. Held as prose, such a
definition cannot be read by a validator, cannot be referenced by another definition, and cannot be
enforced; the code and records that depend on it drift from it unseen.

The owner, 2026-12-21, in two messages relayed by the Director, the second widening the first:
"all schemas and ontologies must be structured data", and "all schemas and ontologies must be
structured data throughout the project repos, for all work, they must never be prose".

Just before, on one case of it, the owner, 2026-12-21, relayed by the Director: the closed list of
roles in the Practice's roles file "becomes a link between the role ontology and the events
ontology, both of which must live in the Practice folders."

## Decision

1. **A schema or ontology is defined in a structured data file.** Wherever work defines a closed
   vocabulary, a set of entities and relations, or the shape of a record, the definition is a
   structured data file that a program parses and validates against: a JSON Schema (draft
   2020-12) where the definition is the shape of a record, data that such a schema validates, or
   an ontology in a standard machine-readable form (such as RDF with OWL classes and SHACL shapes)
   where the definition is a set of entities and relations.
2. **Prose never defines one.** Prose may explain a schema or ontology, and points to the file
   that defines it. A prose list, table or paragraph that is the only statement of a closed
   vocabulary, an entity set or a record shape does not satisfy this record.
3. **Scope.** Every repository of a project that works by the Practice, whether or not the
   Practice is installed in that repository, for all work: the Practice's own surfaces and each
   repository's code and records alike.
4. **The named instance.** The role ontology and the events ontology are structured data in the
   Practice's folders, under `.agent/`. The closed list of roles in `.agent/sub-agents/roles.md`
   is the link between them: it is held in the role ontology, and an event that names a role
   names one the role ontology defines.

## Rationale

- **Data can be checked; prose cannot.** A definition in a data file is read by a validator, so a
  record or a piece of code that breaks it fails a gate. A definition in prose is checked only by
  a reader who recalls it (PDR-038).
- **Data can be linked.** One definition references another by identifier, so two ontologies that
  share a term, as the role and events ontologies share the list of roles, share it by reference
  and cannot disagree.
- **Alternatives.** Prose with a validator written to match it states the definition twice, and
  the two drift. A definition held only in code types binds one language and one repository and
  is not readable as data by another.

## Consequences

- An author defining a closed vocabulary, an entity set or a record shape writes the data file
  first, and the prose that explains it links to that file.
- A reviewer meeting a closed vocabulary, an entity set or a record shape stated only in prose
  treats it as a finding against this record. A definition already held as prose is brought to
  data as a step of a plan, and is never left as prose.
- Costs: a data file and its validation are authored where a paragraph would once have served.

## Falsifiability

This record is shown wrong if a definition held as structured data drifts from the code and
records that depend on it as often as one held in prose, or if a class of schema or ontology the
work needs cannot be stated as structured data without losing meaning the prose carried.
