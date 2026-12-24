import { err, ok, type Result } from '@oaknational/result';

/** Run a call that throws when it fails, and give its failure as a value. */
export function attempt<T>(act: () => T): Result<T, Error> {
  try {
    return ok(act());
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}
