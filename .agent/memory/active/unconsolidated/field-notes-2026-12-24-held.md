# Field notes held for a review

Entries of the field notes, as committed at `743642bc9`, on the Capability Foundations. They wait
for the human engineer's own review of the Capability Foundations.

## 2026-12-11 — Ganymede mends Ether (e8dd43): a stage 0 rework, the smoke ruling, a tidy

### Later, 2026-12-11 (Ganymede mends Ether, e8dd43, relayed by the coordinator seat)

- **The unharvested Copilot thread on 1228 was right, and the cure was a test.** The child
  multiset still passes when two indices swap children, which cuts a cycle off the root. A test
  now reaches every index of every tree up to 1024 nodes by descent, following the turns that
  name each index. With the swap applied to `leftChild`, the multiset and climb tests passed and
  the new test failed for every length from 4. The reply and the resolve went through merge-bot.

## 2026-12-12 — Buzzard spins Headwind (ad1d80), afternoon: the owner's foundation layers

### Mistakes Made: corrections from the owner

- **The question.** On draft #1228 (`packages/core/binary-tree-indices`), the owner, sent
  12:24:21 UK, verbatim: "But then we need to discuss what the first few layers from the bottom
  up, in the foundations should be called, and what the dependency rules for them are", and "if
  we split out the admission check, what is the other part of the binary tree, and is that also
  a foundation capability, and is the binary tree then one level above both of those, combinding
  them?"
- **A foundation needs no second use to be split.** The same message, verbatim: "the
  foundations are design to be completed, they do NOT NEED a second use case for a split to be
  valid." The seat had judged the admission check in #1228 a lower unit "due at its second
  user". A Capability Foundations unit is designed to be complete; a second consumer does not
  gate its split.
- **Five answers on the layers, each corrected.**
  1. The seat proposed three groups: Admissions, Relations, Compositions. The owner, sent
     12:31:18 UK, verbatim: "those seem like classes of thing rather layers of composable
     abstractions, with higher levels composed from lower levels, so those types are a separate
     dimension from the layers, and the layers need names".
  2. The seat began numbering layers by what a unit uses (one above the highest unit it uses),
     and withdrew that in its reply of 12:48:59Z because an agent-written document gives that
     number another name, dependency depth.
  3. In the same reply it reported that the layers were already named per family in the
     agent-written architecture documents and that no ladder common to all foundations was
     required; in its reply of 12:53:10Z it advised no new ladder until a second family showed
     the same transitions.
  4. The owner, sent 13:01:41 UK, verbatim: "The layers names. What structure are you
     proposing? Is that a good structure?" The seat proposed three labels per unit (layer,
     kind, home), with the rules "A higher layer may use any lower one directly" and "Nothing
     is read from the folder" (its reply of 13:08:05Z).
  5. The owner then stated the design (quoted whole below, sent 14:18:21 UK) and asked: "I
     would like you to release your assumptions, step back, and immerse yourself those
     concepts, reflect, and reflect again. Identify the frames that were holding you back, and
     actively challenged them, and then step back again." The seat went to read how the
     estate's present package tiers are enforced, to support his statement. The owner, sent
     14:23:36 UK, verbatim: "It doesn't matter what the estate does, we are designing a change
     and an improvement and innovation".
