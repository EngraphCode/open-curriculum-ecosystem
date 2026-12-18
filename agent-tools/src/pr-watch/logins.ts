/**
 * The reviewer identities `pr state` compares and names: the one login
 * comparison, and the Codex connector's login, which a comment trigger and a
 * ready-for-review event are attributed to, since neither names a reviewer
 * of its own.
 */

// GitHub logins are case-insensitive; compare through one casing so a login
// read from one surface matches its spelling on another (display keeps the
// form first read).
/** The one login comparison every reader of a reviewer's result shares. */
export function normaliseLogin(login: string): string {
  return login.toLowerCase();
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
