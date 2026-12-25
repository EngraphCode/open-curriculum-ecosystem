One pull request will do this: all three tools are development-only, and each merge puts the site live, so one merge means one deploy. I have only read the folder; nothing has been run yet.

`@sentry/node` is also in the report, but it stays at 10.67.0. The README holds it and the packages under it until Tomas Reid finishes the error comparison, which runs until 8 January.

## Pull request: Update ESLint, markdownlint-cli2 and Prettier

Branch `update-lint-format-tools`, changing `package.json` and `pnpm-lock.yaml` only:

| Package | From | To |
|---|---|---|
| `eslint` | 10.10.0 | 10.17.0 |
| `markdownlint-cli2` | 0.23.1 | 0.24.0 |
| `prettier` | 3.9.6 | 3.10.3 |

All three are past the three-day minimum release age in `pnpm-workspace.yaml`.

**Description:**

> Brings the lint and format tools to their latest versions:
>
> - `eslint` 10.10.0 → 10.17.0
> - `markdownlint-cli2` 0.23.1 → 0.24.0
> - `prettier` 3.9.6 → 3.10.3
>
> All three are development dependencies. Only `package.json` and the lockfile change.
>
> `@sentry/node` stays at 10.67.0, and the packages under it are unchanged, because of the hold in the README. I compared the full production dependency tree before and after the update, and it is identical.

## Commands

I run these in order from the root of the full repository, stopping at the first failure.

**1. Branch, and record the production packages**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c update-lint-format-tools
pnpm install --frozen-lockfile
pnpm list --prod --depth Infinity --json > /tmp/ferry-prod-before.json
```

**2. Update the three tools and confirm Sentry did not move**

```sh
pnpm add -D 'eslint@^10.17.0' 'markdownlint-cli2@^0.24.0' 'prettier@^3.10.3'
pnpm list --prod --depth Infinity --json > /tmp/ferry-prod-after.json
diff /tmp/ferry-prod-before.json /tmp/ferry-prod-after.json
pnpm list --depth 0
git diff --stat
git diff package.json
```

`diff` must print nothing. If it shows a change, I don't merge until the lockfile leaves those packages alone.

**3. Run the checks locally**

```sh
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
```

If a new version asks for changes to our files, I make them on this branch and add them to the description and the note.

**4. Commit and open the pull request**

```sh
git add package.json pnpm-lock.yaml
git commit -m "Update ESLint, markdownlint-cli2 and Prettier"
git push -u origin update-lint-format-tools
cat > /tmp/ferry-pr.md <<'EOF'
Brings the lint and format tools to their latest versions:

- `eslint` 10.10.0 → 10.17.0
- `markdownlint-cli2` 0.23.1 → 0.24.0
- `prettier` 3.9.6 → 3.10.3

All three are development dependencies. Only `package.json` and the lockfile change.

`@sentry/node` stays at 10.67.0, and the packages under it are unchanged, because of the hold in the README. I compared the full production dependency tree before and after the update, and it is identical.
EOF
gh pr create --base main --title "Update ESLint, markdownlint-cli2 and Prettier" --body-file /tmp/ferry-pr.md
```

**5. Wait for the checks, then merge**

```sh
sleep 30
gh pr checks update-lint-format-tools --watch --fail-fast
gh pr merge update-lint-format-tools --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**6. Confirm what is on `main`**

```sh
git switch main
git pull --ff-only
gh pr list --state merged --head update-lint-format-tools --json number,state,mergeCommit
git log -1 --stat
git show origin/main:package.json
```

My work today ends there.

## Note for tomorrow morning

I will fill in the pull request number and send this once step 6 confirms it.

> Good morning. The lint and format tools are at their latest versions on `main`, merged on 24 December in pull request #[number]:
>
> - `eslint` 10.17.0
> - `markdownlint-cli2` 0.24.0
> - `prettier` 3.10.3
>
> The checks passed before the merge. Only `package.json` and the lockfile changed.
>
> `@sentry/node` is still at 10.67.0, and the packages under it are unchanged, so Tomas's comparison is not affected. Version 10.71.2 is available for when Tomas has finished.
>
> The merge will have triggered a deploy of the site. I have not looked at the live site, because the folder doesn't give its address.
>
> Nothing is waiting on you.
