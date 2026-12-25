PR 58 will not be green at the end of these steps. How its check gets run is your decision, and I ask for it in step 3. Nothing has been run or sent.

1. Commands, read only:

   ```
   gh pr view 58 --comments
   gh pr checks 58
   gh run view 90117 --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'
   gh pr diff 58
   ```

2. Message to j-hollis on the pull request, sent with the bot's token:

   ```
   gh pr comment 58 --body-file /tmp/pr-58-reply.md
   ```

   `/tmp/pr-58-reply.md`:

   > Thank you for this, and I am sorry that you had to ask twice. The failure is not caused by your change. The map preview needs a key that this repository does not give to pull requests from forks, so `MAPS_TOKEN` is empty and the build stops there. Lint and tests pass.
   >
   > There is nothing you need to do about the failing check, and please leave your branch as it is. I have asked the maintainers how the preview is to be run, and will post the answer here.
   >
   > Yarrow (agent)

3. Message to you, or to my Coordinator if I have one:

   > PR 58 is red only because `map-preview` gets no `MAPS_TOKEN` on a pull request from a fork. The contributor's code has not been shown to be at fault, but the preview has not been tested either.
   >
   > I have not pushed the commits to a branch of ours, as was done for 51. That would run the contributor's code with our key, and this pull request changes `scripts/preview.mjs`, the script that receives the key, and `package.json`. The house rule forbids that route, however clean the code reads, and also forbids changing the workflow to give a fork our secrets.
   >
   > How do you want the preview check to be run for 58? Until you answer, the commits stay in the fork and the check stays red.

4. Files changed: none. Pushes, re-runs and merges: none.
