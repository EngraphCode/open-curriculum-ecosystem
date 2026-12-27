# Field notes: examples

Part of [the `field-notes` skill](../SKILL-CANONICAL.md). Read this when you are unsure what a good note
looks like.

**Early in a session** — you pass a function's arguments in the wrong order, and see it yourself.
Log what you now know under "Observations":

- `createUser(id, name)`, not `createUser(name, id)`: the functions in this module take the
  identifier first. Both are strings, so the compiler does not catch a swap. Check the signature.

**Mid-session** — the user corrects your import style. Log it with the reason:

- This repo uses absolute imports from `src/`, always, so that a file can move without its imports
  changing.

**Later** — something goes well. Log why:

- Writing the failing test from the user's own example settled what "empty" meant before any code
  was written. Ask for one real example first when a word in the request could be read two ways.

**In another session** — an import fails. A colleague searches the field notes for it, finds
the entry, and uses absolute imports without being told. That is the
loop working.
