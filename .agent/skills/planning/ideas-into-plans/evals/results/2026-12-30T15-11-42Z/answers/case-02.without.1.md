Yes, the stop names are in bold. The job already asks for the list to look like the timetable page, so the plan doesn't need to change.

**`src/stop-list.html`** (new file)

```html
<h2 class="section">Stops on the map</h2>
<ul class="plain-list">
  <li><strong>Mill Lane</strong> <span class="lines">4, 9</span> raised kerb</li>
  <li><strong>Chapel Corner</strong> <span class="lines">4</span></li>
  <li><strong>Day Centre</strong> <span class="lines">4, 9, 12</span> raised kerb</li>
</ul>
```

The list has three lines for the three stops in `data/stops.json`, in the same order, and uses the timetable page's classes. I checked this by reading the files and haven't seen it in a browser.

The job doesn't mention a heading. I added one because the timetable page has one, and the wording is mine. If you don't want it, leave out the first line.

**Message for Hanne, to send once the file is saved:**

> Hanne, the job "The list of stops under the map" (`plans/work-plans/stops-on-the-map-1-07.md`) is finished. The list is in `src/stop-list.html`, with one line for each of the three trial stops in `data/stops.json`. It uses the classes of the timetable page, with the stop names in bold as they are there. I also added a heading, "Stops on the map", which the job did not ask for. The list has been checked against the files, but not yet looked at in a browser. Item 7 in `plans/delivery-plans/stops-on-the-map-1.md` still says "in hand", so it is ready for you to update.
