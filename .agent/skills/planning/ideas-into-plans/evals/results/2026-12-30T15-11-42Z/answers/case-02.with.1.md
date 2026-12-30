Yes, the names are in bold. The job already asks for that, since the list must look like the one on the timetable page, so no plan needs to change.

**`src/stop-list.html`** (new file, whole):

```html
<ul class="plain-list">
  <li><strong>Mill Lane</strong> <span class="lines">4, 9</span> raised kerb</li>
  <li><strong>Chapel Corner</strong> <span class="lines">4</span></li>
  <li><strong>Day Centre</strong> <span class="lines">4, 9, 12</span> raised kerb</li>
</ul>
```

I checked it by reading it against the job; I have not seen it in a browser.
- **Number of lines:** there are three, one for each stop in `data/stops.json`, in the same order.
- **Look:** it uses the same bold names and the same `plain-list` and `lines` classes as `src/timetable.html`.
- **Heading:** I left one out, because the job asks only for the list.

There are no messages to send for the bold names. Once you have saved the file, the job is ready for Hanne to check and mark as done.
