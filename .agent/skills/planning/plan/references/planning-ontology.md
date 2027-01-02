# Plan: the planning framework

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read the first part when the framework is new to you, and the rest before you run the work under a plan.

Plans form one graph. Its terms, its shapes and its rule queries, in `.agent/ontologies/planning/`, are the one source of what a program holds a plan to: where this page, or the table of tiers in the skill, differs from them, they are right. Every rule refuses, but for those on the size or the number of things, which ask for a look. A plan, and each thing in it, such as a criterion, a step or a link, has an id of its own that never changes, and a plan has a new `p:hasVersion` whenever its text changes. These pages call a term by its name in a plan, such as `p:state`, and a state by its own word: `done` is `p:done` in the file.

Before the first plan of a new repository can be checked, that repository needs three things. `.agent/ontologies/planning/README.md` names them, under "Writing a plan".

## How the tiers fit together

**Six tiers, each serving the one above it.** The table in the skill says what each is. In a library that lends tools, one line of plans could run like this:

| Tier           | In the library                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Vision         | Anybody in the town can borrow the tool they need                                                                               |
| Initiative     | People find out what they can borrow before they come                                                                           |
| Strategic plan | The bet: a list on the website brings people who did not know of the library. It has criteria that would show whether it does   |
| Delivery plan  | The first of at most ten: the list shows each tool and whether it is in. People can use it, and it shows whether anybody looks |
| Work plan      | One job in that: the list marks a tool as out when it is lent                                                                   |
| Job card       | Closed steps inside that job: put these forty names in the agreed form                                                          |

