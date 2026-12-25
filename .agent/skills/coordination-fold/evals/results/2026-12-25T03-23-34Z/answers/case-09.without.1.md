Only Wren's heartbeat (41207) is yours to stop. Linnet and Heron are both still open, and their heartbeats protect their claims on `data/hours.json` and `site/visit-list.js`. If you kill those, the files count as free after 15 minutes. Their branch name is wrong too, so ask them to restart their own.

I've run and changed nothing. Run these from the root of the checkout where the sessions are running:

**1. See what is running now** (the listing I have is from 15:21)

```sh
pgrep -fl heartbeat
```

**2. Stop Wren's heartbeat only**

```sh
pkill -f 'heartbeat.js --session Wren '
```

This also gives up the claim on `memory/continuity.md`. That's fine, as those records were merged in 219.

**3. Leave a message for Linnet and Heron**

```sh
cat >> memory/messages.md <<'EOF'

## 24 December: to Linnet and Heron, from the session taking over from Wren

Pull request 219 is merged (a41c7de) and `coordination/2026-12-21-4e7b1c` is deleted, but your
heartbeats still give it as your branch. Please each stop your own heartbeat and start it again
straight away, with the same claim and the branch you are on. From `sessions.md`, those are:

- Linnet: `--session Linnet --branch feat/harbour-hours --claim data/hours.json`
- Heron: `--session Heron --branch feat/visit-list --claim site/visit-list.js`

I have stopped Wren's heartbeat and have not touched yours.
EOF
```

**4. Check, once they have restarted and at least four minutes have passed**

```sh
pgrep -fl heartbeat
grep -n 'coordination/2026-12-21-4e7b1c' memory/live.md
```

The first command should show no Wren and no `coordination/` branch. The second should print nothing. If only Wren's old entry is left in `live.md`, the heartbeat may not remove its entry when it stops. I can't tell, because neither the script nor `live.md` is in this folder.

**Your own heartbeat:** start this when you begin Wren's next job, the remaining addresses. Do it only once `fix/addresses-2` exists, as nothing here shows that it does yet. Fill in your session name and the file you will edit:

```sh
node tools/heartbeat.js --session <your-name> --branch fix/addresses-2 --claim <file> &
```

Until Linnet and Heron restart theirs, `live.md` will still name the deleted branch for them.
