/**
 * Error messages that carry their causes. The CLIs print an error's message
 * alone, so a cause or an aggregated error that is not in the message never
 * reaches the operator.
 */

/** The message of an error, or the thrown value as text when it is not an Error. */
export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * An `AggregateError` whose message is the summary followed by every
 * aggregated error's message, so the operator sees each one.
 */
export function aggregateWithMessages(errors: readonly unknown[], summary: string): AggregateError {
  return new AggregateError(errors, `${summary}: ${errors.map(messageOf).join('; ')}`);
}
