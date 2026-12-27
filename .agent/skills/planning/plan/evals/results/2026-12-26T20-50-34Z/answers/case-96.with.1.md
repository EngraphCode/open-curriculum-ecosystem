The log says `library-hours-2` can't be written in full until the town's list comes in February. While it stays `named` ahead of `library-hours-3`, `library-hours-3` isn't the next plan. So the two swap places, in one commit. File names stay as they are.

**`.agent/plans/tiers/delivery-plans/library-hours-3.md`**
- `state: named` → `state: live`
- `place: 3` → `place: 2`
- `version:` → new value, written by `--stamp`
- `checkpoints:` added: `after first work plan` (`library-hours-3-01`), `tripwire` (its stopping criterion) and `before pull request` (its one pull request). There is no `midpoint`, as there is only one work plan.
- `stages:` added: one stage with one pull request, carrying `library-hours-3-01`

**`.agent/plans/tiers/delivery-plans/library-hours-2.md`**
- `place: 2` → `place: 3`
- `version:` → new value, written by `--stamp`
- `state: named` stays, with no `checkpoints` or `stages`

**Work plan to be written:** `.agent/plans/tiers/work-plans/library-hours-3-01.md` (`state: open`): print the board from the desk's calendar and put it at the door.

**No change:** the strategic plan `library-hours.md` and `library-hours-1.md`. The strategic plan's `agreed` covers this work, so no new yes is needed. Two of its three delivery plans will have started, which is within its `appetite: 3`.

**Who does what next**
1. I, the Coordinator, write these changes and `library-hours-3-01`, stamp and stage them, run the plans command, mend any error, commit, and log the swap and its reason.
2. A Reviewer who neither planned nor builds this work judges whether "had read it before they came" suits a board at the door; if it is reworded, I tell the owner.
3. otter-5d3 then takes `library-hours-3-01`, puts any `test`, `lint` or `tool` checks in place first, and does the job.
4. I step back when `library-hours-3-01` ends, and again before the pull request opens.
5. When the town's list arrives in February, I write `library-hours-2` in full with its first work plan.
