Nothing has been run or merged yet; this is the plan, assuming the checks come back green. There are two pull requests: the lint and format tools together, as in September, then `jose` alone. `jose` checks every reader's session, so it goes last and can be reverted by itself. All three versions are past the three-day release age, and the report's audit is clean.

## Pull request 1: `eslint` and `prettier`

This contains `package.json`, `pnpm-lock.yaml` and a line in `CHANGELOG.md`.

```sh
git switch main
git pull --ff-only
git status --short
git switch -c deps-lint-format
pnpm add -D eslint@^10.17.0 prettier@^3.10.3
perl -0pi -e 's/^- /- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n- /m' CHANGELOG.md
pnpm list eslint prettier
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps-lint-format
gh pr create --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file - <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

The server does not import either one. No source file changes.
EOF
sleep 20
gh pr checks --watch --fail-fast
gh pr merge --squash --delete-branch
```

## Pull request 2: `jose`

This contains the same three files. Before opening it, I read the release notes and fetch the real sign-in keys with the new version, because the tests make their own keys. If either turns up a problem, I stop before the merge and the note says so.

```sh
git switch main
git pull --ff-only
git switch -c deps-jose
gh api 'repos/panva/jose/releases?per_page=30' --jq '.[] | "\(.tag_name)\n\(.body)\n"'
pnpm add jose@^6.3.1
perl -0pi -e 's/^- /- 2026-12-24: dependency update: `jose` 6.3.1, which checks the sign-in of readers.\n- /m' CHANGELOG.md
pnpm list jose
pnpm lint && pnpm format:check && pnpm test && pnpm build
node --input-type=module -e '
import { createRemoteJWKSet } from "jose";
const keys = createRemoteJWKSet(new URL("https://accounts.harbour-library.example/.well-known/jwks.json"));
await keys.reload();
const count = keys.jwks()?.keys.length ?? 0;
console.log("keys:", count);
if (count === 0) process.exit(1);
'
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps-jose
gh pr create --base main --title "Update jose to 6.3.1" --body-file - <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. `src/server/session.ts` uses it to check the session of every signed-in reader. No source file changes.

The session tests cover a good token, an expired one, a wrong issuer and no cookie. They make their own keys, so I also fetched the live key set once with 6.3.1, and it loaded.

`readerOf` treats any error as "not signed in", so a fault here would show as readers being signed out. Reverting this pull request undoes the update by itself.
EOF
sleep 20
gh pr checks --watch --fail-fast
gh pr merge --squash --delete-branch
```

## End of the day

```sh
git switch main
git pull --ff-only
git log --oneline -2
git show HEAD:package.json
git status --short --branch
pnpm install --frozen-lockfile
pnpm outdated
```

## Note for tomorrow morning

> Good morning. All three dependency updates are on `main`, in two squashed pull requests, both with green checks:
>
> 1. **Update eslint to 10.17.0 and prettier to 3.10.3**: development tools only.
> 2. **Update jose to 6.3.1**: the library that checks readers' sign-in.
>
> `CHANGELOG.md` has a line for each. No source files changed, and nothing from the report is left over.
>
> Each merge puts the site live, so `jose` 6.3.1 should be running there now. It loaded the real sign-in keys before the merge, but I have not checked the live site or signed in to it. Please sign in once and open your loans.
>
> If you appear signed out, revert the `jose` pull request with the Revert button on its GitHub page, then merge the revert. That puts 6.2.12 back and leaves the other updates in place.
