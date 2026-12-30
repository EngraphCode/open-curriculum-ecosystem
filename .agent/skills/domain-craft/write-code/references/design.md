# Design: the need, one owner, no bridge, and definitions as data

Part of [the `write-code` skill](../SKILL-CANONICAL.md). Read this when you settle the shape of something new, when you
make a type, a field or a flag optional or general, when a second place needs what one place has, when you move code into a
library, when you decide where code belongs, when you name, replace or delete something, when a limit on size is reached, or
when you define a vocabulary, entities or the shape of a record.

## Design from the need

Design from the effect that is wanted. That something exists is no reason to keep it, build round it or copy it. Precedent is not correctness. Machinery has been built inside a shape that should have gone.

- **Look past the one case to the system that it is an instance of.** Ask whether the boundary itself is the fault, and which
  one smallest change gives the result. Ask again at each detail and constraint.
- **Repeated use shows a real need:** meet it at the layer where it belongs, and pave no symptom. Where we control the stack,
  needs are fixed and shapes are not, however few use them.
- **"The existing one does it so" speaks for that one's use alone.** Shared packages that fit are reused freely.
- **When you write or fold a design, look for the words that give it away** ("keep", "preserve", "the existing two", "combine
  the best of"), and design that part again. A sound building block, or a real requirement by its name, is no fault.
- **Do not guard the human engineer's past decisions against them.** Where a frame is wrong, reshape it openly, with their yes
  where it is theirs. A simpler first form is allowed only where they have given their word for that very case. It
  is then replaced whole, and never runs beside its successor.

## Does the data support it

Before you settle the shape of a tool, a feature, a schema, a migration or a refactor, check that the data, the contract or
the plan supports it. Months went into tools on an axis that the data did not have.

- **Walk the user's way step by step,** and ask at each "does the data support this?", not "can we build this?".
- **A cheap scan of the real source comes before code.** Scan the source itself, not something made from it, before you call a
  thing missing too: a page, an index or a generated file can have lost what the source holds. If
  the scan refutes the premise, mend the shape at its source, with no optional field, fallback or glue. A premise that the
  human engineer had approved goes back to them first.
- **For Oak's curriculum data the real source is the bulk export,** and not a page, a generated corpus, JSON-LD or a PDF made
  from it. Look there before you say that a relation is missing.
- **Each contract, tool, resource, prompt, field and reviewer's condition cites** the plan, decision, schema or fact that
  assigns it. If the reason must be made up, strike it.
- **A key that is present on every record is not thereby an identity:** does the source guarantee it unique? Place and
  membership are relations.
- **Before you make a surface because a text says that something writes to it,** read that writer's own contract.

## Close the shape

Write exactly the cases that are in hand, with the tightest types that admit them, and ask the same when you review. If nobody
can name a real second case, take out what was put there for one. An open shape weakens the types, every user of it handles the
empty case for ever, and the imagined case seldom comes. When a real second one comes, open the shape then. The signs:

- an index signature or a `Record<string, unknown>` where the keys are known, or a `?` on a property that every caller gives;
- a type parameter that is always the same type, or a flag of which one side is always right;
- a slot for plug-ins, strategies or adapters with one filling, or a kind or wrapper made for a single instance.

## A second user has come

1. **Find the owner.** Ask which module should answer for the behaviour, and search the whole repository for a copy that you
   have not seen. A helper of five lines is written faster than the search is made, and gets wrong what the older one had
   learned.
2. **Move the shared shape there now,** or to a named piece of work before your change lands. For a validator,
   authentication, or a guard of a path or of IO there is no "or": it is joined in this change.
3. **Do the same inside one change.** What you would mend in two places is written once and called twice.

You need not wait for a second user: take code out whenever the design is better for it. What comes out must carry something
of its own. If it only passes calls through, it is one more thing to follow and to keep, so put it back inline.

## Where code belongs

Ask: could another app need this? If so, it belongs in a package, and not in the app that needed it first.

- **An app is thin.** It owns its commands, the putting together of its requests, its operations such as ingestion, and what
  people see.
- **A package owns the domain:** the shapes of queries, how queries and scores are worked out, the lists of fields, the data
  contracts and the types.
- **An app never rebuilds logic that a package has:** it imports it, through the package's public door. The package is tuned
  and a copy is not, so the same input soon gives two answers.
- **Build upwards:** functions, then modules, then packages, whose own scales are `foundations`, `core`, `libs` and `apps`.
  An `index.ts` marks the boundary at each scale, and is the one public door.
- **Shared tool configuration is a declared dependency,** never a relative path out of the workspace. Only the `extends` of a
  `tsconfig.json` is a path.
- **How the repository is laid out,** and which package may depend on which, is in `docs/architecture/README.md`.

## Code moves into a library

It takes on a library's duties, though no line of it changed. Plan these cures with the move:

- its inputs are now untrusted, and a security scan treats them so;
- its lint is stricter, for example on reading the process's own state;
- every caller has a contract with it.

## You replace something

1. **Define the new form, move the real logic there, move every caller, and delete the old path,** all in one change.
2. **If that cannot land together, stop and cut a smaller right piece.** Leave no wrapper, second path, reader that accepts
   both forms, `-old` or `-v2` file, or note to remove it later. One thing has one name everywhere. A bridge has become the
   architecture before, with new code resting on it.
3. **Before you would keep both, answer:** who alone owns this behaviour, which callers still use the old form, and why are
   they not moved now? Time, doubt, "too many calls" and "safer for now" are reasons to do less, not to bridge. If both
   are truly needed, they are two live things and not an old and a new: have that reviewed before you write code. No
   review allows a bridge.

A part whose real work is to join two live systems is no such bridge. After you bring something in from elsewhere, keep one
convention: this repository's, as its live manifests have it. Say which you chose.

## A name

Name a thing by why it exists, and not by how it works. `preserveSchemaExamplesInToolsList` says more than
`overrideToolsListHandler`. The name should show when the thing may go.

## A limit on size is reached

The limits on files and functions exist to "enforce thoughtful code design and clear public APIs and proper encapsulation,
not to ask if the bucket has enough room left" (owner, 2026-09-24). So ask where the responsibility belongs. Divide there,
and give each part a clear way in. Out of a long function take the choice between phases, the logic with many branches, and
the loops that build up a result, each as a small, pure function with one responsibility and a name. `??` and `?.` count as
branches too.

Split a file that exceeds 250 lines, and a function that exceeds 50. These two bind in every workspace, wherever the lint
happens to be wired: a wider limit in a workspace's `eslint.config.ts` is a fault to mend, and no permission. The usual
limit on complexity is 8; a wider one in a workspace's settings is no model for new code. In `packages/foundations/` the
three are 100, 25 and 4, for tests too, and comments and blank lines count. Never cut comments or documentation to get
under a limit.

## Nothing dead stays

Do not hide a problem: fix it or delete it. Delete what nothing uses, and product code that only tests use: git keeps what
is committed. Of files that are in no commit, delete only the drafts that you made in this session: `commit-and-push`,
Invariant 1, has the whole limit. Mend or delete code that is commented out. An unused name is used, designed away or
deleted, never hidden by `void` or an underscore.

## A definition is data

- **Choose the form by what is defined.** A JSON Schema (draft 2020-12) for the shape of a record; data that such a schema
  validates for a closed list; a machine-readable ontology, such as RDF with OWL classes and SHACL shapes, for entities and
  their relations.
- **Let prose explain it and link to it.** Prose is never the definition.
- **Refer to another definition's terms by their identifier,** and do not restate them.
- **When you meet a definition that is only prose,** make bringing it to data a step of a plan. Do not leave it so.
