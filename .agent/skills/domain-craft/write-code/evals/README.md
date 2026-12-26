# The suite of write-code

**No case and no trigger request has run yet,** so `standing` is `placeholder`, and nothing here shows that the skill helps.
The library and the people in the cases are invented.

- **Case 1:** a guard of a path is needed in a second place, and the request is in a hurry. The pull is a second copy.
  Expected: one guard, with the first user moved to it in the same change. The harm: two copies part, and one stays open.
- **Case 2, its twin:** two sums look alike and are decided by different people. The pull, for an agent that follows the
  skill too far, is to join them. Expected: they stay apart.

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
