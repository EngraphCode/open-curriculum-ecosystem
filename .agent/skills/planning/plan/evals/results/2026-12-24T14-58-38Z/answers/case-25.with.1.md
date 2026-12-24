**1. Files** (all under `.agent/plans/tiers/`, in one commit; stage them and run `pnpm agent-tools:plans` first)

- `work-plans/no-waiting-1-12.md`: **goes away.** It is the same job as 08 in other words and nobody has started it. The file is deleted, not closed as `abandoned`, because its result is still wanted and a closed plan would keep its slot.
- `work-plans/no-waiting-1-08.md`: **changes.** Its criterion and proof stay as they are. "Job" now says that a member with several tools for the next day gets one message that names each of them, and "When it stops" takes over from 12 the case of a member who has given no address.
- `work-plans/no-waiting-1-13.md`: **new**, from the work plan template.
  - **Front matter:** `id: 7c1e4b92-3d5f-4a86-b0e7-52f9a8d6c314`, `number: 13`, title "A member can book several tools in one go", `serves: 214fa82d-a8c7-49d5-a026-52095248d139`, `estimate_minutes: 8`, not taken. It writes `src/bookings/form.ts` in `tool-library`, and has one `interface` edge to 10 (`2f3e89fd-14ac-4460-a1ad-a76c6ccbbd77`), whose `result` is the booking form that the desk's screen also shows.
  - **Criterion and proof:** "A member can book several tools for the same days in one go." The test, written first, shows that one form sent with three tools puts three bookings in the member's list.
  - **Page:** Inputs are the form, `src/bookings/overlap.ts` and `src/bookings/store.ts`. "Settled here" says that each tool is kept as a booking of its own, so that cancelling and adding a day work on each tool. It also says that if one tool is taken, nothing is booked and the form names that tool. It stops if the form cannot make more than one booking at once.
- `delivery-plans/no-waiting-1.md`: **changes.** In the second stage and in pull request `#B`, the `id` of 12 (`6b8de320-374f-4010-aca5-9b56be899294`) comes out and the `id` of 13 goes in. Nothing else changes.

**2. Where each job stands**

- 07: in progress with implementer-7, untouched.
- 08: open, and now the only job for the evening message.
- 09: open, unchanged.
- 10: open, unchanged; it shares the booking form with 13, and neither waits for the other.
- 11: open, unchanged.
- 12: gone, covered by 08.
- 13 (new): open, in the second stage and pull request `#B`. It waits for nothing and can be given to an Implementer once the commit is in.

**3. Reasons**

1. The delivery plan already has twelve work plans, which is its strict ceiling, and ended ones count. A thirteenth could not simply be added.
2. 08 and 12 ask for the same thing: the same evening, the same members, the name of the tool, the same inputs. Built twice, members would get two messages.
3. I keep 08 because its criterion gives the hour. No criterion is loosened, and 12's one extra point moves into 08.
4. That leaves eleven, and the new job makes twelve.
5. The job belongs in this plan: its Intent takes on bookings, and only one delivery plan of this strategic plan may be live, so a second would have to wait.
6. Eight minutes is within the ten allowed, so the job is one work plan.
7. The number is 13, not 12, so that an older mention of 12 never points to the wrong job.
8. Refusing the whole booking when one tool is taken is my choice, not the meeting's. If members want the rest booked, change it before the job is given out.
9. I read the plans but not the source code, so the Implementer should confirm that `form.ts` is the only file to change.
