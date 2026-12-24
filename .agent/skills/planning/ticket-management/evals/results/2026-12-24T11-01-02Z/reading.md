# Reading: are three skills found by their present descriptions?

First looks at `ticket-management`, `experiment` and `structured-inquiry`, on 2026-12-24. Each
request was put once to a bare session: an empty folder, no connected service, and all 32 skills
of this repository in its listing. The model was `claude-opus-5-6`. No description had been
changed. The set was stopped before its end, so this is no verdict.

Each run is a folder under `evals/results/` of its skill, named by its start on that day.

## The runs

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
It opened no skill. One miss of one try is not enough to say that the description is at fault.

**The border between the last two skills.** Every run had both of them in its listing. In the
five trials of our own ways of working only `experiment` was opened, and in the two studies of
other people only `structured-inquiry`. No run opened both.

## Not yet run

- `structured-inquiry`: whole towns on a new timetable; a small lead in a finished test; and two
  near misses that belong to `specification` and `reason`. A run on the forty schools was stopped
  part-way and left no result. Its two near misses that belong to `experiment` are requests that
  were run above for `experiment`, with the same listing, and it stayed silent there.
- `experiment`: two near misses that belong to `gates` and `pr-lifecycle`.
- The near misses of `ticket-management`, and the requests of each skill that should go on working.

## Advice so far, as first looks

- **`ticket-management`: change.** It is found well enough. The reason is what it says: it offers
  to make a ticket, and on the Engraph fork no ticket is made. After the change, its requests are
  run on the new text to see that nothing is lost.
- **`experiment`: leave.** Nothing was missed and nothing opened it wrongly.
- **`structured-inquiry`: leave, unless the runs that remain show a fault.** The overlap that its
  words suggest did not show in what was opened.