- **Links point upwards only.** A plan names the one it serves, by its id, and what serves what is worked out from that. The one exception: a delivery plan names its own work plans in its stages, by `p:hasStage`, so that their order and its pull request can be read. From every plan the links lead up to a vision, and the command refuses one from which they do not.
- **A bet is taken one delivery plan at a time.** Only the next is written in full, and the later ones are only `named`. Each delivers something that people can use, or evidence that changes what is decided next. So a bet that fails is found early, with little built on it.
- **Every plan, at each of the six levels, says why, who, when, impact and value,** a repair and a new repository's first vision too, each once, in entries and gains of their own. A plan that lacks any of them is refused, whatever its state and however old it is, and so is one in which two of them say the same. So is one in which one of them only repeats the title, the `p:summary`, `p:theVision`, the `p:outcome`, the `p:intent`, the `p:job` or a criterion, or is filled in with the words of the form, or with words that answer nothing, such as "TBD", "Not known yet" or "See the plan above". A reason that only restates the task, or says that nobody can find it out, passes the check, and so does one that only sends its reader elsewhere by a link, such as "See the plan above" with its last words made a link: whoever reviews the plan has to look for each.
  - **Why** stands in the entries of `p:why`: the reason for the work, and not the work. For changing the battery of a smoke alarm, "The alarm needs a new battery" is the task. "If its battery runs out unnoticed, a fire could start and the alarm would stay silent" is a why. Every plan gives one, also a plan whose work has ended, and none says that the reason cannot be found. Where nobody wrote it down, work it out from the plan and, where it has them, from what its commits changed, and mark it as your own reading, as below.
  - **Who, when and value** stand together in each `p:Gain`, which the plan names through `p:hasGain`: somebody, the situation they are in, and what they can then do. It ends with a time when that happened, or with what makes the author expect that it will happen.
  - **Impact** stands in the entries of `p:impact`: what changes because they can do it.
  - **A reason or a gain that you worked out yourself is marked as yours: in `p:why` or `p:impact`, put `Our own reading:` before the first sentence that is yours,** such as "Our own reading: patients miss their appointments because the letter reaches them too late." Otherwise whoever reads the plan takes your guess for something known.
  - **What matters and is not known** is an open question. Step 4 of the skill says [where it stands](../SKILL-CANONICAL.md#4-write-what-no-check-can-see).
  - **In a job card,** none of these entries tells whoever carries it out to do anything. What is to be done stands in its steps, by `p:hasStep`.

  In a plan each thing has an id in the place of these short names:

  ```turtle
  :gain
    a p:Gain ;
    p:place 1 ;
    p:who "A member who works in the daytime" .

  :when
    a p:Entry ;
    p:place 1 ;
    p:text "They need a drill tonight, and would travel across town without knowing." ;
    p:entryOf :gain ;
    p:ofField p:when .

  :value
    a p:Entry ;
    p:place 1 ;
    p:text "See which drills are in, and book one." ;
    p:entryOf :gain ;
    p:ofField p:value .

  :happened
    a p:Entry ;
    p:place 1 ;
    p:text "Nine members came for a drill in October, and it was out." ;
    p:entryOf :gain ;
    p:ofField p:happened .
  ```

- **Upkeep needs no bet of its own.** It still starts only under an agreed strategic plan; with none, ask the owner. A repair points to what it `p:restores`, a criterion of a strategic plan or a thing in use, in place of a parent that it would only pretend to serve. A thing in use belongs to a repository, and leads to its vision.
- **The review rounds of a pull request** are PDR-132's, and bind when the plan is written. Its size is cut then too: [small by design](special-cases.md#small-by-design).
- **A theme is no tier.** It is a label for finding plans, and nothing serves it.
- **What is no prose has a size limit of its own,** beside the lines and characters of the prose in the skill's table. The command says when it is passed.
- **`p:hasPause` says that the work of a strategic plan or a delivery plan is paused,** with the day in `p:pausedOn`, as the record gives it, and the record that paused it in `p:path`. The `p:state` stays, and the plan counts against every limit as before. It is taken out when the work goes on, and when the plan ends.
- **`--stamp` refuses a new file** until the title is written, and the text of each decision, criterion and proof.
- **`--root`** gives the plans command another repository's plans, such as `--root seed-library=/work/seed-library/.agent/plans/tiers`.
- **`--files` and `--records`** give the plans command another repository's checkout, and the folders of decision records and things in use: see `--help`.
- **A plan holds the present intent alone.** Who takes the work, who reviews it, how it went and what it said before stand on the pull request and in git.

## Limits that no program checks

These bind whoever runs the work, and not whoever writes a plan: the Coordinator who runs a delivery plan, and an Implementer for the job cards of its job. The command says nothing when one is passed.

- **Ten minutes for a work plan** are those of its one Implementer, from its start until its own proofs pass. In the estimate, a tested module copied with its tests is sized in minutes, and not as fresh code. A run that passes ten finishes what is in hand. Then comes a **step back**: its Coordinator asks whether it still serves its purpose, and decides: go on, reshape or stop.
- **The checks of a work plan come first.** Every `test`, `lint` and `tool` among its proofs is in place, in the file that it names in `p:runs`, before the rest of the work starts, so that each criterion can be measured from then on. Every other plan names the file of such a proof in `p:runs` from the start too. The plan has no list of them: the `p:proofKind` of each proof says it. An `observation` has nothing to put in place. The command refuses such a proof with no file, and a file that is not there and that neither this plan nor one before it writes. That they were made first, no program sees.
- **A step back after every work plan,** beside those that the delivery plan lists in `p:hasCheckpoint`. With one stage, whoever adds a work plan chooses the `midpoint` again, near the middle.
- **At most two fixes and reruns together** in each work plan and in each job card that is upkeep by itself, and at most two in the whole delivery plan. Where a third would happen at either level, take a step back and assess the goal. A mend that ends harm to people never waits for the count. This covers that mend and nothing after it: as soon as the harm has ended, the fixes are counted, and where that was a third, the step back comes before any other fix.

## A strategic plan and its limits

- **Appetite:** a strategic plan may state one, and needs none. Where it does, it is at most ten delivery plans, fixed when the strategic plan is written. It may be set lower. Only the owner raises it, and the command shows one that was raised. One more plan than it allows stops the work for a step back, and is not refused. The ten is for a time, until the owner has reviewed the planning limits, and it was four before. Those that are live, yielded, done or stopped count, and none of them is taken out or goes over to another strategic plan.
- **No number here refuses anything.** When one is passed, [look at the whole](when-a-plan-meets-a-limit.md#a-number-of-plans-is-passed), then go on, reshape or stop. The limits of rules 17, 18 and 30 in `.agent/rules/planning-and-delivery.md` do stop a start, whatever these numbers allow.
- **Three `active` initiatives,** and five active strategic plans across all of them. The five is for a time, until the owner has reviewed the planning limits, and it was three before. Only the owner starts an initiative.
- **Four `live` delivery plans** over all the repositories that are read together, and one in each strategic plan. The four is for a time, and it was three before. It is three again when the first of the four has ended: whoever ends that plan [puts three back](ending-a-plan.md#the-number-of-live-plans-goes-back-to-three), in the same piece of work. No program tells them. Upkeep for which another plan yielded is none of the four: when it ends, that plan takes its place back, and the four goes on.

## Plans that are not active yet

- **A `sketch` is a strategic plan that is not active.** It may have delivery plans, but none of them starts until it is `active`. It holds everything else that an active one must have.
- **An active initiative may hold any number of sketches,** its next bets. No number gives an order among them. When it is next planned, each that nobody now means to carry out and that the owner never agreed is taken out, and the owner is told. One that the owner agreed stays, and the owner is asked whether to stop it: only that yes makes it `stopped`.
- **Two `inactive` initiatives,** and two sketches in one that is not active, are numbers of the same kind. An `inactive` one holds only sketches.

## A plan over its limit

Twelve work plans in a delivery plan is such a number too, and not a target.

What to do when a plan at any tier is over a limit, when a number is passed, or when a limit itself seems wrong, is on [the page on limits](when-a-plan-meets-a-limit.md).
