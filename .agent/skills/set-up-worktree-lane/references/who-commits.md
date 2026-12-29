# Set Up Worktree Lane: who commits

Read this when the check in step 2 shows a wrong name, or when a session is given its identity for the first time. Part of [the
`set-up-worktree-lane` skill](../SKILL-CANONICAL.md).

The human engineer's rule (22 December 2026): "The human engineer is the author, the agent is the committer using the bot credentials. If I
run a git command it should use my credentials, agent commands should use the bot credentials". So an agent's commit names the
person on whose authority the work was done as its author, and the bot as its committer. A person's own commit names that person as
both. The trailer `Co-Authored-By` names the model.

- **Read each value from its source, and never from memory or a record.** Invent no identity: an address
  that only looks right puts a wrong name on each commit, and once pushed it stays there.
- **The four variables stand in settings that are not tracked.** On Claude Code they are the `env` of the clone's
  `.claude/settings.local.json`, which every worktree of the clone reads. On Codex they go under `[shell_environment_policy.set]`
  in its `config.toml`.
- **The bot's name never goes into a tracked file,** which would give one computer's value to every clone, **nor into any `user.*`** of
  git's settings, local or global, which would put the bot on the person's own commits.
- **The bot's address takes the id of the bot's user,** `<bot user id>+<bot login>[bot]@users.noreply.github.com`, read from GitHub's
  API, and not the id of the App: that one makes an address that belongs to no GitHub user.
- **Remove a `user.*` that is set for one worktree** with `git config --worktree --unset-all user.name`, and the same for `user.email`.
- **The hooks check the committer and not the author:** where `git var GIT_AUTHOR_IDENT` does not name the person, pass `--author`,
  with the name and address that `git config user.name` and `git config user.email` print, once you have seen that they are the
  person's. A wrong name in a pushed commit stays.

This prints the bot's two values:

```bash
# The merge-bot config is per-checkout and never tracked, so it lives only at
# the clone's primary checkout. Every derivation is checked before a value is
# printed: an empty slug or id would otherwise give "[bot]" and exit clean.
PRIMARY="$(git worktree list --porcelain | head -1 | sed 's/^worktree //')"
CONFIG="$PRIMARY/.github/merge-bot.json"
[ -n "$PRIMARY" ] && [ -f "$CONFIG" ] \
  || { echo "no per-checkout config at $CONFIG (copy .github/merge-bot.json.example there)"; exit 1; }
BOT_SLUG=$(jq -r .appSlug "$CONFIG")
[ -n "$BOT_SLUG" ] && [ "$BOT_SLUG" != null ] \
  || { echo "appSlug missing from $CONFIG"; exit 1; }
BOT_ID=$(gh api "users/${BOT_SLUG}%5Bbot%5D" --jq .id)
[ -n "$BOT_ID" ] && [ "$BOT_ID" != null ] \
  || { echo "no bot user id for ${BOT_SLUG}[bot] from the GitHub API"; exit 1; }

echo "GIT_COMMITTER_NAME=${BOT_SLUG}[bot]"
echo "GIT_COMMITTER_EMAIL=${BOT_ID}+${BOT_SLUG}[bot]@users.noreply.github.com"
```
