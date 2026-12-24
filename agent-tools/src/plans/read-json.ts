/**
 * JSON that a person wrote, held to its form.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';
import type { z } from 'zod';

import { parseJsonTextResult } from '../core/json.js';
import { parseWithSchema } from '../core/schema-parse.js';
import { keyHeldTwice } from './key-held-twice.js';

/** Read the text as JSON of this form, with no key held twice. An error opens with the label. */
export function readJson<TSchema extends z.ZodType>(
  label: string,
  text: string,
  schema: TSchema,
): Result<z.output<TSchema>, Error> {
  const json = parseJsonTextResult(text, label);
  if (!json.ok) {
    return json;
  }
  const twice = keyHeldTwice(text);
  return twice === undefined
    ? parseWithSchema({ label, schema, value: json.value })
    : err(new Error(`${label} holds the key "${twice}" twice`));
}
