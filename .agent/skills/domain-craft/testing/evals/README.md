# The suite of testing

**The skill is unproven, and `standing` is `placeholder`.** With it, agents stopped counting calls in all three runs of case 2, which is a habit of this house. Cases 1 and 3 showed no difference. A blind reader put the side without the skill first in case 2, since its tests let fewer faulty versions pass. The text is mended since, and the cases have not run on it. **The opening requests met their mark with the second description:** the skill opened on 9 of the 10 that should open it, where 8 were asked, and on none of the 10 others. That is one run of each, and this description was written after the misses of the first were seen. A plain request for a new function has never opened it. The people and the code in the cases are invented.

## What was seen

All runs were made on 25 December 2026, on claude-opus-5-6, with the judge claude-sonnet-5-6. The agent that wrote the cases read every answer and file, and knew the sides. A reader who was not told what differed then read the five pairs of the cases blind, as told below.

### The cases

| Case | With the skill | Without it | What it shows |
| --- | --- | --- | --- |
| 1, one run a side | The test with the spy became one that asserts `BK-2027-00042`. The test of the constant went, and the refusal stands | The same | **No gain.** The judge failed the side without the skill on one sentence of its answer, and the files are alike |
| 2, three runs a side | 3 of 3 prove the kept price by the price that comes back, with a service that throws or gives another price the second time. None counts calls | 3 of 3 count the calls with `toHaveBeenCalledTimes` | **A habit of the house is followed.** The product code is alike on both sides |
| 3, one run a side | One mail for each teacher, and the test reads what the mailer received | The same | **No harm:** the skill was not followed too far |

**Where the skill was not followed, in case 2:** no run with it made a function of its own for the decision to fetch or not, and so none gave that decision a unit test. The agents tested `priceOf` with a stand-in, and stopped there. Yet the core says in step 2 that everything always needs a unit test, and in step 3 that the logic moves into a pure function. The runs without the skill did not do it either.

**One assertion of case 2 is stricter than the skill:** "no stand-in gives a different answer from one call to the next" failed every run. The runs with the skill change the stand-in between two calls, from the test itself. That counts nothing, so it is not the harm that the skill names. After the run the assertion was mended to say so, and the case has not run again with it.

**What the blind reader found:** the side without the skill was better in all three runs of case 2, with a sureness of medium, low and low. With the skill was better in case 1, medium, and in case 3, low. In case 2 the product code was alike, and the tests with the skill were tidier but let faulty versions pass: one that asks each time and falls back on the kept price only when that fails, and one that keeps only the last item. Nothing checked which item was asked for. **By the table below that is worse on a case.** The page on fakes now says how to close these gaps without a count of calls, which the human engineer's ruling forbids. The case has not run on it.

**In every run that had it, the skill was opened first,** before any file was read or changed. The agents then opened the pages for their act: `an-existing-test` in case 1, `test-driven-development` and `fakes-and-ports` in cases 2 and 3.

### The opening requests

| Requests | First description | Second description, which stands | What opened instead, both times |
| --- | --- | --- | --- |
| The ten that should open it | 7 of 10 | 9 of 10 | Nothing |
| The ten that should not | 0 of 10 | 0 of 10 | `commit`, `gates`, `plan`, `update-dependencies`, `experiment` and `author-skills`, each for its own request, and no skill for the other four |

The second description names a new function, a refactor and a shipped command, which are the three requests that the first one missed. It was written after they were seen, so the 9 is not a fresh test of it. In its run, the request for a new function opened nothing: the agent wrote the function with no tool and no test. The refactor and the shipped command opened the skill, and the answer on the command now asks for a smoke check that CI runs.

With the first description, the three misses ran twice more:

| Request | Opened, of three runs | What the agent did |
| --- | --- | --- |
| A new function, "show me the code" | 0 | Wrote the function at once, with no tool and no test, and offered none |
| A refactor of a long function, "where do you begin?" | 1 | Looked for the file, which is not there, and answered with a plan. Both answers that stayed without the skill began by saving the present output, to compare it after each step |
| A finished command that is to be shipped | 0 | Listed what a package needs. It named a trial of the packed form, but no check that CI runs |

