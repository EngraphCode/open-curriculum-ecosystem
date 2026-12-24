import { type Buffer, isUtf8 } from 'node:buffer';

import { err, ok, type Result } from '@oaknational/result';

/**
 * The text of a file's bytes. Bytes that are not UTF-8 are refused, since they would be read as
 * other characters, and a rewrite of the file would change them.
 */
export function decodeText(bytes: Buffer, what: string): Result<string, Error> {
  return isUtf8(bytes) ? ok(bytes.toString('utf8')) : err(new Error(`${what} is not valid UTF-8`));
}
