# Test-driven development

Open this page before you change what code does, when there is no test yet. The other pages come later.

A test written first makes you say what the code is for before you say how it does it. What that gives you first is a good interface, and only then a safe one. A test written afterwards checks a decision that is already made, and tends to repeat the code.

## The cycle

1. **Red.** Write one test for the next small piece of behaviour, by the name and the values that a caller would use. Run it. It fails because the behaviour is missing, and not because of a wrong path or a syntax error.
2. **Green.** Write the least code that makes it pass. Run it.
3. **Refactor.** Improve the code and the test with the test green. Behaviour does not change here.
4. **Commit test and code together,** with every test passing. Then take the next piece.

```typescript
// Red: the function does not exist yet, so this fails.
it('says how many days are left to book', () => {
  expect(bookingLine({ closes: '2027-01-29', today: '2027-01-24' })).toBe('5 days left to book.');
});

// Green: the least that makes it pass. The day comes in as a value, and the clock is read elsewhere.
```

If the first test is hard to write, the design is telling you something: the function does two things, or it reaches for something that should be passed in. Change the design, and not the test.

## Where you start

| You are about to                        | The first red                                                                                                                                                    |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Add behaviour**                       | A unit test of the function that decides it. Make that function if there is none                                                                                 |
| **Mend a fault**                        | A test that reproduces it, at the level of the faulty behaviour. Then cases beside it for the class of fault, and not only for the reported one                  |
| **Change behaviour**                    | The test at the level of that behaviour, changed to say what is wanted now                                                                                       |
| **Refactor, with the same behaviour**   | None: the existing tests are the net, run before and after. If the behaviour that you will move has no passing test, add that first. Add none of inner structure |
| **Change a signature**                  | The call sites in the tests. The compiler's errors are the red                                                                                                   |
| **Mend how a type is derived**          | The compiler again: `{ flat: 'value' } satisfies MyType` fails while the derivation is wrong                                                                     |
| **Change how a running system behaves** | The unit tests of its pieces, and an E2E check that fails against the old system. The check lands with the last piece                                            |

## Cutting the work

A failing test never waits in a commit for a later one, and code never waits for its test. If one commit cannot hold the pair, the piece is too big. Where a proof at a higher level needs several pieces, each commit is whole:

1. The unit test of the first function, and the function.
2. The unit test of the middleware's own logic, the integration test of how it is joined, and the middleware.
3. The unit test of the response's shape, the E2E check of the new behaviour, and the change that joins it all. The check goes green here.

Say before you cut the work at which one surface the new state can be seen: a returned value, a stored record, what is rendered, an effect outside. A step that "needs to test an internal seam", and not a function's own behaviour, is asking for scaffolding.

## It was not test-driven if

- the test was changed after the code, to agree with it;
- a batch of failing tests was committed ahead, or code with its tests "to follow";
- a test sat failing or skipped across commits, at any level;
- the test could only have been written by reading the code.

**If you find code without a test,** do not write one that repeats it. Say what a caller relies on, and test that. If you can reach it only by a mocked module or a global, start a new cycle against a seam that does not exist yet.
