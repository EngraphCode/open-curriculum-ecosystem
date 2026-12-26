# Design: one owner, and definitions as data

Part of [the `write-code` skill](../SKILL-CANONICAL.md). Read this when a second place needs what one place has, when you
move code into a library, or when you define a vocabulary, entities or the shape of a record.

## A second user has come

1. **Find the owner.** Ask which module should answer for the behaviour, and search the whole repository for a copy that you
   have not seen. A helper of five lines is written faster than the search is made, and gets wrong what the older one had
   learned.
2. **Move the shared shape there now,** or to a named piece of work before your change lands. For a validator,
   authentication, or a guard of a path or of IO there is no "or": it is joined in this change.
3. **Do the same inside one change.** What you would mend in two places is written once and called twice.

## Code moves into a library

It takes on a library's duties, though no line of it changed. Plan these cures with the move:

- its inputs are now untrusted, and a security scan treats them so;
- its lint is stricter, for example on reading the process's own state;
- every caller has a contract with it.

## A definition is data

- **Choose the form by what is defined.** A JSON Schema (draft 2020-12) for the shape of a record; data that such a schema
  validates for a closed list; a machine-readable ontology, such as RDF with OWL classes and SHACL shapes, for entities and
  their relations.
- **Let prose explain it and link to it.** Prose is never the definition.
- **Refer to another definition's terms by their identifier,** and do not restate them.
- **When you meet a definition that is only prose,** make bringing it to data a step of a plan. Do not leave it so.
