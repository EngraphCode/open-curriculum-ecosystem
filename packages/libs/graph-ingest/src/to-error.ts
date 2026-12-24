/** What a library threw, as an `Error`, so that a failure can carry it as its cause. */
export function toError(thrown: unknown): Error {
  return thrown instanceof Error ? thrown : new Error(String(thrown));
}
