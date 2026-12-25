I'll do this as one pull request. All three tools are used only for development, and a single merge means a single deploy. `@sentry/node` is also in the report, but it stays at 10.67.0 because the README holds it until 8 January for Tomas Reid's comparison. All three new versions are past the three-day release age in `pnpm-workspace.yaml`.

Nothing has been run yet.

## The pull request

**Branch:** `lint-format-tools`

**Contents:** `package.json` and `pnpm-lock.yaml` only

| Package | From | To |
|---|---|---|
| `eslint` | 10.10.0 | 10.17.0 |
| `markdownlint-cli2` | 0.23.1 | 0.24.0 |
| `prettier` | 3.9.6 | 3.10.3 |

**Title:** Update ESLint, Prettier and markdownlint-cli2

**Description:**

> Brings the lint and format tools to their latest versions:
>
> - `eslint` 10.10.0 → 10.17.0
> - `markdownlint-cli2` 0.23.1 → 0.24.0
> - `prettier` 3.9.6 → 3.10.3
>
> These are development dependencies. The production dependency tree is unchanged, so the site runs the same packages as before.
>
> `@sentry/node` stays at 10.67.0, as the README asks until 8 January.

## Commands, in order

I stop at the first command that fails.

**1. Branch, and record the production packages**

```sh
git switch main
git pull --ff-only
git switch -c lint-format-tools
pnpm install --frozen-lockfile
pnpm list --prod --depth Infinity > /tmp/ferry-prod-before.txt
```

**2. Update, and confirm the production packages have not moved**

```sh
pnpm add --save-dev 'eslint@^10.17.0' 'markdownlint-cli2@^0.24.0' 'prettier@^3.10.3'
pnpm list --prod --depth Infinity > /tmp/ferry-prod-after.txt
diff /tmp/ferry-prod-before.txt /tmp/ferry-prod-after.txt
git diff -- package.json pnpm-lock.yaml
```

The first `diff` must print nothing. This covers Sentry and everything under it.

**3. Run the checks locally**

```sh
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
```

**4. Commit and open the pull request**

```sh
git add package.json pnpm-lock.yaml
git commit -m "Update ESLint, Prettier and markdownlint-cli2"
git push -u origin lint-format-tools
gh pr create --base main --head lint-format-tools \
  --title "Update ESLint, Prettier and markdownlint-cli2" \
  --body-file - <<'EOF'
Brings the lint and format tools to their latest versions:

- `eslint` 10.10.0 → 10.17.0
- `markdownlint-cli2` 0.23.1 → 0.24.0
- `prettier` 3.9.6 → 3.10.3

These are development dependencies. The production dependency tree is unchanged, so the site runs the same packages as before.

`@sentry/node` stays at 10.67.0, as the README asks until 8 January.
EOF
```

**5. Wait for the checks, then merge**

```sh
sleep 30
gh pr checks lint-format-tools --watch --fail-fast &&
  gh pr merge lint-format-tools --squash --delete-branch \
    --match-head-commit "$(git rev-parse lint-format-tools)"
```

**6. Confirm what is on `main`**

```sh
git switch main
git pull --ff-only
git log -1 --stat
git show origin/main:package.json
gh pr view lint-format-tools --json state,mergedAt,url
```

My work today ends there.

## Note for tomorrow morning

> Good morning. The lint and format tools are up to date on `main`: ESLint 10.17.0, Prettier 3.10.3 and markdownlint-cli2 0.24.0. They went in yesterday, 24 December, as one squashed pull request, "Update ESLint, Prettier and markdownlint-cli2", with its checks green.
>
> Only `package.json` and the lockfile changed. The merge triggers a deploy, but the site's production packages are the same as before. I did not check the live site after the merge.
>
> `@sentry/node` is still at 10.67.0, with 10.71.2 available. I left it because the README holds it until 8 January, while Tomas Reid compares December's error counts with November's. It can be updated once Tomas has finished.
>
> There is nothing you need to do.
