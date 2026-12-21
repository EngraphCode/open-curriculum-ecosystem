# Scratchpad

Scripts that did a deterministic step of some piece of work and may be useful again
(`principles.md` §First Question, "Hand deterministic steps to a script"). Each piece of work keeps
its scripts in a folder of its own, `.agent/scratchpad/<topic>/`, named for what it did.

- **A script is kept as it ran**, in its own language and with its own extension, beside a line in
  the folder's `README.md` that says what it does and how it is run. It holds no data it read: no
  dumps, event text or private names.
- **The repository never runs it.** No package script, hook, gate or source file imports or calls
  a scratchpad script; a script the repository runs belongs in a declared workspace. The gates that
  read every tracked file still apply to it: a shell script meets the shell standard.
- **A script used repeatedly is promoted** to `agent-tools/` as TypeScript with its tests and a
  command, and its scratchpad copy is deleted in the same change.