- **What the five share, the seat's reading.** Each answer measured the owner's design against
  something that exists (a record of his earlier words, an agent-written document, a textbook
  distinction, the estate's package tiers) before standing inside it. The frames the seat named
  in its reply of 14:25:20Z:
  - precedent taken as warrant, when the owner is designing something new;
  - a layer read as a permission on imports, where the owner means what a unit is written in;
  - answering his design from the auditor's seat, with weaknesses and falsifiers, before
    standing inside it;
  - arranging the work by family (vertical slices such as the heap route), where his axis runs
    across every family;
  - "strict layers force pass-through code", held as fact and never tested.
- **The documents hand the old answer back, the seat's reading.** The agent-written documents
  under `docs/architecture/foundations/` render layers as optional and family-local (the
  sentences are quoted below). A seat that reads them before the owner's word hands that back to
  him as his decision. The numbering the seat withdrew to agree with a document was nearer his
  statement than what replaced it.

### The owner's statement of 14:18:21 UK, and what it leaves for OCE

- **Verbatim:** "Capability Foundations is going to grow. There are multiple layers. The lowest
  layer is fundamental, complete, completable, completed, the smallest useful parts. The next
  layer up is composed of the last layer down only. A typical algorithm or data structure of
  moderate complexity I expect would be no lower than the third layer. Something involving
  several algorithms and data structures and domain logic would likely be a fifth layer item.
  After that we are probably moving out of capability foundations and into libs, after that
  SDKs and similarly complex things, after that apps. Each layer is composed from the layer
  below it. Completeness is total at the lowest level, least complete at the highest level. The
  lowest levels are the most abstract, applicable in many contexts. The highest levels are the
  most specific to a given domain or intent. Perpendicular to that are some other classes of
  things, possibly they only apply to the lowest three or four levels."
- **Where the architecture documents differ from it**, each read at source for this entry:
  - `docs/architecture/foundations/reliable-atoms-and-composition-architecture-2026-09-08.md`
    §3: "Their number and names follow the system’s responsibilities, rather than a prescribed
    universal stack." and "An upper composition may use any suitable lower capability
    directly."
  - `docs/architecture/foundations/oce-cf-reconstruction.md`: "No empty forwarding layer or
    compulsory adjacent-grade hop is required."; its rows N11 ("Reject mandatory stratum
    names/placement; retain optional explanatory views.") and N12 ("Reject flat bands, a
    universal state tier or graph-alone sufficiency; preserve the local-contract
    counterframe."); and stage 1's row, "Complete BinaryTreeIndices with its own admission
    outcomes."
- **The seat's placement on paper** (its reply of 14:25:20Z, not checked against the code):
  admission and the tree-index arithmetic are lowest-layer parts, and BinaryTreeIndices
  combines them one layer up, with a law of its own: the bounds and the arithmetic close. Two
  points it left open for the design: what domain the lowest-layer arithmetic has, so that it
  is complete without admission; and what BinaryHeap's reach to storage two layers down shows
  is missing between.
- The named next steps, and what #1228 owes, are in the continuity index §Next Safe Steps.

## 2026-12-17 — what the first element of the Capability Foundations taught

The element is `tree-arithmetic` in `packages/foundations/parts`: three one-line functions. Each
entry is one instance, from this one element on one laptop, and says whether the next element
would be built differently for it.

- **An imported one-line function measured up to about 5% slower than the expression written in
  place, and the cause was not found.** `parentOf` read 5.3% to 5.8% slower in three runs of 30
  processes, with noise under 0.6%. `leftChildOf`, once its body was the by-hand expression
  itself (`2 * index + 1`), read 4.3% and 5.6%. The seat's first account, a call across the module
  boundary, did not survive the check: V8 inlined both functions, `parentOf` declared in the
  caller's own module compiled to the same loop as the imported one, and in the one build
  examined `leftChildOf`'s loop was the by-hand loop. No timing separated the import from the
  arithmetic, and no compiler output was taken for the final form. Next element: before a cause
  is written down, a timing is made that isolates it, and the compiler's output is taken at the
  commit that is timed.
- **A lint rule shaped the code before anyone asked what the rule was for.** The magic-number
  rule refused a literal 2, so the two went into a module constant; the bundler emitted a module
  variable, and the first timing read `leftChildOf` 25.5% to 27.2% slower. It became
  `index + index + 1` to satisfy the rule, and at the third step the rule was changed to accept a
  2. Next element: when a rule inherited from the estate bends the code, the rule is questioned
  first.
- **Two timings were run without their command lines and commits saved,** and could not afterwards
  be tied to the code they measured. From the third on, each run's output opens with the clock
  time, the commit, the Node version, the count of changed files, the built file's hash and the
  command. Next element: the same header on every proof and timing, from the first run.
- **A pass line of 5% sat beside a systematic uncertainty of 5%, on a laptop under load.** Two runs
  in a row put one function either side of the line. The proof tool's own verdict called a 1%
  difference "slower" where the uncertainty rule calls it no difference, because the tool judges
  against one draw of noise with no margin. Next element: the criterion states its margin and how
  many runs decide it before the first run, and the tool's verdict uses the same rule.
- **A mutation score of 100 rested on three killed mutants.** Six were made and the compiler
  refused three; the mutation tool has no mutator for shifts, bitwise operators or number
  literals, which is most of what this element is. The check of every index and the tests'
  faulty versions carried the proof. Next element: the mutators that apply are listed before the
  score is read, and what they miss gets a named proof of its own.
- **The proof of every index had run once, before the code changed.** It was run again at the
  final commit only because a review asked what its output was tied to. Next element: a proof is
  re-run at the commit that merges, and its record names the built file's hash.
- **Three texts said the opposite of the gate.** Two directives and a governance page said a
  mutation score is never a gate while the branch made it one for this tier. A sentence about
  where a gate runs is checked against the hook file and the script it calls.
- **A review's text mend broke a gate.** A suggested glob for knip dropped an extension, knip
  reported a configuration hint, and the knip gate fails on any hint; the pre-push check caught
  it. Next time: after a mend to a configuration file, the one gate that reads it is run before
  the commit.
- **A script that went on past a failed commit wrote over a record.** Outputs were named by the
  commit's hash; the commit failed, the hash was the old one, and the earlier proof's output was
  replaced. It was restored from the session's transcript and marked as restored. Next time: a
  run script stops at the first failure, and an output's name is taken after the commit is read
  back.
- **Tool surprise:** the commit-message check read a body line that began `1:` as a footer and
  refused the message. Rewrapping the sentence cured it.
- **A description, a comment or a record claims only what a named command or source line shows.**
  A check of the first element's pull request description found eight claims that did not hold,
  among them a cause stated for a slowdown that no measurement isolated. Next element: each claim
  is paired with the command or the source line that shows it before it is published, and a claim
  with no pair is cut.

## 2026-12-18 — what the lint and the timing tool of the Capability Foundations taught

Each entry is one instance, from the branch that gave the foundations their lint and their
timing rule.

- **A hand-written list of refused names let most of the host through.** Deriving the list from
  the package that defines the host's globals closed it: `HOST_GLOBALS` in
  `packages/core/oak-eslint/src/configs/foundations-reads.ts` is the `node` set of `globals`,
  with a test that names members it must hold and leave (`foundations-reads.unit.test.ts`).
- **A guard at a composition root is proved only by a check that goes through that root.** Tests
  of the pure parts beside a command's entry or a configuration's factory proved neither; the
  smokes `agent-tools/smoke-tests/foundations-proof-cli.smoke.ts` and
  `foundations-eslint-config.smoke.ts` run the command and build the configuration as a
  workspace does.
- **A test that echoes a rule's options proves the options, not the refusal.** The test that
  restated the options of `import-x/no-extraneous-dependencies` said nothing of what ESLint did
  with them against a manifest; it was removed, and the smoke `foundations-eslint-config.smoke.ts`
  lints planted packages against real manifests, and failed when a development tool was made
  lawful in a layer's source.
- **A planted control must lie beyond the limit of what the machine can tell apart, or it can
  never be seen,** so it is derived from the stated uncertainty: `plantedCalls` in
  `agent-tools/src/foundations-proof/programs.ts` plants it at twice the limit.
- **The stated uncertainty is a rule for the machine at rest.** In the timing tool's first
  reading, at `1f35e8f4d`, on a loaded laptop (the system's load averages read 3.99, 5.61 and 6.90
  at its start), one batch of six measured its control, planted 10% slower, at 4.3%: that batch's
  error was larger than the ±5% the run was told. One reading under load exceeded the stated
  limit, and the batch judged nothing, as `judge` in `agent-tools/src/foundations-proof/judgement.ts`
  provides.
- **Reviewers who ran nothing found, by reading the installed tools' sources, cases that the lint
  plugin's 890 passing tests did not.** Each finding was confirmed by a failing test before it
  was mended; one did not reproduce: a run saved by the README's command holds no line of pnpm's,
  which writes its own to standard error (`packages/foundations/parts/README.md`, "Speed, as a
  report").

## 2026-12-18 — what a day of layer rulings and a merge-tool change taught about how the work was run

- **A guard merged before the rule it guards had settled, and was rewritten the same day.** The
  shape gate's layer rule merged in pull request 436 (a layer may list earlier layers); the
  owner's ruling that a layer imports only from the layer directly below came hours later, and
  438 rewrote the validator, the lint cases, the ADR and four documents. The wider rule had come
  from the seat's reading of an earlier sentence of the owner's, which he did not recognise when
  it was quoted back.
- **A misreading went into a brief and an agent built it.** The seat read two sentences about
  grades (primitive, component, subsystem) as contradicting the layer rule and briefed their
  correction; the builder wrote the layer rule over them; the documents reviewer caught it before
  the push. A grade is not a level. The fault was the brief's claim about what a document said,
  which the seat had not checked against the document.
- **Jobs were started while the ruling that bounded them was open,** and were re-scoped while
  running (tests held to one layer below, then withdrawn; a document's change added, then
  removed). Each change of scope reached a running agent as a message it had to reconcile with
  work already done.
- **A skill was written, evaluated at cost and pushed before the architecture it records was
  agreed.** It was then parked. The owner: skills "exist to record the agreed architectures and
  approaches and mechanisms, we can't write the skills until we have those".
