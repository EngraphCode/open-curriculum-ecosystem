/**
 * The caller's context, tried once before any file is read, so that no author
 * is told of a fault that is the context's.
 *
 * @packageDocumentation
 */

import type { JsonLdContext } from '@oaknational/graph-core/jsonld';
import { err, ok, type Result } from '@oaknational/result';

import { toError } from '../to-error.js';
import { expandPlan, type PlanContext } from './expand.js';
import { addedByProgram } from './program-keys.js';
import type { FrontMatterError, FrontMatterOptions } from './types.js';

/** Read the context, and expand with it everything that the program itself adds. */
export async function readContext(
  options: FrontMatterOptions,
): Promise<Result<PlanContext, readonly FrontMatterError[]>> {
  const context = parseContext(options.context);
  if (!context.ok) {
    return badContext(context.error);
  }
  if (!options.base.endsWith('/')) {
    return badContext({ reason: 'The base address must end in a slash.' });
  }
  const planContext = { context: context.value, base: options.base };
  const page = {
    lines: 0,
    characters: 0,
    heading: 'none',
    summary: '',
    sections: options.headings.map((heading) => ({ heading, text: 'none' })),
    comments: 0,
    tickedBoxes: 0,
  };
  const added = addedByProgram({
    origin: { repository: 'none', path: 'none' },
    page,
    marks: { content: 'none', substance: ['none', 'none'] },
    frontMatterCharacters: 0,
    idBefore: 'none',
    isRecord: false,
  });
  const tried = await expandPlan({ kind: 'map', fields: [] }, planContext, added);
  if (!tried.ok) {
    const { message, unknownKey, cause } = tried.error;
    const reason = unknownKey === undefined ? message : `It has no term for "${unknownKey}".`;
    return badContext({ reason, cause });
  }
  return ok(planContext);
}

interface Unusable {
  readonly reason: string;
  readonly cause?: Error;
}

function badContext({ reason, ...rest }: Unusable): Result<never, readonly FrontMatterError[]> {
  return err([{ name: 'bad-context', message: `The context cannot be used. ${reason}`, ...rest }]);
}

function parseContext(text: string): Result<JsonLdContext, Unusable> {
  try {
    const document: unknown = JSON.parse(text);
    if (typeof document === 'object' && document !== null && '@context' in document) {
      const context = document['@context'];
      return isContext(context) ? ok(context) : err({ reason: 'Its @context must be an object.' });
    }
    return err({ reason: 'It must be a JSON object with an @context.' });
  } catch (error) {
    const cause = toError(error);
    return err({ reason: `It is not JSON: ${cause.message}`, cause });
  }
}

/** An object is taken for a context here, and the processor judges what is in it. */
function isContext(value: unknown): value is JsonLdContext {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
