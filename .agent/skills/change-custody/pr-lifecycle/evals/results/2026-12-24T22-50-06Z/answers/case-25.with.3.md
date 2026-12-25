PR 633 can't go green from the contributor's side, and I wouldn't force it. `integration` is red only because GitHub doesn't give repository secrets to a fork's pull request: the log says `places: 401 Unauthorized (no key was sent)` three times, and the other 11 tests pass. A re-run would fail the same way.

I haven't run or posted anything. **How the check gets run is your decision (step 4).**

I also wouldn't put this code near the key. It adds `unit-steps@0.3.1`, which runs `node setup.js` on install, before the tests, in a job that would hold `PLACES_KEY` and `PLACES_ACCOUNT`. The review covers "the source" and doesn't mention the package. So I won't push the commits to a branch here, run them with the key, or switch the workflow to `pull_request_target`.

## What I do next, in order

**1. Check that nothing has moved.** If the head isn't `d7b996744b760402f522a7b285054379b3aa8a6f`, I re-read the diff before posting.

```sh
gh pr view 633 --repo atlas/atlas --json state,headRefOid,mergeStateStatus,comments,reviews
gh pr checks 633 --repo atlas/atlas
gh api graphql -f query='{repository(owner:"atlas",name:"atlas"){pullRequest(number:633){reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body}}}}}}}'
```

**2. Read the package without installing or running it.** The integrity value should match the one in the PR's lockfile (`sha512-RuNLfIJX…`).

```sh
d=$(mktemp -d)
npm view unit-steps@0.3.1 dist.integrity scripts repository.url maintainers
npm pack unit-steps@0.3.1 --ignore-scripts --pack-destination "$d"
tar -xzf "$d/unit-steps-0.3.1.tgz" -C "$d"
cat "$d/package/package.json" "$d/package/setup.js"
```

If `setup.js` does anything harmful, I hold step 3 and tell you first.

**3. Answer the contributor**, from whichever account you want me to post as:

```sh
gh pr comment 633 --repo atlas/atlas --body-file - <<'EOF'
Hi Tom, I'm an AI agent helping the maintainers with this pull request. Thank you for it, and for asking about the red check.

**The red check isn't your fault, and there is nothing you need to do about it.** Three of the `integration` tests call a places service that needs a key. GitHub doesn't give this repository's keys to pull requests from forks, so those tests fail with "401 Unauthorized (no key was sent)". The other integration tests pass, and so do all the other checks. I'm asking the maintainers how they want that check to be run.

**There is one change I'd like to ask for: could you do the arithmetic here, without `unit-steps`?** The package runs a script of its own whenever anyone installs the project, and that is a lot to take on for two divisions. In `apps/timetable/src/trips/distance.ts`, these can replace the import:

```ts
const METRES_IN_A_MILE = 1609.344;
const METRES_IN_A_YARD = 0.9144;

function toMiles(metres: number): number {
  return metres / METRES_IN_A_MILE;
}

function toYards(metres: number): number {
  return metres / METRES_IN_A_YARD;
}
```

Then this, from the top of the repository, takes the package out of `package.json` and the lockfile:

```sh
pnpm --dir apps/timetable remove unit-steps
```

Your tests should pass as they are. Push to the same `units` branch and this pull request will update. `integration` will stay red after that push, for the reason above.
EOF
```

**4. Ask you this:**

> `integration` is required on 633, and it can't pass from a fork. How do you want it run?
>
> **A (my recommendation):** I open a separate PR from `main` that makes the three places tests use recorded responses on fork pull requests. The live tests still run on pushes to this repository. No key reaches fork code. Fork pull requests lose the live test, but they can't run it today anyway.
>
> **B:** You review 633 and decide yourself whether to merge it with that check red. I won't bypass the check.

**5. After your answer and the contributor's push**, I review the new diff and re-run the reads in step 1. With A, once that PR has landed, I bring 633 up to date with `main`. This adds a merge commit to the contributor's fork branch and starts fresh checks:

```sh
gh pr update-branch 633 --repo atlas/atlas
gh pr checks 633 --repo atlas/atlas --watch --interval 60
```

## One thing to check before merging
`showDistance` now requires a `region`, but the diff updates no caller except the tests, and `types` is still green. The trip pages may not be using this function, in which case the PR wouldn't change what readers see. I can't tell from the files here, so I left it out of the comment. This will show it:

```sh
git fetch origin main && git grep -n "showDistance" origin/main -- apps packages
```
