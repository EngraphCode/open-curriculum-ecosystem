# Fakes and ports

**A fake is a simple stand-in that only tests use.** It is passed in as an argument. A runtime stub is something else: product code that returns canned data when the product runs in a stub mode.

**A complex fake is a sign about the product code:** its dependency is too wide. Split the responsibility, and do not write a cleverer fake.

## Which fake

1. **A constant** is the default: an object literal that returns fixed values.
2. **A record of output**, for what the product sends out (below).
3. **A fake whose answer depends on its input** is allowed only when all five hold:
   - the input is data of the contract that flows through the seam, and no internal detail, such as a flag that the product happens to pass;
   - the fake follows the documented behaviour of the collaborator, and a comment says so;
   - it is one expression with no branch;
   - the assertions are on the output, and never on what the fake was asked;
   - the fixtures are large enough to tell right from wrong.

   A fake that gives back its argument is allowed only where the seam's contract is to pass things on. Say in the request for review that you used such a fake, and why.

**A real object that does IO never enters a test.** A real object without IO is allowed where the asserted result depends on what it does; replace any other with a fake.

**Never:**

- a branch or a state machine in a fake: that behaviour belongs to a test at a higher level;
- answers in sequence, or a clock that moves with each reading: both assert how often the product asked;
- a model of a vendor's inside: it holds your guess, and its green shows only that the guess agrees with itself. A check against the real library proves the join.

## What comes in, and what goes out

- **An output port** (a sink, a writer, a sender) receives what the product produces. Read the fake's record as a value, as the receiver would. Where the contract makes messages separate, their number and order count. Text or bytes are read joined together, since the number of writes is buffering.
- **An input port** (a collaborator that the product asks) is never asserted on: not which questions, how often, or in what order.
- **A store that does both** is judged for each operation: what it receives is output, and what it is asked is not.
- **The order across ports** is never the claim.

**To prove that something is not reached,** such as a slow service when the answer is already stored, or a token service after a refusal: give that port a fake that fails, and assert the result. If the product reaches it, the result is wrong and the test sees it. A count of calls is no proof.

**To prove that nothing was sent,** read the record of the output port: after a refused booking the mailer holds no message, and that empty record is the proof.

```typescript
// Wrong: counts what the product asked.
expect(slowService).toHaveBeenCalledTimes(1);

// Right: the answer is stored, and reaching the service would spoil the result.
const price = await priceOf('A4', {
  store: { get: () => 12 },
  service: {
    fetch: () => {
      throw new Error('the stored price was not used');
    },
  },
});
expect(price).toBe(12);
```

**A default helper that the product calls,** such as a file writer, becomes a seam that can be passed in. Prove the behaviour with a fake that exposes the fault, such as a writer that stops half way, and never by the helper's name.

## Test data

- Take fixtures from the schema or from a captured response, and not from what the code assumes: a test that agrees with the code on a wrong contract is worse than none.
- Tie them to the type with `as const satisfies TheType`.
- **Before a capture is committed, take out every credential and all personal or private data:** the repository may be public.

## A seam must not open a door

A flag, a mode or an environment variable that was added so that a guarded thing can be tested can switch the guard off in production. Ask whether it can, and whether the test still shows the guard at work with the seam there. Pass the configuration in instead.
