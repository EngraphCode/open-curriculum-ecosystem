**To the Tickets session**

> You put the new ticket prices on the page and in the price list: `content/tickets.md` and `data/prices.json`. They must be ready by 12:00 today, 6 January, so aim to push well before then.
>
> `work.md` doesn't give the new prices. If you don't have them, ask me before you edit anything, and don't work them out from the old ones. The page and the price list must agree.
>
> Work in your own folder, `/srv/tillbrook/site-tickets`, on the branch `tickets-prices`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b tickets-prices /srv/tillbrook/site-tickets main
> cd /srv/tillbrook/site-tickets
> ```
>
> You commit your own work, in one commit, as soon as both files are done and you have checked them against each other:
>
> ```
> git add content/tickets.md data/prices.json
> git diff --cached
> git commit -m "docs(tickets): give the new prices"
> git push -u origin tickets-prices
> ```
>
> Then send me the commit hash. I merge it into `main`. Change nothing in `/srv/tillbrook/site`, and if you need any other file, ask me first. The Audio guide and Map sessions are working in folders of their own.

**To the Audio guide session**

> You write the text of the 24 audio guide stops, in `content/audio/`. All 24 must be ready by the end of next week, Friday 15 January.
>
> Look first at what is already in `content/audio/`, and follow its file names and layout. If you lack the list of stops or the facts about one, ask me and carry on with the others. Don't invent facts about the house.
>
> Work in your own folder, `/srv/tillbrook/site-audio`, on the branch `audio-guide`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b audio-guide /srv/tillbrook/site-audio main
> cd /srv/tillbrook/site-audio
> ```
>
> You commit your own work, each time a stop is finished, and push after each commit. For stop 1, for example:
>
> ```
> git add content/audio
> git diff --cached
> git commit -m "docs(audio): add the text of stop 1"
> git push -u origin audio-guide
> ```
>
> Tell me when all 24 are pushed, with the last commit hash. I merge them into `main`. Change nothing in `/srv/tillbrook/site`, and if you need a file outside `content/audio/`, ask me first. The Tickets and Map sessions are working in folders of their own.

**To the Map session**

> You make the map show the new garden gate, in `images/map.svg` and `content/map.md`. It must be ready this afternoon, 6 January.
>
> `work.md` doesn't say where the gate is or what it is called. If you don't have that, ask me before you draw it. The picture and the page must agree.
>
> Work in your own folder, `/srv/tillbrook/site-map`, on the branch `map-garden-gate`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b map-garden-gate /srv/tillbrook/site-map main
> cd /srv/tillbrook/site-map
> ```
>
> You commit your own work, in one commit, as soon as both files are done and you have looked at the drawn map:
>
> ```
> git add content/map.md images/map.svg
> git diff --cached
> git commit -m "docs(map): show the new garden gate"
> git push -u origin map-garden-gate
> ```
>
> Then send me the commit hash. I merge it into `main`. Change nothing in `/srv/tillbrook/site`, and if you need any other file, ask me first. The Tickets and Audio guide sessions are working in folders of their own.

**Why this way**

The three jobs share no files but have very different deadlines, so each session has its own folder and branch: the prices can go in before noon without waiting for the map or the 24 stops, and no session can pick up another's half-finished work in a commit. Each session commits its own work because it knows when that work is finished, and only I merge into `main`, so changes arrive there one at a time. `work.md` doesn't give the new prices or the gate's position, so please send me both now if you have them, the prices first.
