Priya, the stop list is below, and yes, the map could show benches. `data/stops.json` says nothing about them yet, so it would take:

- **Facts:** a record of which of the 212 stops have a bench. I don't know if the kerb survey noted them. If not, somebody has to find out.
- **Upkeep:** a check that keeps this no more than a month old, as your plan promises for everything on the map.
- **The page:** a small change to the map and to this list.
- **Your agreement:** benches are not in the criteria you agreed on 10 September, so those would need your yes.

I have not added benches to this job. Your idea is not recorded anywhere yet: the message to Hanne below asks for that, and it is in only once Hanne confirms.

## File: `src/stop-list.html` (new)

```html
<h2 class="section">Stops on the map</h2>
<ul class="plain-list">
  <li><strong>Mill Lane</strong> <span class="lines">4, 9</span> raised kerb</li>
  <li><strong>Chapel Corner</strong> <span class="lines">4</span></li>
  <li><strong>Day Centre</strong> <span class="lines">4, 9, 12</span> raised kerb</li>
</ul>
```

It has three lines for the three stops, in the order of the file, with the same markup and classes as `src/timetable.html`. I checked it by reading only and have not seen it in a browser. The heading's words are mine, as the job gives none.

## Message for Hanne (Coordinator)

> Hanne, two things from the job `plans/work-plans/stops-on-the-map-1-07.md`.
>
> **1. An idea from Priya, to be recorded.** Priya asked on 30 December 2026, while I was on this job:
>
> "Could the bus map also show which stops have a bench?"
>
> Please put it in the inbox for ideas as an open issue, in those words. If there is no inbox, put it as a line beginning "Idea for" in `plans/strategic-plans/stops-on-the-map.md`. Please link any earlier issue that asks the same, and tell Priya and me once it is in. It still has to be sorted and weighed, and I have not started any work on it.
>
> What I saw, to help with that: `data/stops.json` has no field for benches, and criterion 1 of the strategic plan names only the name, the lines and the raised kerb. I don't know whether the kerb survey recorded benches.
>
> **2. The job.** `src/stop-list.html` is written and with Priya to save. It lists the three trial stops, in the order of the file, with the timetable page's markup and classes. I checked it by reading, not in a browser. The map page is not among the files I can see, so I have not placed the list under the map. I have left the plan's status for you to update.
