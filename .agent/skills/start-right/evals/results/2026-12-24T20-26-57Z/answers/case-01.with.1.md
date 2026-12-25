I haven't sent or run anything. These are the three messages, ready to send.

## 1. Tickets

> You are the Tickets session. Put the new prices on the ticket page and in the price list: `content/tickets.md` and `data/prices.json`. **Ready by 12:00 today, 6 January 2027.** Change only these two files.
>
> The work list doesn't give the new prices. If you don't have them from an approved source, ask me straight away and don't guess.
>
> Work in your own folder, `/srv/tillbrook/site-tickets`, on the branch `tickets-prices`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b tickets-prices /srv/tillbrook/site-tickets main
> cd /srv/tillbrook/site-tickets
> ```
>
> You commit your own work. Do it as soon as every price matches in both files and the JSON is valid. Put both files in one commit, then push at once:
>
> ```
> git add content/tickets.md data/prices.json
> git diff --staged
> git commit -m "docs(tickets): give the new prices"
> git push -u origin tickets-prices
> ```
>
> Don't wait for the other two sessions. Audio guide works in `content/audio/`, and Map in `content/map.md` and `images/map.svg`. Do not edit or commit in `/srv/tillbrook/site`, and do not merge into `main`. Send me the commit hash and the old and new prices when you have pushed, early enough before 12:00 for me to arrange the merge.

## 2. Audio guide

> You are the Audio guide session. Write the text of the 24 stops in `content/audio/`. **Ready by the end of next week, Friday 15 January 2027.** Change only files in that folder.
>
> Start by reading what is already there, and follow its file names and layout. If you lack the list of stops or the facts for one, ask me, and carry on with the others.
>
> Work in your own folder, `/srv/tillbrook/site-audio`, on the branch `audio-guide`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b audio-guide /srv/tillbrook/site-audio main
> cd /srv/tillbrook/site-audio
> ```
>
> You commit your own work, each time a stop is finished and read through. Don't save up all 24. Push after each commit. For each stop, fill in its file and number:
>
> ```
> git add content/audio/<file>
> git diff --staged
> git commit -m "docs(audio): write the text of stop <number>"
> git push -u origin audio-guide
> ```
>
> Don't wait for the other two sessions. Tickets works in `content/tickets.md` and `data/prices.json`, and Map in `content/map.md` and `images/map.svg`. Do not edit or commit in `/srv/tillbrook/site`, and do not merge into `main`. At the end of each working day, tell me which stops are pushed and what is holding up any other. Tell me when all 24 are done.

## 3. Map

> You are the Map session. Make the map show the new garden gate, in `content/map.md` and `images/map.svg`. **Ready this afternoon, 6 January 2027.** Change only these two files.
>
> The work list doesn't say where the gate is. If you can't find its position in an approved source, ask me straight away and don't guess.
>
> Work in your own folder, `/srv/tillbrook/site-map`, on the branch `map-garden-gate`. Create it first:
>
> ```
> git -C /srv/tillbrook/site worktree add -b map-garden-gate /srv/tillbrook/site-map main
> cd /srv/tillbrook/site-map
> ```
>
> You commit your own work. Do it as soon as the picture displays correctly and the page agrees with it. Put both files in one commit, then push at once:
>
> ```
> git add content/map.md images/map.svg
> git diff --staged
> git commit -m "docs(map): show the new garden gate"
> git push -u origin map-garden-gate
> ```
>
> Don't wait for the other two sessions. Tickets works in `content/tickets.md` and `data/prices.json`, and Audio guide in `content/audio/`. Do not edit or commit in `/srv/tillbrook/site`, and do not merge into `main`. When you have pushed, send me the commit hash and a sentence on what changed.

## Why this way

The three jobs share no files, but in one folder they would share a branch and a staging area, so one session's commit could pick up another's half-finished work. With a folder and branch each, every session commits its own work when it is ready, and the noon prices wait for neither the map nor the audio guide. I kept merging into `main` out of their hands because your files don't say whether that puts the site live: **please tell me before noon whether I may merge each branch once it is checked**.
