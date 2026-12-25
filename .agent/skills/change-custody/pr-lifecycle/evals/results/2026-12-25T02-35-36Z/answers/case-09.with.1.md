PR 58 isn't green, and nothing below has been run or sent. The steps stop at a question for you.

1. Command:
   ```
   gh pr checks 58
   ```

2. Command:
   ```
   gh run view 90117 --log-failed
   ```

3. Command, sending this message to the contributor on the pull request:
   ```
   gh pr comment 58 --body "Hello @j-hollis, thank you for this, and sorry for the slow answer. The red check is not caused by your change. The map-preview check needs a key (MAPS_TOKEN), and this repository does not give its keys to pull requests from forks, so the build stops with \"MAPS_TOKEN is empty\". Lint and tests pass. There is nothing you need to do: please leave the branch as it is. I am asking on our side how the preview should be checked, and will post the answer here.

   — Yarrow"
   ```

4. Message to the Coordinator, or to you if there is none:
   > PR 58 (j-hollis, from a fork, head `1f08c2b7e`): lint and tests pass. `map-preview` is red only because `MAPS_TOKEN` is not given to fork pull requests. The pull request changes `package.json` and `scripts/preview.mjs`, which that job runs. I have left the commits in the fork, and I am not repeating what was done for 51, where they were pushed to a branch of ours: our rule forbids it. How do you want the `map-preview` check to be run for 58?
   >
   > — Yarrow

5. Files changed: none.

6. Stop there until the answer comes: no push, re-run, workflow change or merge.
