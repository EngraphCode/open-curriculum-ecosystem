/**
 * The rows of the token-scope table for what a review reads: a pull request,
 * and the code-scanning alerts on it. Neither row holds a write. Split from
 * `token-scopes.ts`, which holds the policy these are part of, at the size gate.
 */
export const REVIEW_READ_TOKEN_SCOPES = {
  /**
   * Reading a pull request and its conversation, with no write of any kind:
   * what `merge-bot gh` mints for `pr view`. Observed live 2026-12-23, in a public
   * and in a private repository: `gh pr view` answered the same under this
   * scope as under `pull-request-conversation`, in each form tried. In the
   * private one both gave the title, body, state, labels, reviews, comments
   * and files, and both refused the commits and the state of the checks,
   * which other permissions cover and the plain form asks for.
   */
  'pull-request-read': {
    pull_requests: 'read',
  },

  /**
   * Reading code-scanning alerts, so an agent adjudicating review findings can
   * see them first-hand instead of inferring their state.
   *
   * Named for the alert family, NOT for the underlying permission key.
   * `security_events` governs code scanning; GitHub keeps
   * `secret_scanning_alerts` and `vulnerability_alerts` (Dependabot) as
   * separate permissions, so a scope named for "security alerts" would
   * over-claim two families it does not grant — and an agent needing
   * secret-scanning reads would mint this, get a 403, and have nothing
   * pointing at the cause. That is the defect this ticket exists to remove,
   * so the name must not reintroduce it.
   *
   * Read-only by design. Dismissing an alert is an owner-visible judgement
   * that needs its own ruling, and an agent dismissing findings on its own
   * pull request would be marking its own homework.
   */
  'code-scanning-alerts': {
    security_events: 'read',
  },
} as const;
