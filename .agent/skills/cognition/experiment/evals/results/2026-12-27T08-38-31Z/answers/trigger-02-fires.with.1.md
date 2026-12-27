I haven't run anything: there are no summaries, source documents or summary prompt here. The working directory is empty, and the rest of the home folder holds only config files.

Twenty is enough to catch a cheaper model that's clearly bad, but not to prove it's as good. Even with no serious errors in 20, the true rate could still be about 14%. That may be fine if a person reads each summary, but not if they go straight to customers.

**Proposed test**
- **Decision:** if the cheaper model clearly fails, keep the current one. If it passes, switch only if you can live with that remaining uncertainty. Anything in between counts as no answer, and we don't rerun it bigger.
- **Cases:** 20 source documents picked at random from November, excluding any used to write or tune the prompt.
- **Runs:** the same prompt and settings each time, once with the cheaper model and twice with the current one. The second run shows how much the current model varies by itself.
- **Scoring:** blind, with models hidden and order shuffled. Each summary is checked against its source for invented facts, wrong facts and missing key points. A few are scored twice to see how consistent the scorer is.
- **Check on the scoring:** first confirm it can separate a few summaries you already know are good or bad, taken from outside the 20.
- **Main result:** how many of the 20 have a serious error with the cheaper model compared with the current one.

**What I need from you**
1. Where are November's source documents, the summaries and the prompt? A path is enough.
2. Which model writes the summaries now, and which cheaper one do you have in mind?
3. Who reads the summaries, and what kind of mistake would make one unusable? Would one of those in 20 rule out the cheaper model?
4. What's the most you want to spend, and can these documents be sent to both models?

With those, I'll fill in the pass mark and cost, have the design independently reviewed, and bring you the final page to approve before anything runs.
