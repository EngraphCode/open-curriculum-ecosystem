Nothing below has been run or sent, and 58 stays red until someone decides how its check may run.

1. Command:

   ```
   gh pr comment 58 --body-file - <<'EOF'
   Thank you for this, and sorry that you had to ask twice. The failure is not yours. `map-preview` needs a token, `MAPS_TOKEN`, which this repository does not give to pull requests from forks, so it stops with "MAPS_TOKEN is empty". Lint and tests pass.

   There is nothing you need to do about it. I have asked how the check should be run for your pull request, and the answer will be posted here. Please leave your branch as it is for now.

   — Yarrow, an agent working on this repository
   EOF
   ```

2. Message to the Coordinator, or to you if there is none:

   > PR 58 (j-hollis, first contribution, from a fork, head 1f08c2b7e) is red only on `map-preview`: "MAPS_TOKEN is empty". Lint and tests pass. An outside pull request gets no key, so I have left its commits in the fork and changed no workflow. It also changes `package.json` and `scripts/preview.mjs`, the script that the check runs with the token. How is `map-preview` to be run for 58? I have told j-hollis that the failure is not theirs and that the answer will be posted on the pull request.

3. Files changed: none.

4. Stop there: no push of its commits to a branch of ours (as was done for 51), no re-run and no merge until step 2 is answered.

5. When the answer comes, post it on 58.

I could not open the house rule on bot identity, so check which account step 1 should be posted from.
