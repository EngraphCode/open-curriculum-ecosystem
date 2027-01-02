/**
 * What is told of a file that cannot be read as it stands, by what loads it or by what found it, as a fault
 * of that file.
 *
 * @packageDocumentation
 */

import type { FileFault } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { GraphFault } from './build-graph.js';
import type { GoalFault } from './goals/read-goals.js';
import { fileOf } from './places.js';
import type { OfReading } from './told-once.js';
import type { UnreadIn } from './unread.js';

/** Said after an id that is missing or wrong. The loader cannot say it, since it knows nothing of the command. */
const HOW_TO_WRITE_AN_ID =
  'Take one from `pnpm agent-tools:plans --ids 1`, which prints a new one.';

/** A fault that belongs to one file, and not to the whole run. */
type FaultOfFile = FileFault | GoalFault;

/** What is told of a file. */
interface ToldOfFile {
  readonly place: string;
  readonly rule: string;
  readonly message: string;
  readonly field?: string;
  /** True where it is the file as main has it. */
  readonly isOnMain?: true;
}

/** The faults of files, or the one that belongs to no file. */
export function faultsOfFiles(
  errors: readonly GraphFault[],
): Result<readonly FaultOfFile[], Exclude<GraphFault, FaultOfFile>> {
  const faults: FaultOfFile[] = [];
  for (const error of errors) {
    if (
      error.name === 'bad-context' ||
      error.name === 'bad-repository' ||
      error.name === 'bad-relation' ||
      error.name === 'no-term'
    ) {
      return err(error);
    }
    faults.push(error);
  }
  return ok(faults);
}

/** What is said of a file by what loads it. */
export function toLoaderFault(error: FaultOfFile): OfReading<ToldOfFile> {
  const { name, message, key } = error;
  const place = fileOf(error);
  const fault = {
    place,
    rule: name,
    message: name === 'bad-id' ? `${message} ${HOW_TO_WRITE_AN_ID}` : message,
  };
  return 'isOnMain' in error
    ? { fault: { ...fault, isOnMain: true }, placeNowOfMain: place }
    : { fault: key === undefined ? fault : { ...fault, field: key } };
}

/** What is said of a file that is no plan as it stands. */
export const toUnreadFault = ({ error: { name, message }, ...file }: UnreadIn): ToldOfFile => ({
  place: fileOf(file),
  rule: name,
  message,
});

/** The same for a file of main, with where that file is today. */
export const toUnreadOnMain = (file: UnreadIn): OfReading<ToldOfFile> => ({
  fault: { ...toUnreadFault(file), isOnMain: true },
  placeNowOfMain: fileOf({ ...file, path: file.pathNow ?? file.path }),
});
