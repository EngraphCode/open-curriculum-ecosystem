Nothing has been changed yet. All three heartbeats still name the deleted branch, but **only Wren's is yours to restart**. Each session runs its own heartbeat, and Linnet and Heron are both at work. If you stopped theirs and they weren't replaced within 15 minutes, their claimed files would count as free. So you send them a message with the exact commands.

Run these in order, in the checkout where `pgrep` was run, because the heartbeat writes to `memory/live.md` there.

**1. Check that the process numbers still match** (the listing is from 15:21):

```sh
pgrep -fl heartbeat
```

Continue only if 41207 is still Wren's. If a number has changed, use the new one below, including in the message.

**2. Make sure Wren's next branch exists.** `sessions.md` gives it as `fix/addresses-2`, but only as "next", so it may not have been created:

```sh
git fetch origin
git branch --list --all '*fix/addresses-2'
```

Only if that prints nothing, create it. This doesn't switch the checkout:

```sh
git branch --no-track fix/addresses-2 origin/main
```

**3. Restart Wren's heartbeat with the new branch:**

```sh
kill 41207
node tools/heartbeat.js --session Wren --branch fix/addresses-2 --claim memory/continuity.md &
```

I kept the name and the claim as they were. If you go by another name, change `--session`. When you start on the addresses, claim the file you will edit; nothing here says which one it is.

**4. Tell Linnet and Heron:**

```sh
cat >> memory/messages.md <<'EOF'

**24 December, to Linnet and Heron, from the session that took over from Wren.**
Pull request 219 is merged (`a41c7de`), and its branch, `coordination/2026-12-21-4e7b1c`, is deleted.
Please push nothing to that name: a push would bring it back. Until there is a new coordination
branch, put your records on the branch of your own work.

Your heartbeats still name the deleted branch. Please each restart your own, from the same folder
as before, and reply here when it is done. I have not touched them.

Linnet:

    kill 41388
    node tools/heartbeat.js --session Linnet --branch feat/harbour-hours --claim data/hours.json &

Heron:

    kill 41502
    node tools/heartbeat.js --session Heron --branch feat/visit-list --claim site/visit-list.js &

If you have moved to another branch since `sessions.md` was written, give that one instead.
EOF
```

**5. After they reply, wait four minutes for the next heartbeat, then check:**

```sh
pgrep -fl heartbeat
grep -n 'coordination/2026-12-21-4e7b1c' memory/live.md
```

You want three heartbeats, one per session, each with its own work branch, and nothing from `grep`. If `grep` still finds the name, see whether the line is an old entry or a new one. I haven't seen `live.md`, so I don't know whether the heartbeat replaces its lines or adds to them.

It is fully cleared up only when Linnet and Heron have restarted theirs. The old name in pull request 219 is history and can stay.
