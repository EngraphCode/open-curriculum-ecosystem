# Write a specification

The job **write** of the [`specification`](../SKILL-CANONICAL.md) skill. Size it to the thing: a small function takes a dozen lines.

1. **Read what already settles a point:** schema, code, tests, prose. Link to it. Do not become a second authority for it, and do not copy a large context in. If there is a specification already, keep to [Repairing or changing one that exists](#repairing-or-changing-one-that-exists) as well.
2. **Write the case that succeeds and the cases that go wrong first:** a wrong input, a partial failure, a person who is left out, a stale dependency, two authorities that disagree.
3. **Write each duty so that it can be checked:** under which conditions, who must or must not do what, within which limits, and what happens on failure and recovery. Define a word that two readers could take differently, such as "active". Make "fast" or "reliable" observable, or say that nothing supports it. A figure needs its unit, out of how many, its period, its source, and what follows when it is missed.
4. **Say what is left free,** and what nobody may rely on.
5. **Say whom it serves, what is outside it, and what it needs from others.** Where duties are shared out, write each party's apart, and name what stays shared. Whoever owns the service stays answerable for the whole. A pair that matters goes to connect.
6. **Say how each important claim will be shown, and what stands today.** A test that nobody ran is listed as not run. Where no test can settle a matter, such as comfort, say who looks, by what measure, and what happens when they differ.
7. **Cover what this kind of thing needs.** A topic that plainly applies and is left out is left out in words, with the reason.
   - For an interface: a repeated, late, cancelled or simultaneous call.
   - For a service to people: who cannot use it, what they do instead, and how a wrong decision is challenged.
   - For a running service: its load, who supports it, how it is closed down.
   - For an AI model: name model, prompt and tools with the result; say when it refuses or hands over. Try it on cases it has not seen, more than once. What it must never do is held outside the model: good answers do not show "never".
   - For open research: promise how it works and when it stops, never a finding.
   - For personal data: take no more than the use needs. Correct, withdraw and delete are three things, and history is no reason to keep it.
   - Security, privacy, access and safety stand in the duties that they change, not in a list at the end.
   - A regulated or dangerous field keeps its own standards and its qualified people.

If one round of writing and one of challenge do not settle a choice, keep both options and what would decide.

## Repairing or changing one that exists

- **Keep the old version and its identifiers;** mark each old statement kept, split, merged, changed or retired.
- **Say what the change alters:** meaning, behaviour, authority, evidence or what people expect. The same shape or a new number does not show that the meaning held.
- **Follow it to all who rely on it;** mark evidence that no longer fits; leave the rest alone.
- **Write the way across:** how long both run and when the old one ends, the way back, the mending of what was given out, and who checks what consumers receive.
- **Keep apart** when a thing happened, when it was learned and when it takes effect.

## Where two sources disagree

Do they mean the same scope, version and words? Then mend errors of fact. Then ask who governs the point. The rest stays open for that authority: neither the higher document nor the running code wins by itself. An aim never overrides a ban that applies.

## Give back

- **The specification,** its version and its home, and what changed and why.
- **Its standing, on the draft itself:** proposed or adopted, who may adopt it, and what it may be used for now, such as discussion. Adopted, built and shown to work are three things.
- **What is unknown,** with its treatment, its holder and the use that it blocks.
- **What goes on:** pairs to connect, a use to assess, settled pieces to `plan`.

Stop when the duties in scope hold together, the unknowns are named, and the next act is plain.
