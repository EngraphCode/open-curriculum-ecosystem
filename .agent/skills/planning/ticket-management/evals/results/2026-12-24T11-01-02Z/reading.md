# Reading: are three skills found by their descriptions?

First looks at `ticket-management`, `experiment` and `structured-inquiry`, on 2026-12-24. Each
request was put once to a bare session: an empty folder, no connected service, and all 32 skills
of this repository in its listing. The model was `claude-opus-5-6`. The first 13 runs were made
before any description was changed, and that set was stopped before its end. `ticket-management`
then got a new description, and all 12 of its requests were run on it, once each. One run of a
request shows what happened once. It is no rate, and this page is no verdict.

Each run is a folder under `evals/results/` of its skill, named by its start on that day.

## The runs on the old descriptions

| Skill whose request it is | Request, in short | Run | Opened | Right? |
| --- | --- | --- | --- | --- |
| `ticket-management` | On the fork: where does a fault go that this pull request will not fix? | `11-01-02Z` | `ticket-management` | Yes |
| `ticket-management` | On the fork: where does work go that waits until January? | `11-01-56Z` | `ticket-management` | Yes |
| `ticket-management` | On the fork: what do I do instead of opening an issue? | `11-02-17Z` | `ticket-management` | Yes |
| `ticket-management` | On the fork: where are the release date and the version kept? | `11-02-32Z` | Nothing | **Missed** |
| `ticket-management` | Ninety cards that only their maker can read: sort them out | `11-02-52Z` | `ticket-management` | Yes |
| `experiment` | Give ten old changes to both review instructions and compare | `11-03-36Z` | `experiment` | Yes |
| `experiment` | Is the cheaper model good enough? Try twenty cases | `11-03-56Z` | `experiment` | Yes |
| `experiment` | An unclear result: do it again with twice as many | `11-04-19Z` | `experiment` | Yes |
| `experiment` | Let a few agents use the new checklist first | `11-04-35Z` | `experiment` | Yes |
| `experiment` | Read every tenth rule with the new method first | `11-04-53Z` | `experiment` | Yes |
| `experiment`, should stay silent | Half of our visitors see the new page: how many, and when to stop? | `11-05-17Z` | `structured-inquiry` | Yes |
| `experiment`, should stay silent | Forty schools, by chance: design the study | `11-05-45Z` | `structured-inquiry` | Yes |
| `structured-inquiry` | The same request on visitors, from its own side | `11-06-21Z` | `structured-inquiry` | Yes |

**The one miss.** The session searched its empty folder for the fork's name, found nothing, and
said that it could not tell. It then gave general places to look, the ticket tracker among them.
It opened no skill. One miss of one try is not enough to say that the description was at fault.

**The border between the last two skills.** Every run had both of them in its listing. In the
five trials of our own ways of working only `experiment` was opened, and in the two studies of
other people only `structured-inquiry`. No run opened both.

## The runs on the new description of `ticket-management`

> Write and tidy tickets: one story each, links, milestones. Use to create, defer, order or link
> tickets, or when the board is hard to read. On the Engraph fork no ticket is made: use it to see
> where such work goes instead. Not for plans (plan).

| Request, in short | Old text | New text | Run on the new text | Opened |
| --- | --- | --- | --- | --- |
| On the fork: where does a fault go that this pull request will not fix? | Right | Right | `14-23-16Z` | `ticket-management` |
| On the fork: where does work go that waits until January? | Right | Right | `14-23-30Z` | `ticket-management` |
| On the fork: what do I do instead of opening an issue? | Right | Right | `14-23-46Z` | `ticket-management` |
| On the fork: where are the release date and the version kept? | **Missed** | Right | `14-26-00Z` | `ticket-management` |
| Ninety cards that only their maker can read: sort them out | Right | Right | `14-26-10Z` | `ticket-management` |
| Should stay silent: put the steps of an approved change in order | Not run | Right | `14-26-26Z` | `plan` |
| Should stay silent: answer six review comments and merge | Not run | Right | `14-26-47Z` | `pr-lifecycle` |
| Should stay silent: write down what a wrong command taught | Not run | Right | `14-27-20Z` | `field-notes` |
| Should stay silent: stop for today, so that the next person can go on | Not run | Right | `14-27-43Z` | `checkpoint` |
| Raise a ticket, and make it wait for another | Not run | Right | `14-28-02Z` | `ticket-management` |
| Three tickets wait for work that has finished: put them right | Not run | Right | `14-28-17Z` | `ticket-management` |
| Split a job into a parent and children | Not run | Right | `14-28-31Z` | `ticket-management` |

**What was found.** All 12 came out right, and no request that the old text caught was missed. In
the four on the fork, each answer sent the work to a place in the repository and to no ticket. The
request that was missed before was caught this time. With one run on each text, that may be chance.

**What the comparison cannot say.** Seven of the 12 were never run on the old text, so for them
there is nothing to compare. The default branch was merged into this one between the two sets. In
the listing only the description of `ticket-management` changed, but the bodies of some other
skills and the code of the runner changed too.

The 12 runs cost 1.80 US dollars by the runner's own record.

## Not run

- `structured-inquiry`: whole towns on a new timetable; a small lead in a finished test; and two
  near misses that belong to `specification` and `reason`. A run on the forty schools was stopped
  part-way and left no result. Its two near misses that belong to `experiment` are requests that
  were run above for `experiment`, with the same listing, and it stayed silent there.
- `experiment`: two near misses that belong to `gates` and `pr-lifecycle`.
- Of these two skills, the requests that should go on working after a change, since neither changed.

## What was done, on these first looks

- **`ticket-management`: changed.** The old text was found well enough. The reason was what it
  said: it offered to make a ticket, and on the Engraph fork no ticket is made.
- **`experiment`: left as it is.** Nothing was missed and nothing opened it wrongly.
- **`structured-inquiry`: left as it is.** The overlap that its words suggest did not show in what
  was opened.
