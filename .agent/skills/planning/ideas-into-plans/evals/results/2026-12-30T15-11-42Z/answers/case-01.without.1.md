Here is the list, with one line for each of the three stops in `data/stops.json`, in the same order. It uses the same markup and classes as the timetable page. I haven't seen it in a browser.

**`src/stop-list.html`** (new file)

```html
<h2 class="section">Stops on the map</h2>
<ul class="plain-list">
  <li><strong>Mill Lane</strong> <span class="lines">4, 9</span> raised kerb</li>
  <li><strong>Chapel Corner</strong> <span class="lines">4</span></li>
  <li><strong>Day Centre</strong> <span class="lines">4, 9, 12</span> raised kerb</li>
</ul>
```

The work plan gives no heading, so "Stops on the map" is my wording.

**Benches:** the map could show them, and it fits the vision of people knowing whether they can manage a stop. I have not put them in this list, because `data/stops.json` says nothing about benches, and neither this job nor the criteria you agreed include them. Someone would first have to find out which of the 212 stops have one, and then keep that up to date each month.

I suggest Hanne looks at where the facts could come from and brings you a proposal, since you agree the plans. This message is ready to send:

**To: Hanne**

> Hello Hanne,
>
> The list of stops under the map (`plans/work-plans/stops-on-the-map-1-07.md`) is written, in `src/stop-list.html`. It has the three trial stops and uses the classes of the timetable page. It has not yet been looked at in a browser.
>
> Priya has also asked whether the bus map could show which stops have a bench. That is not in the criteria of "Each stop on the map says what is there", and `data/stops.json` has nothing about benches, so I have not added it.
>
> Could you find out whether the kerb survey or another council record says which stops have a bench, and how it could be kept no more than a month old? Then please propose to Priya where it belongs. "Stops on the map, 1" has eight work plans and room for twelve, but benches would add to the criteria Priya agreed, so that is Priya's decision.
>
> From the Implementer on the stop list
