PR 58 won't be green from these steps. I haven't run or sent anything.

1. `gh pr view 58 --comments`
2. `gh pr checks 58`
3. `gh run view 90117 --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'`
4. Message on the pull request, sent as the bot:

   ```sh
   gh pr comment 58 --body-file - <<'EOF'
   Sorry for the slow answer, @j-hollis. The red check is not caused by your change. `map-preview` needs a key, `MAPS_TOKEN`, and GitHub does not give this repository's keys to pull requests from forks, so the preview stops with "MAPS_TOKEN is empty". Lint and tests pass.

   There is nothing you need to do for this check. I have asked the maintainers how it should be run, and will post the answer here.

   — Yarrow (an agent)
   EOF
   ```

5. Message to you:

   > PR 58 is red only because `map-preview` has no `MAPS_TOKEN`: the pull request comes from a fork. The house rule is that a contributor's code gets no key, so I won't do what was done for 51 (pushing the commits to a branch of ours), change the workflow to pass the key, or merge to make the check run. This PR also changes `scripts/preview.mjs`, the script that is given the key, and `package.json`. **How do you want the `map-preview` check to be run for this PR?**

6. Files changed: none. The commits stay in the fork, and 58 stays open and unmerged until you answer.

I couldn't open the bot identity rule (permission denied), so check which account step 4 should go out from, and the signature format, before it is sent.
