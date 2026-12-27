I haven't run the trial: there are no summaries here to test. The repo is empty, with no summaries, source documents, prompt or config naming a model. I couldn't check my saved notes because access was denied.

To start, I need:

1. **The inputs:** a path to November's source documents, the summaries made from them, and the prompt that produced them. If the documents are sensitive, tell me whether they can go to the cheaper model.
2. **The two models:** which one writes the summaries now, and which cheaper one you have in mind.
3. **What makes a summary unacceptable:** I'd suggest a wrong fact, a missing key point, or something you'd have to rewrite before sending. Two or three past summaries you thought were bad would let me check that the scoring catches them.

**How I'd run it**
- **Selection:** pick twenty November documents at random, making sure long and awkward ones are included.
- **Summaries:** give both models the same prompt and documents. I'd run the current model fresh, twice, to show how much its output varies anyway.
- **Scoring:** check each summary against its source without knowing which model wrote it. You'd also blind-score a handful, so you're not relying only on a model's judgement.

**What twenty can tell you**
- **Clear failure:** if the cheaper model gets facts wrong in several of the twenty, don't switch.
- **Clean result:** this doesn't prove the models are equal. Even with zero failures in twenty, the true failure rate could still be as high as about 14%. That may be fine if someone reads each summary before it goes out, but not if they go straight to customers.

So **does anyone check the summaries before they're used?** If so, twenty is a sensible test. If not, I'd use more documents or keep a review step for the first few weeks after switching.

Once I have these, I'll send you a one-page design with the cost for your approval before running anything.
