---
classification: core
description: "Defining a closed vocabulary, a set of entities and relations, or the shape of a record: the definition is a structured data file (a JSON Schema, data such a schema validates, or a machine-readable ontology such as RDF with OWL and SHACL), and prose only explains it and links to it. Never prose. For all work, in every repository of a project that works by the Practice, whether the Practice is installed there or read from another."
---

# Schemas and Ontologies Are Structured Data

**Substantive authority**: [PDR-145 — Schemas and Ontologies Are Structured Data](../practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md).

## Trigger

Work is about to define, or change the definition of, a schema or an ontology: a closed vocabulary,
a set of entities and the relations between them, or the shape of a record.

## Action

1. Write the definition as a structured data file that a program parses and validates against: a
   JSON Schema (draft 2020-12) for the shape of a record, data that such a schema validates, or a
   machine-readable ontology (such as RDF with OWL classes and SHACL shapes) for entities and
   relations.
2. Prose may explain the definition. It links to the data file and is never the definition.
3. Where one definition uses another's terms, it references them by identifier and does not
   restate them.

## Failure Mode Prevented

A closed list, a table of fields or a paragraph of relations held only as prose: no validator can
read it, no other definition can reference it, and the code and records that depend on it drift
from it unseen.
