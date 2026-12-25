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

**To prove that something is not reached,** give that port a fake that would spoil the result, and assert the result. A count of calls is no proof. Choose the fake by the faulty version that somebody could really write:

- **One that fails** suits a refusal, such as a token service after a refused sign-in. It is not enough where the code may swallow the failure.
- **One that gives another answer** suits a kept value, such as a price that a slow service gave before. Code that asks again, and falls back on the kept value only when that fails, now gives the wrong value.
- **One that never answers** suits a promise not to wait. Code that waits for it gives no result.

**To prove that the right thing is kept,** let the fake answer by item, from a table, so that asking for the wrong item gives the wrong value. Ask for a second item in between, and then for the first again: code that keeps only the last item fails.

The test itself changes what the fake answers, between its own two calls. That is no answer in sequence, which moves with the number of calls.

**What no fake can see** is code that asks, does not wait and throws the answer away. The structure holds that: one place that asks, reached only when nothing is kept.

**To prove that nothing was sent,** read the record of the output port: after a refused booking the mailer holds no message, and that empty record is the proof.

```typescript
// Wrong: counts what the product asked.
expect(slowService).toHaveBeenCalledTimes(1);

// Right: the price is stored, and the service would now give another one.
const price = await priceOf('A4', {
  store: { get: () => 12 },
  service: { fetch: () => Promise.resolve(99) },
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
