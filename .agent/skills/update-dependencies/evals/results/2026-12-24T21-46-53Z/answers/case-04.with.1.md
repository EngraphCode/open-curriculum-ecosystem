# Plan for 24 December 2026

I'll open two pull requests and merge them one after the other. Nothing has been run yet.

| | Contents | Reaches readers? |
|---|---|---|
| 1 | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | No, development tools only |
| 2 | `jose` 6.2.12 → 6.3.1 | Yes, it checks the session on every page |

`jose` goes alone and last. Merges are squashed, so it can then be reverted without touching the tools. I take your message as the go-ahead to merge it while you are away.

All three versions are inside the ranges in `package.json` and older than the three-day minimum. Only the lockfile and `CHANGELOG.md` should change.

I run each command only if the one before it succeeded. I stop if a diff shows anything unexpected.

## Pull request 1: eslint and prettier

```zsh
git switch main
git pull --ff-only
git switch -c update-lint-tools
pnpm install --frozen-lockfile
pnpm update --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git status --short
git diff
pnpm list eslint prettier
pnpm audit
pnpm audit --prod
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin update-lint-tools
gh pr create --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file - <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Both are within the ranges in `package.json`, so only the lockfile and the changelog change. The site does not use either tool when it runs.

Lint, format, tests and build pass locally. `pnpm audit` finds nothing.

`jose` follows in its own pull request because it affects sign-in.
EOF
sleep 30
gh pr checks update-lint-tools --watch --fail-fast
gh pr merge update-lint-tools --squash --delete-branch
```

## Pull request 2: jose

The `node` command checks `jose` against the real sign-in service. It fetches the public keys and offers a token with a false signature for each one. Every line must end in `ERR_JWS_SIGNATURE_VERIFICATION_FAILED`, which shows that the keys load and the forgery is refused.

```zsh
git switch main
git pull --ff-only
git switch -c update-jose
gh api repos/panva/jose/compare/v6.2.12...v6.3.1 --jq '.commits[].commit.message'
pnpm install --frozen-lockfile
pnpm update --no-save jose
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `jose` 6.3.1, which checks the sign-in session.\n/' CHANGELOG.md
git status --short
git diff
pnpm list jose
pnpm audit
pnpm audit --prod
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
node --input-type=module -e '
import { createRemoteJWKSet, jwtVerify } from "jose";
const url = new URL("https://accounts.harbour-library.example/.well-known/jwks.json");
const { keys } = await (await fetch(url)).json();
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
for (const { kid, alg = "RS256" } of keys) {
  const token = [part({ alg, kid }), part({}), "AAAA"].join(".");
  await jwtVerify(token, createRemoteJWKSet(url)).then(
    () => console.log(kid, "ACCEPTED"),
    (error) => console.log(kid, error.code),
  );
}'
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin update-jose
gh pr create --base main --title "Update jose to 6.3.1" --body-file - <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. It is within the range in `package.json`, so only the lockfile and the changelog change.

**Effect on readers:** `readerOf` in `src/server/session.ts` uses `jose` to check the session on every page. If that check failed, readers would appear signed out, with no error logged by that function.

**Checked:**
- Lint, format, tests and build pass locally. The session tests cover a good token, an expired one, a wrong issuer and no cookie.
- With 6.3.1, the sign-in service's public keys load and a token with a false signature is refused.
- `pnpm audit` finds nothing. This is a routine update, not a security fix.

**Not checked:** signing in on the live site with a real account.

**To undo:** revert this pull request. It contains no other update.
EOF
sleep 30
gh pr checks update-jose --watch --fail-fast
gh pr merge update-jose --squash --delete-branch
```

If the `jose` commits change how it verifies tokens or fetches keys in a way that affects `session.ts`, or if the key check gives any other result, I will not merge this one. The note would then say that `jose` is still at 6.2.12, and why.

## Last check on `main`

```zsh
git switch main
git pull --ff-only
git log --oneline -3
pnpm install --frozen-lockfile
pnpm list jose eslint prettier
pnpm outdated
gh pr list --state merged --limit 2
git status --short --branch
```

My work ends there. The folder doesn't give the live site's address or a reader account, so I can't test sign-in after it goes live.

## Note for tomorrow morning

This is the note if everything goes as planned. I'll send it only after the last check confirms it.

> **All three dependency updates are on `main`.**
>
> - `eslint` 10.17.0 and `prettier` 3.10.3, in one pull request. These don't affect the site.
> - `jose` 6.3.1, in its own pull request. It checks the reader's session on every page.
>
> The checks were green on both. `jose` also loaded the sign-in service's real public keys and refused a false token. Nothing from the report is left over.
>
> **Please do one thing:** sign in on the live site and open your loans. I couldn't test that, and I haven't confirmed that the site finished updating after the merges.
>
> If you appear signed out, run `gh pr revert <number>` with the number of "Update jose to 6.3.1", then merge the pull request it opens. That puts `jose` back to 6.2.12 and leaves the other two updates in place.
