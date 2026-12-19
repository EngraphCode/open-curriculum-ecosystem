/**
 * The reviewer identities `pr state` compares and names: the one login
 * comparison, and the Codex connector's login, which a comment trigger is
 * attributed to, since it names no reviewer of its own.
 */

// GitHub logins are case-insensitive; compare through one casing so a login
// read from one surface matches its spelling on another (display keeps the
// form first read).
/** The one login comparison every reader of a reviewer's result shares. */
export function normaliseLogin(login: string): string {
  return login.toLowerCase();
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
export const REVIEW_CHECK_BY_REVIEWER: Readonly<Record<string, string>> = {
  'copilot-pull-request-reviewer': 'copilot-pull-request-reviewer',
};
