# The suite of testing

**Nothing has run yet, so the skill is unproven and `standing` is `placeholder`.** The people and the code in the cases are invented.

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