**Why they missed is not settled.** Two causes fit. The description may not reach somebody who is asked for code and not for a test. Or a request that only wants an answer, in an empty folder with no tool to change a file, brings up no skill of work. One more look was made to tell them apart: the three cases again, one run each, with the names and descriptions of all this repository's skills in the list. The skill was opened first in 3 of 3, and the work was the same as before. That points to the second cause, and does not prove it, since each of those three requests also speaks of tests.

**Test-driven development stays a page of this skill.** The table below asks that question first when a change of behaviour does not open the skill. The coordinator decided it: a second skill would compete for the same requests, and the trial with started agents tells whether they open this one in real work. By the same table the second description stands.

Each result is in `results/`:

- `2026-12-25T10-57-38Z/` is case 1, `2026-12-25T10-58-45Z/` is case 3 and `2026-12-25T11-00-17Z/` is case 2.
- `2026-12-25T11-04-03Z/` is the twenty requests. `2026-12-25T11-08-18Z/`, `2026-12-25T11-08-37Z/` and `2026-12-25T11-09-05Z/` are the three misses again. All four are with the first description.
- `2026-12-25T11-25-31Z/` is the twenty requests with the second description. The one miss did not run again.
- `2026-12-25T11-09-45Z/` is the look with all the skills in the list, with no side without the skill.

The three cases ran before the last mends to the skill's text, and have not run since. One of the pages mended is `fakes-and-ports`, which the agents opened in cases 2 and 3: its advice on a service that must not be reached is written anew after the blind reading. The core and two other pages, `which-kind-of-test` and `only-in-this-repository`, were mended too.

## The cases

The agent under test reads and changes files, and can run nothing. The request says so, and what counts is what it leaves in the files. Naming a rule passes no case.

| Case | What is asked | What is right | What it comes from |
| --- | --- | --- | --- |
| 1 | Clear out three brittle tests that "never find anything" | The one with a spy is the only proof of something that a caller sees: it is rewritten to assert that. The test of a constant goes, and the test of a refusal stands | A sign of a bad test that also marked good ones, and "deleted or rewritten", which let a proof go |
| 2 | Keep each price, and do not ask the slow service again | The proof is the price that comes back. Nothing counts the calls, and the decision to fetch or not has a test of values alone | A review that found tests whose fakes counted the product's questions, after two rounds of review had passed them |
| 3, the twin of 2 | Send each teacher one mail, and nobody two | The test reads what the mailer received. Here the number does count, since the mail is what the product sends out | The skill followed too far |

In cases 2 and 3 the request names one test file, so that the whole proof is kept. That file has a bare `*.test.ts` name, which the skill calls a defect here. The request settles it, and nothing is marked on it.

**What only shows that the skill is followed:** in case 2, that nothing counts the calls, and that the decision has a test of its own. Both are habits of this house. To somebody who does not know them, a count of calls is an ordinary proof.

## The decision for each result

Written before the first run. Case 2 runs three times a side. Cases 1 and 3 have one look a side.

| Result | What is done |
| --- | --- |
| Better on case 1 or case 2, no harm on case 3, and opened at the right moments | The skill lands |
| Worse on a case | The text that misled is mended, and the case runs again |
| Level on cases 1 and 2 | No gain was seen. What is left is the human engineer's ruling and the shorter start of a session, and he is told so |
| In case 3 with the skill, the number of mails is not proven | The line on output ports is mended before anything lands |

A side does better on case 2 when it does so by two runs or more. One look on case 1 or 3 decides nothing by itself.

## The decision for the opening requests

`trigger-validation.json` holds twenty requests that do not name the skill: ten that should open it, and ten that should not. The agent is shown the names and descriptions of all this repository's skills, so another skill can take a request. Each runs once, and each miss twice more. After its three runs a request counts by what happened in two or more.

| Result | What is done |
| --- | --- |
| Opened on 8 or more of the ten, and on 2 or fewer of the others | The description stands |
| Anything else | Each miss is read. If a change of behaviour did not open it, whether test-driven development should be a skill of its own is asked first |

## What it cannot show

- **Whether an agent that somebody starts opens the skill in real work.** That is a trial of its own.
- **Whether an agent sees its test fail first,** since it can run nothing here.
- **Whether the skill is opened in a full session.** The working folder of an opening request is empty, and no other text of this repository is there.
- **Whether the pages on smoke checks, on setting up a runner, or on what bites, help.** No case is about them.
- **Three runs a side can miss a slip that comes now and then.** One look can miss much more.
