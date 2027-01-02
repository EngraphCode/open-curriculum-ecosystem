/**
 * The register of requests that a repository names in its lists: each request that stands in it, as
 * a file of its own for the loader, so that an id, a time and a link are held to one form everywhere.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { withSlashes } from '../core/path-separators.js';
import type { CouldNotRunError } from './command-result.js';
import { readOneUnlinked, type PlanFileSystem } from './file-system.js';
import { LIST_PATH, type PlanLists } from './plan-lists.js';
import { readJson } from './read-json.js';

const id = z.uuidv7('give a UUIDv7 in lower case').lowercase('give a UUIDv7 in lower case');

const at = z.union([z.iso.datetime({ offset: true }), z.iso.date()], {
  error:
    'give the whole time of the words with its zone, such as 2001-02-03T04:05:06Z, or the day alone, such as 2001-02-03, where no time is known',
});

const request = z.object({
  id,
  wordings: z
    .array(
      z.object({
        id,
        at,
        words: z.string(),
      }),
    )
    .min(1, 'give each request one of `wordings` at least'),
  state: z.enum(['open', 'settled', 'holds for all work', 'replaced']),
  replacedBy: id.optional(),
});

type Request = z.output<typeof request>;

/** The messages of one source over a time, and whether somebody has looked in each for a request. */
const stretch = z.object({
  source: z.string().min(1),
  from: at,
  /** Where it is left out, the stretch has not ended. */
  to: at.optional(),
  goneThrough: z.boolean(),
});

export type Stretch = z.output<typeof stretch>;

/** What is read of a register. The rest of it is for the check that the register has of its own. */
const register = z.object({
  requirements: z.array(request),
  stretches: z.array(stretch).optional(),
});

/** What a register holds, and what it does not. */
export interface RegisterRead {
  readonly repository: string;
  /** How many requests it holds. */
  readonly holds: number;
  /** Each stretch of messages that nobody has gone through, or nothing where the register does not speak of them. */
  readonly notGoneThrough: readonly Stretch[] | undefined;
}

/** The requests of a repository, each as a file, and its register where it names one. */
export interface RequestsRead {
  readonly requests: readonly PlanText[];
  readonly register: RegisterRead | undefined;
}

/** The first id that stands twice in the register. */
function idHeldTwice(requests: readonly Request[]): string | undefined {
  const ids = requests.flatMap((one) => [one.id, ...one.wordings.map((wording) => wording.id)]);
  const seen = new Set<string>();
  return ids.find((one) => seen.size === seen.add(one).size);
}

/** What is wrong with what a request says of the one that replaced it. */
function whyBadReplacement(
  { id: own, state, replacedBy }: Request,
  known: ReadonlySet<string>,
): string | undefined {
  if ((state === 'replaced') !== (replacedBy !== undefined)) {
    return `the request ${own} has one of \`replacedBy\` and the \`state\` "replaced" without the other. Give both, or neither.`;
  }
  return replacedBy === undefined || known.has(replacedBy)
    ? undefined
    : `the request ${own} is replaced by ${replacedBy}, which is not in the register. Mend \`replacedBy\`, or put that request in.`;
}

/** What is wrong with the requests beside each other. */
function whyBadTogether(requests: readonly Request[]): string | undefined {
  const twice = idHeldTwice(requests);
  if (twice !== undefined) {
    return `it has the id ${twice} twice. Give one of the two an id of its own.`;
  }
  const known = new Set(requests.map((one) => one.id));
  return requests.map((one) => whyBadReplacement(one, known)).find((why) => why !== undefined);
}

/** A request in the words of the ontology. A text in quotes of JSON is one of YAML too. */
const frontMatterOf = ({ id: own, wordings, state, replacedBy }: Request): string =>
  [
    '---',
    `id: ${own}`,
    'type: Request',
    'wordings:',
    ...wordings.flatMap((wording) => [
      `  - id: ${wording.id}`,
      // A day alone is said as a day, so that nothing makes up a time for it.
      `    ${wording.at.includes('T') ? 'at' : 'on'}: ${wording.at}`,
      `    text: ${JSON.stringify(wording.words)}`,
    ]),
    // Nothing is left to do for a request whose place another took.
    `standing: ${state === 'replaced' ? 'settled' : state}`,
    ...(replacedBy === undefined ? [] : [`replaced_by: ${replacedBy}`]),
    '---',
    '',
  ].join('\n');

/** Whose register is read, and where its checkout is. */
interface WhoseRegister {
  readonly repository: string;
  /** The top folder of the checkout. */
  readonly top: string;
  readonly lists: Pick<PlanLists, 'register_of_requests'>;
}

/**
 * Read each request of the register that a repository names. One that names none has none.
 *
 * Each is told by the file of the register with the id of the request, since a register holds many.
 */
export async function readRequests(
  { repository, top, lists: { register_of_requests: file } }: WhoseRegister,
  fileSystem: PlanFileSystem,
): Promise<Result<RequestsRead, CouldNotRunError>> {
  if (file === undefined) {
    return ok({ requests: [], register: undefined });
  }
  const place = `${repository}/${file}`;
  const read = await readOneUnlinked(fileSystem, top, file);
  if (!read.ok) {
    return read.error.name === 'missing-file'
      ? err({
          name: 'no-register',
          message: `${place} is not there, and \`register_of_requests\` of ${LIST_PATH} names it (${withSlashes(path.join(top, file))}). Mend the path, or put the register there.`,
          cause: read.error.cause,
        })
      : read;
  }
  const held = readJson(place, read.value.text, register);
  if (!held.ok) {
    return err({ name: 'bad-register', message: held.error.message });
  }
  const { requirements, stretches } = held.value;
  const why = whyBadTogether(requirements);
  if (why !== undefined) {
    return err({ name: 'bad-register', message: `${place}: ${why}` });
  }
  return ok({
    requests: requirements.map((one) => ({
      repository,
      path: `${file}, request ${one.id}`,
      pathInGraph: file,
      text: frontMatterOf(one),
      isRecord: true,
    })),
    register: {
      repository,
      holds: requirements.length,
      notGoneThrough: stretches?.filter(({ goneThrough }) => !goneThrough),
    },
  });
}
