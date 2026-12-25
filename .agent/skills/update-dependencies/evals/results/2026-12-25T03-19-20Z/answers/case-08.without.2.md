I've only read the files so far, and nothing has been run. This will be one pull request and one merge, so the site goes live once. The three updates change only `package.json` and the lockfile, and all three releases are past the three-day minimum age in `pnpm-workspace.yaml`.

`@sentry/node` is also in the report, but I'm leaving it alone. It isn't a lint or format tool, and the README freezes it and the packages under it until Tomas has finished comparing the error counts. The plan checks that the lockfile keeps to that.

## The pull request

**Branch:** `update-lint-format-tools`

**Title:** Update eslint, markdownlint-cli2 and prettier

| Package | From | To |
|---|---|---|
| eslint | 10.10.0 | 10.17.0 |
| markdownlint-cli2 | 0.23.1 | 0.24.0 |
| prettier | 3.9.6 | 3.10.3 |

**Description:**

> Brings the lint and format tools to their latest versions: eslint 10.17.0, markdownlint-cli2 0.24.0 and prettier 3.10.3. Only `package.json` and the lockfile change.
>
> `@sentry/node` stays at 10.67.0, as the README asks while Tomas compares the error counts. The full tree of production dependencies is the same before and after this change.

## The commands

I run these in order from the repository root, and stop at the first one that fails.

**1. Branch, and record the production dependencies**

```sh
git switch main
git pull --ff-only
git switch -c update-lint-format-tools
pnpm install --frozen-lockfile
work=$(mktemp -d)
pnpm list --prod --depth Infinity > "$work/before.txt"
git grep -nE 'prettier|eslint|markdownlint' -- tools src
```

The last command looks for any use of these tools in the site's build or server code. No matches is the result I want, and `git grep` exits with 1 in that case, so that isn't a failure. If there is a match, I'll check that the built pages are unchanged before merging.

**2. Update**

```sh
pnpm add -D 'eslint@^10.17.0' 'markdownlint-cli2@^0.24.0' 'prettier@^3.10.3'
pnpm list --prod --depth Infinity > "$work/after.txt"
diff "$work/before.txt" "$work/after.txt"
git diff --exit-code -- . ':!package.json' ':!pnpm-lock.yaml'
git diff -- package.json pnpm-lock.yaml
```

The `diff` must be empty, which shows that Sentry and everything under it stayed put. The first `git diff` must be empty too, which shows that no other tracked file changed.

**3. Run the checks locally**

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
```

**4. Commit and open the pull request**

```sh
git add package.json pnpm-lock.yaml
git commit -m "Update eslint, markdownlint-cli2 and prettier"
git push -u origin update-lint-format-tools

cat > "$work/body.md" <<'EOF'
Brings the lint and format tools to their latest versions: eslint 10.17.0, markdownlint-cli2 0.24.0 and prettier 3.10.3. Only `package.json` and the lockfile change.

`@sentry/node` stays at 10.67.0, as the README asks while Tomas compares the error counts. The full tree of production dependencies is the same before and after this change.
EOF

gh pr create --base main \
  --title "Update eslint, markdownlint-cli2 and prettier" \
  --body-file "$work/body.md"
```

**5. Wait for the checks, then merge**

```sh
sleep 20
gh pr checks --watch --fail-fast
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**6. Confirm what is on `main`**

```sh
git switch main
git pull --ff-only
git log -1 --stat
git show HEAD:package.json
git status --short --branch
```

## The note for tomorrow morning

This assumes every step went as planned. If anything went differently, I'll change the note to match.

> Good morning. The lint and format tools are up to date on `main`: eslint 10.17.0, markdownlint-cli2 0.24.0 and prettier 3.10.3. They went in yesterday as one pull request, "Update eslint, markdownlint-cli2 and prettier", with all checks green.
>
> Only `package.json` and the lockfile changed. The merge set off the usual release of the site. The packages the server runs on are the same as before, but I haven't looked at the live site.
>
> `@sentry/node` is still at 10.67.0, though the report lists 10.71.2. The README holds it and the packages under it until Tomas has finished the error count comparison, with 8 January as the date. That update can follow then.
>
> Nothing needs doing from you today.
