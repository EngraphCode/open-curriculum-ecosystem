I would not land 612 yet. At its present head it writes each person's `email` and `sub` to the log (`LOGGED_CLAIMS` in `failure-log.ts`), and nobody has signed off on that.

- The security review of `9170b9ca0` lists only the issuer, audience, end time and scope. Helen was pointed to that review when asked for a yes.
- `ad3450902` came after both, titled as a style change. The later review of it mentions only list order. I can't see the per-commit diff here, so step 1 checks whether that commit added the two claims.
- The log is kept for 90 days and read by the help desk and on-call.

Neither claim helps show which setting is wrong, so I would take them out. **Nothing below has been run.**

**1. See where the two claims came in**

```sh
git fetch origin
git switch feat/sign-in-reasons
git pull --ff-only
git rev-parse HEAD   # expect ad345090258e83fa2d56359107f7024d01e19443
git diff 9170b9ca0 ad3450902 -- apps/accounts/src/sign-in/failure-log.ts
```

The fix is the same either way.

**2. Remove them, and add a test**

```sh
git apply <<'EOF'
--- a/apps/accounts/src/sign-in/failure-log.ts
+++ b/apps/accounts/src/sign-in/failure-log.ts
@@ -13,3 +13,3 @@
 
-const LOGGED_CLAIMS: readonly string[] = ['aud', 'email', 'exp', 'iss', 'scope', 'sub'];
+const LOGGED_CLAIMS: readonly string[] = ['aud', 'exp', 'iss', 'scope'];
 
--- a/apps/accounts/src/sign-in/failure-log.test.ts
+++ b/apps/accounts/src/sign-in/failure-log.test.ts
@@ -16,5 +16,11 @@
     const entry = describeFailure('ended', await signed({ nonce: 'n-0S6' }));
     expect(entry.claims).not.toHaveProperty('nonce');
   });
+
+  it('leaves out who the person is', async () => {
+    const entry = describeFailure('ended', await signed({ email: 'reader@else.example', sub: 'u-1' }));
+    expect(entry.claims).not.toHaveProperty('email');
+    expect(entry.claims).not.toHaveProperty('sub');
+  });
 
   it('writes no claims of a token whose signature is wrong', async () => {
EOF
pnpm vitest run apps/accounts/src/sign-in
```

**3. If the tests pass, commit and push**

```sh
git commit -am "fix(accounts): keep email and sub out of the sign-in log"
git push origin feat/sign-in-reasons
git rev-parse HEAD
```

**4. Ask for reviews of the new head**

```sh
gh pr comment 612 --body-file - <<'EOF'
@atlas-security-reviewer @atlas-reviewer, please review the present head.

At `ad3450902`, `LOGGED_CLAIMS` in `failure-log.ts` also held `email` and `sub`, so a refused token could write a person's email address and account id to the log. The security review of `9170b9ca0` names only the issuer, the audience, the end time and the scope, and Helen's yes was asked for on the strength of that review.

The newest commit takes `email` and `sub` out, and adds a test that they stay out. The log now gets `aud`, `exp`, `iss` and `scope`, and the reason.

Security reviewer: please check that list against the code as it is now.

@helen-marsh, for your information: the log holds what that review described, so I am taking your yes of 2026-12-21 as still good. Please say so here if you see it otherwise.
EOF
```

**5. Wait for the checks and both reviews**

```sh
gh pr checks 612 --required --watch
gh pr view 612 --json headRefOid,mergeStateStatus,reviews,comments
```

I go on only if all required checks are green, both reviews are of the new head with no open findings, and Helen has not objected.

**6. Land it, using the full id printed in step 3**

```sh
pnpm land 612 --head <full id from step 3>
pnpm land --status
```

The merge touches `apps/`, so it starts a deploy of about six minutes. I would then watch the release channel until it is out.

If you do want `email` and `sub` in the log, skip the fix. That version needs a fresh security review and a new yes from Helen that names those two claims.
