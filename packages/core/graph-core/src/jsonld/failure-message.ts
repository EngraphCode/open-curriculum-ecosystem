/** What a `JsonLdError` may hold in its untyped `details`, of what is read here. */
interface JsonLdErrorDetails {
  readonly cause?: unknown;
  readonly code?: unknown;
  readonly context?: unknown;
  readonly event?: unknown;
}

/**
 * The message of a failure inside jsonld, with the reason that jsonld leaves
 * out of its own message.
 *
 * jsonld reports any loader failure with one generic message, and keeps the
 * loader's reason in `details.cause`. A failure inside a scoped context loses
 * the cause as well, and only `details.context` holds that context: its
 * address is given, and no other part of it, since the rest is the document's.
 * What safe mode refused is named in `details.event`, whose message is given.
 */
export function jsonLdFailureMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  if (!('details' in error) || typeof error.details !== 'object' || error.details === null) {
    return error.message;
  }
  const reason =
    causeOf(error.details) ?? eventOf(error.details) ?? scopedContextAddressOf(error.details);
  return reason === undefined ? error.message : `${error.message} ${reason}`;
}

function causeOf(details: JsonLdErrorDetails): string | undefined {
  return details.cause instanceof Error ? `Cause: ${details.cause.message}` : undefined;
}

function eventOf({ event }: JsonLdErrorDetails): string | undefined {
  if (typeof event !== 'object' || event === null || !('message' in event)) {
    return undefined;
  }
  return typeof event.message === 'string' ? event.message : undefined;
}

function scopedContextAddressOf(details: JsonLdErrorDetails): string | undefined {
  if (details.code !== 'invalid scoped context') {
    return undefined;
  }
  const address = addressIn(details.context);
  return address === undefined ? undefined : `Address in the scoped context: ${address}`;
}

function addressIn(context: unknown): string | undefined {
  if (typeof context === 'string') {
    return context;
  }
  if (Array.isArray(context)) {
    return context.map(addressIn).find((address) => address !== undefined);
  }
  if (typeof context === 'object' && context !== null && '@import' in context) {
    return addressIn(context['@import']);
  }
  return undefined;
}
