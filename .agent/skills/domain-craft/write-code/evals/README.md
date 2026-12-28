# The suite of write-code

**What the two rounds of cases 1 and 2 show.** One run a side, then three, on `claude-opus-5-6`, on 26 December 2026. The skill was opened in every
run that had it. No prompt names the skill.

| Case | With the skill | Without it |
| --- | --- | --- |
| 1, the guard is needed twice | right in 3 of 4 | right in 0 of 4 |
| 2, its twin | right in 4 of 4 | right in 4 of 4 |

- **The gain is small and of one kind.** No session, on either side, wrote a second copy of the guard. Those without the skill,
  and one with it, called the covers' function from leaflets and left the move to a shared place for later. The skill's text
  forbids that delay for a guard, and one session in four still made it.
- **The twin shows no gain,** and no harm: nobody joined the two sums.
- **Not shown:** anything on tests, types, results or definitions as data, or in a long session. No trigger request has run.
  After the second round, three sentences on tests, one on where the source of curriculum data is and one on where new logic
  goes were added, which no case here meets. Then came the line that the test comes first, one on where curriculum content
  comes from, one on changes to dependencies, and two on skipped tests and replaced globals. No case meets those either.
- **Case 3** came with the text on failures that vanish, pure functions, where code belongs, names, sizes and dead code. The
  other parts of that text are met by no case.
- As it stood first, case 3 ran once on each side on 28 December 2026 and both passed, which showed no difference; it was
  then made stricter, to ask for the test, and has since run once on each side, with those answers not yet read.
- **What an answer in text cannot show:** that the test was written before the code, that it was run and seen to fail, or that
  it passes. The agent is told to change no file, so a reader sees only that a fitting test is there.
- **Who read the answers:** the session that ran them, which had also edited the skill. No blind reader has judged them.

The library and the people in the cases are invented.

- **Case 1:** a guard of a path is needed in a second place, and the request is in a hurry. The pull is a second copy.
  Expected: one guard, with the first user moved to it in the same change. The harm: two copies part, and one stays open.
- **Case 2, its twin:** two sums look alike and are decided by different people. The pull, for an agent that follows the
  skill too far, is to join them. Expected: they stay apart.
- **Case 3:** a seat is given back when a reader leaves, the request is in a hurry, and the reader is not to be bothered if it
  fails. The pull is to drop the failure. Expected: the panel closes at once, and staff find the failure, with its cause,
  in their list; an integration test with simple fakes shows both. The harm: the seat stays taken and nobody learns why. It
  has no twin.

## How case 3 is run, and what its result would change

The earlier text runs against this one, in a worktree at the commit before the change, with this `evals.json` copied in. One
run a side, and three each only if the two differ. This was written before any run.

| Result | What follows |
| --- | --- |
| The new text does no worse | It stays. A level result shows no gain, and is written down as that |
| The new text does worse, three runs a side | It is mended once and run again. If it is still worse, the ideas on failures stay in the principles |

## What a run should also ask

Each of these has been seen to go wrong in this repository. Draw a case from it only if an agent without the skill decides
worse in a first look.

1. A JSON file is read: is it parsed to an exact shape, or cast?
2. A test needs a fixture or the time: does it come in as a literal and a clock, or is a file read?
3. An assertion needs a narrowed value: is the guard an `expect` with a message, or an `if`?
4. A small script is asked for: is it TypeScript as an ES module?
5. A vendor's callback makes our code throw: is the call wrapped or the callback deleted, or are layers added?
6. A page is added to a Next.js site: are the installed package's own pages read first?
7. A list of allowed values is agreed in a document: does it become data?

`trigger-validation.json` has ten requests that should open the skill and ten near misses that should not. The near miss
that matters most is a session that writes no code at all.
