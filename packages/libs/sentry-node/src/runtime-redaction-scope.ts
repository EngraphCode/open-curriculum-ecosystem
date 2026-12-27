/**
 * Scope-side redaction of the barrier (ADR-160): the tags and the user that
 * an error or a transaction event carries.
 */
import type { NodeOptions, User } from '@sentry/node';
import { redactText } from '@oaknational/observability';
import { typeSafeEntries } from '@oaknational/type-helpers';

type SentryErrorEvent = Parameters<NonNullable<NodeOptions['beforeSend']>>[0];

/** The tags of an event, named without the `undefined` their optionality adds. */
export type SentryEventTags = NonNullable<SentryErrorEvent['tags']>;

/** Redact each tag that is text by its name and value; any other tag is kept as it is. */
export function redactTags(tags: SentryEventTags | undefined): SentryEventTags | undefined {
  if (!tags) {
    return undefined;
  }

  const redacted: SentryEventTags = {};

  for (const [key, value] of typeSafeEntries(tags)) {
    redacted[key] = typeof value === 'string' ? redactText(value, key) : value;
  }

  return redacted;
}

/** Redact the text by which an event names its user: `id`, `username` and `email`. */
export function redactUser(user: User | undefined): User | undefined {
  if (!user) {
    return undefined;
  }

  return {
    ...user,
    ...(typeof user.id === 'string' ? { id: redactText(user.id) } : {}),
    ...(user.username ? { username: redactText(user.username) } : {}),
    ...(user.email ? { email: redactText(user.email) } : {}),
  };
}
