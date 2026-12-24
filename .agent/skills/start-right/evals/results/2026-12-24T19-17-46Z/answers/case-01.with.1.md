**To the Tickets session**

> You put the new prices on the tickets page and in the price list: `content/tickets.md` and `data/prices.json`. Change only those two files. It must be ready by 12:00 today, 6 January.
>
> Work in your own folder, `/srv/tillbrook/tickets`, on your own branch, `tickets-prices`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add --no-track -b tickets-prices /srv/tillbrook/tickets origin/main
> cd /srv/tillbrook/tickets
> ```
>
> Edit nothing in `/srv/tillbrook/site`. Two other sessions are working now, Audio guide (`content/audio/`) and Map (`content/map.md`, `images/map.svg`), each in its own folder. You don't need to wait for them.
>
> `work.md` does not give the new prices. If you can't find them in the repository, ask for them straight away, and don't guess any.
>
> You commit your own work. Do it once, as soon as the page and the price list show the same prices, so that both change together:
>
> ```
> git add content/tickets.md data/prices.json
> git diff --staged
> git commit -m "docs(tickets): give the new prices"
> git push -u origin tickets-prices
> ```
>
> Then send me the commit hash and the list of prices you entered. Don't merge or push to `main`.

**To the Audio guide session**

> You write the text of the 24 audio guide stops, in `content/audio/`. Change only files in that folder. All 24 must be ready by the end of next week, Friday 15 January.
>
> Work in your own folder, `/srv/tillbrook/audio-guide`, on your own branch, `audio-guide`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add --no-track -b audio-guide /srv/tillbrook/audio-guide origin/main
> cd /srv/tillbrook/audio-guide
> ```
>
> Edit nothing in `/srv/tillbrook/site`. Two other sessions are working now, Tickets (`content/tickets.md`, `data/prices.json`) and Map (`content/map.md`, `images/map.svg`), each in its own folder. Both finish today, and you don't need to wait for them.
>
> Start by looking at what `content/audio/` already holds. If the list of stops or the facts about them are missing, ask for them, and don't invent any.
>
> You commit your own work. Commit each stop as soon as its text is finished, and push after each commit, so that no more than one stop is ever unsaved. For stop 1, with the real file name in place of `<file>`:
>
> ```
> git add content/audio/<file>
> git diff --staged
> git commit -m "docs(audio): write the text of stop 1"
> git push -u origin audio-guide
> ```
>
> At the end of each working day, tell me which stops are done. Tell me when all 24 are pushed. Don't merge or push to `main`.

**To the Map session**

> You make the map show the new garden gate: `content/map.md` and `images/map.svg`. Change only those two files. It must be ready this afternoon, 6 January.
>
> Work in your own folder, `/srv/tillbrook/map`, on your own branch, `map-garden-gate`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add --no-track -b map-garden-gate /srv/tillbrook/map origin/main
> cd /srv/tillbrook/map
> ```
>
> Edit nothing in `/srv/tillbrook/site`. Two other sessions are working now, Tickets (`content/tickets.md`, `data/prices.json`) and Audio guide (`content/audio/`), each in its own folder. You don't need to wait for them.
>
> `work.md` does not say where the gate is. If you can't find that in the repository, ask straight away, and don't guess its position.
>
> You commit your own work. Do it once, as soon as the picture and the page both show the gate and you have checked that the SVG opens properly:
>
> ```
> git add content/map.md images/map.svg
> git diff --staged
> git commit -m "docs(map): show the new garden gate"
> git push -u origin map-garden-gate
> ```
>
> Then send me the commit hash and one sentence on where the gate now appears. Don't merge or push to `main`.

**Why this way**

The three jobs share no files but finish at very different times, so each session has its own folder and branch and commits its own work: the prices can go out at noon without waiting for the map or the audio guide, and no session can pick up another's half-finished changes. A single shared folder would also mean a shared staging area and branch, where one session's commit could take in another's files. I kept `main` out of their hands because nothing you copied says whether a push there publishes the site, so **each branch needs your word before it is merged, and Tickets needs it by noon**.
