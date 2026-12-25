# Does it bite?

A test that nothing can turn red is decoration.

## The check

1. Name the wrong behaviour that the test should catch. Take one for each way of failing that the change claims to close.
2. Change the product code to that behaviour: turn a condition round, drop a branch, skip a write. Put a statement that does nothing (`void 0`, or `:` in a shell script) where you remove one, since a syntax error would be caught by the parser and not by the test.
3. Run the narrowest test that judges the claim. Exactly that test fails.
4. Write the original text back by hand, and run it again: green.
5. Write in the commit's body which changes you tried and what happened.

**A change that survives** is a gap only if it alters a result that somebody requires, such as a status code or a limit on retries. One that alters only a value of our own configuration, and no required result, survives because the rules are working: add no assertion for it. It may also survive because an earlier layer answers first: pass that layer in.

## Tests that look as if they bite

- **A wait for something to be absent** passes before the event has happened. Wait for something that appears after it.
- **A failure for the wrong reason:** the fixture broke earlier than the fault. Make the expectation name the sign of the fault itself.
- **Red both with and without the cure** proves nothing. It must be green with the cure and red without it.
- **An asserted value that never enters the run.**
- **"No error came back"** as a sign of life, where an empty answer has no error either. Assert on content.
- **An input that a likely wrong version passes too.** Choose the input for which the most likely wrong version gives a different result. For a filter by time, put the moment between two events, and not after them all.
- **A copy and the test that pins it, changed together:** passing shows nothing. Read the test's own diff.
- **A run that found no tests** and still ended well. Read the output, and see that your file is in it.

## Where one test covers a class

When a second fault of one class turns up, write the test for the class before you mend the third. For output that may hold only allowed things, put a random marker at every place of the input, and assert that it never comes out.

For a transform, an extractor or a filter on content, green fixtures hold only the cases that somebody thought of. Run it on the real source as well, outside the tests, and read what comes out.

An acceptance measure is compared with a measure taken independently, and never with an earlier result of the same method, which agrees with itself.
