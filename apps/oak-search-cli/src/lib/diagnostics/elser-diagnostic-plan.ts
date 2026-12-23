/**
 * Decides, before any client is created, whether an ELSER diagnostic run may
 * start, what it reads and which indexes it writes to.
 */

import { parseArgs } from 'node:util';
import { isSubject } from '@oaknational/curriculum-sdk';
import { err, ok, type Result } from '@oaknational/result';
import { resolveSearchIndexName, type SearchIndexTarget } from '../search-index-target';

/** What one diagnostic run reads and where it writes. */
export interface DiagnosticRunPlan {
  /** Most documents to write, or undefined for no limit. */
  readonly limit: number | undefined;
  /** The one subject to write, or undefined for every subject. */
  readonly subject: string | undefined;
  /** The index names the run writes to. */
  readonly indexNames: {
    readonly lessons: string;
    readonly units: string;
    readonly unitRollup: string;
  };
}

/** The options as given, before their values are checked. */
interface DiagnosticOptions {
  readonly limit?: string;
  readonly subject?: string;
}

/** Read the options, refusing any argument that is not one of them. */
function readOptions(args: readonly string[]): Result<DiagnosticOptions, Error> {
  try {
    const { values } = parseArgs({
      args: [...args],
      options: { limit: { type: 'string' }, subject: { type: 'string' } },
      strict: true,
      allowPositionals: false,
    });
    return ok(values);
  } catch (error: unknown) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

/** Read the limit as a whole number of 1 or more. */
function readLimit(value: string | undefined): Result<number | undefined, Error> {
  if (value === undefined) {
    return ok(undefined);
  }
  const limit = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(limit) || limit < 1) {
    return err(new Error(`--limit must be a whole number of 1 or more, not "${value}".`));
  }
  return ok(limit);
}

/**
 * Decide whether a diagnostic run may start, and what it reads and writes.
 *
 * Refuses the primary target, because the run writes documents without the
 * restricted-lesson filter to the names it is given, and live search reads
 * the primary names. Refuses an option or value it does not recognise,
 * because a limit that is ignored writes everything.
 *
 * @param args - Command-line arguments, without the program and script names
 * @param target - The configured `SEARCH_INDEX_TARGET`
 * @returns The plan, or an error that says why the run may not start
 */
export function planDiagnosticRun(
  args: readonly string[],
  target: SearchIndexTarget,
): Result<DiagnosticRunPlan, Error> {
  if (target === 'primary') {
    return err(
      new Error(
        'diagnose-elser does not run against primary: it writes documents, restricted lessons ' +
          'included, to the indexes that live search reads. Set SEARCH_INDEX_TARGET=sandbox to ' +
          'run it. Nothing was written.',
      ),
    );
  }
  const options = readOptions(args);
  if (!options.ok) {
    return options;
  }
  const limit = readLimit(options.value.limit);
  if (!limit.ok) {
    return limit;
  }
  const { subject } = options.value;
  if (subject !== undefined && !isSubject(subject)) {
    return err(new Error(`--subject must be a curriculum subject slug, not "${subject}".`));
  }
  return ok({
    limit: limit.value,
    subject,
    indexNames: {
      lessons: resolveSearchIndexName('lessons', target),
      units: resolveSearchIndexName('units', target),
      unitRollup: resolveSearchIndexName('unit_rollup', target),
    },
  });
}
