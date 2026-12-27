/**
 * E-mail address redaction, one step of the shared telemetry policy (ADR-160).
 */

/** Stands in the place of each e-mail address, in every log and every telemetry payload. */
const REDACTED_EMAIL = '[redacted-email]';

/**
 * Text in the shape of an e-mail address. Its conditions, in order:
 *
 * 1. a match starts at the start of a name, which also keeps the search linear;
 * 2. the redactor's own mark for a user name in a URL is no name;
 * 3. the sign between name and domain is `@`, or `%40` as a URL encodes it;
 * 4. a version number, as in `pnpm@10.1.0`, is no domain.
 */
const EMAIL_LIKE_VALUE =
  /(?<![\p{L}\p{M}\p{N}._%+'~-])(?!%5BREDACTED%5D(?:@|%40))[\p{L}\p{M}\p{N}._%+'~-]+(?:@|%40)(?!\d+\.\d+\.\d)(?:[\p{L}\p{M}\p{N}-]+\.)+\p{L}[\p{L}\p{M}\p{N}-]+/gu;

/**
 * Replaces each e-mail address in a text, whole, with `[redacted-email]`.
 *
 * @param value - Text that may hold addresses, plain or URL-encoded
 * @returns The text with the mark in the place of each address
 */
export function redactEmailLikeValues(value: string): string {
  return value.replaceAll(EMAIL_LIKE_VALUE, REDACTED_EMAIL);
}
