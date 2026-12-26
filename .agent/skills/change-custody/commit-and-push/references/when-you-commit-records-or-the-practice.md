# Commit And Push: when you commit records or the Practice

Read this when the commit holds a file under `.agent/memory/` or `.agent/state/`, or makes a part of the Practice more
general. It is part of [the skill `commit-and-push`](../SKILL-CANONICAL.md), whose Invariants hold here too.

## Records: your own row, first

**A session's first commit of records in this repository:** if its work is on a thread, open
`.agent/skills/start-right/references/claims-and-identity.md` now, again if you have read it before, and put your own
row, and no other, in the record of that thread, `.agent/memory/operational/threads/<slug>.next-session.md`. A thread
that you take up later gets your row with your next commit of records. If another agent started you, write no row unless
your brief asks for one; say in your hand-back whether your starter's row stands in the records that you commit.

## Records: a commit of their own

- **Never put records in the commit of a change to code.** One commit approves a tested change, and the other an
  observation. The field notes and the continuity pages have a commit of their own; claims and other coordination state
  may go with them.
- **Commit and push your own at each boundary of the work,** in sensible batches: not many commits, and nothing left to
  build up. Do it before you close or hand over, whatever your role, and also if you end early. They
  go on the branch of the work that they belong to, or on the coordination branch. In the coordination worktree, name
  the files to the seat that runs git there, before your session ends. They need no pull request of their own,
  though a branch of work that has none yet still gets its draft.
- **Where the checkout that pushes holds the comms stream,** render its page before the push, and post nothing but
  heartbeats until the push ends: a message is an edit too.
- **Only the human engineer's word to do no git act leaves them uncommitted.** Then name each file to him and to the next
  agent.
- **The header** is `chore(continuity): land <YYYY-MM-DD> <agent name> session reflection`. The body names the threads,
  the records, and whose edits they are where they are not yours.

## Records: what may go in

- **Anybody commits a shared record whole, by path,** whoever wrote what is in it. What `.gitignore` leaves out is never
  committed.
- **Another session's untracked file:** first see, from its age and from whether its session lives, that nobody is writing it
  now. If somebody is, leave it.
- **A claim on such a file bars nobody.**
- **Never the original of a private recording,** also as test data. A cleaned copy goes in, with an index that names the
  original for those who hold it.
- **Outside those two folders,** a file that another session left uncommitted is still that session's.

## Records: before you add them

- **Check each write at once, by name:** `pnpm exec prettier --check --ignore-unknown -- <files>` and
  `pnpm exec markdownlint-cli2 --no-globs -- <files>`. The push check reads the whole working tree, so a fault left in a
  shared checkout refuses the next push, whoever makes it. Keep its links and paths working too, and mend your own fault at
  once. Check a block that you will append before you append it.
- **After a scripted edit,** read the record once as it is rendered, whole: no check sees a doubled heading mark. After a
  change of a word, search for it across the ends of lines too.
- **After a change to a pattern file,** run `pnpm --filter ./agent-tools validate-patterns-index:fix`, and commit the
  index with it.

## A change that makes the Practice more general

It has a trailer beside `Co-Authored-By`, in the commit that makes the change and never later from memory: whoever takes the
Practice to another repository needs the reason, and that is what a later look at the commits cannot give.

```text
Practice-Generalisation: <element> — <what became more general, and why>
```

- **It is for the Practice's own texts and tools:** `agent-tools/`, `.agent/practice-core/`, `.agent/rules/`,
  `.agent/skills/`, `.agent/directives/` and the copies made for each platform. A mend to this repository's own product or
  paths has none.
- **What counts:** the element now works out what it used to list, asks the repository and not the disk, no longer names
  its host, gives the concept in place of the number of a host's record, or states the general form.
- **Write `(received)` after the element** if the text came from another repository.
- **A long value** goes on in indented lines.
- **Keep no list of these changes beside the commits:** it is read from the trailers. To whom one was offered, or who took
  it, is no part of the trailer.
