/**
 * E-mail address redaction, one step of the shared telemetry policy (ADR-160).
 */

/** Stands in the place of each e-mail address, in every log and every telemetry payload. */
const REDACTED_EMAIL = '[redacted-email]';

/** One character of the name before the sign. A URL-encoded character is made of them too. */
const NAME_CHARACTER = /[\p{L}\p{M}\p{N}._%+'~-]/u.source;

/**
 * The sign and the domain after it. The sign is `@`, or `%40` as a URL encodes it, once or more
 * often. A version number, as in `pnpm@10.1.0`, is no domain.
 */
const SIGN_AND_DOMAIN =
  /(?:@|%(?:25)*40)(?!\d+\.\d+\.\d)(?:[\p{L}\p{M}\p{N}-]+\.)+\p{L}[\p{L}\p{M}\p{N}-]+/u.source;

const ADDRESS = `${NAME_CHARACTER}+${SIGN_AND_DOMAIN}`;

/**
 * Text in the shape of an e-mail address. Its conditions, in order:
 *
 * 1. a match starts at the start of a name, which also keeps the search linear;
 * 2. the redactor's own mark for a user name in a URL is no name;
 * 3. addresses that only name characters join, as `%20`, `+` and `_` do, are one match.
 */
const EMAIL_LIKE_VALUE = new RegExp(
  `(?<!${NAME_CHARACTER})(?!%5BREDACTED%5D${SIGN_AND_DOMAIN})${ADDRESS}(?:${ADDRESS})*`,
  'gu',
);

/**
 * Replaces each e-mail address in a text, whole, with `[redacted-email]`.
 *
 * @param value - Text that may hold addresses, plain or URL-encoded
 * @returns The text with one mark in the place of each address, or of each run of joined ones
 */
export function redactEmailLikeValues(value: string): string {
  return value.replaceAll(EMAIL_LIKE_VALUE, REDACTED_EMAIL);
}
