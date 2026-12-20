/**
 * The reviewer identities `pr state` compares and names: the one login
 * comparison, and the Codex connector's login, which a comment trigger is
 * attributed to, since it names no reviewer of its own.
 */

/** The one login Copilot's review is read under, whichever surface names it. */
const COPILOT_REVIEWER_LOGIN = 'copilot-pull-request-reviewer';

// GitHub names Copilot's review differently on each surface: a request event
// can name it `Copilot`, the review harvest `copilot-pull-request-reviewer`,
// and REST `copilot-pull-request-reviewer[bot]`.
const COPILOT_LOGINS: ReadonlySet<string> = new Set([
  'copilot',
  COPILOT_REVIEWER_LOGIN,
  `${COPILOT_REVIEWER_LOGIN}[bot]`,
]);

/**
 * The reviewer a login names: every form of Copilot's login reads as
 * `copilot-pull-request-reviewer`, and any other login as written. The request
 * reading, the review reading and the review check by reviewer all go
 * through it, so one reviewer is one leg.
 */
export function reviewerLogin(login: string): string {
  return COPILOT_LOGINS.has(login.toLowerCase()) ? COPILOT_REVIEWER_LOGIN : login;
}

// GitHub logins are case-insensitive; compare through one casing so a login
// read from one surface matches its spelling on another (display keeps the
// form first read).
/** The one login comparison every reader of a reviewer's result shares. */
export function normaliseLogin(login: string): string {
  return reviewerLogin(login).toLowerCase();
}

/**
 * One account under the spellings its surfaces use: `gh pr view` spells an
 * App author `app/<slug>`, and a review or comment by the same App carries
 * the slug, with or without a `[bot]` suffix. A person whose login is the
 * App's slug reads as the same account here; a reader that must tell them
 * apart reads the author's type as well (`state-conversation.ts`).
 */
export function accountOf(login: string): string {
  return normaliseLogin(login)
    .replace(/^app\//u, '')
    .replace(/\[bot\]$/u, '');
}

/** The Codex connector's login, as the GraphQL harvests carry it. */
export const CODEX_CONNECTOR_LOGIN = 'chatgpt-codex-connector';

/**
 * The review check each reviewer that has one runs on the tip, by the
 * reviewer's normalised login: Copilot's review runs as a GitHub Actions job
 * reporting on the commit as the check `copilot-pull-request-reviewer`
 * (fork run 43423128089, 13 November 2026). Its completion after a round
 * asked of Copilot ends that round.
 */
export const REVIEW_CHECK_BY_REVIEWER: ReadonlyMap<string, string> = new Map([
  [COPILOT_REVIEWER_LOGIN, 'copilot-pull-request-reviewer'],
]);
