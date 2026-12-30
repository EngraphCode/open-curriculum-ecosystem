/**
 * The work that the owner directs in another session than the Lead's, by the branch that it stands on.
 *
 * @remarks
 * It is no work of the Lead's, so a check neither shows it nor counts it as movement. Each entry names one
 * whole branch, and every report names each entry, so that nothing else can hide behind one.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

/** A name that means one branch as GitHub has it: no pattern, and no prefix of a remote or a ref. */
const WHOLE_BRANCH = /^(?!origin\/|refs\/)[^\s*?[\]\\~^:]+$/u;

const said = z.string().trim().min(1);

/** One entry of the settings: a branch, whose work it is, and the owner's words that say so. */
export const directedElsewhereSchema = z.strictObject({
  /** The repository's name on GitHub, `owner/name`. */
  repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/u),
  branch: z
    .string()
    .regex(WHOLE_BRANCH)
    .refine((branch) => branch !== 'main', 'a branch that is not main'),
  whose: said,
  words: said,
  /** When the owner said them. */
  at: z.iso.datetime(),
});

/** One branch whose work the owner directs elsewhere. */
export type DirectedElsewhere = Readonly<z.infer<typeof directedElsewhereSchema>>;

/** The branches of one repository that are directed elsewhere. */
export function branchesElsewhere(
  elsewhere: readonly DirectedElsewhere[],
  repository: string,
): ReadonlySet<string> {
  return new Set(
    elsewhere.filter((entry) => entry.repository === repository).map(({ branch }) => branch),
  );
}

/** What a report says of the work that was left out, one line for each entry; empty where there is none. */
export function leftOutNote(elsewhere: readonly DirectedElsewhere[]): string {
  return elsewhere
    .map(({ repository, branch, whose, words, at }) => {
      const line = `Left out, since the owner directs it elsewhere: ${repository}, branch ${branch}. Whose: ${whose}. The owner's words, ${at}: "${words}"`;
      return `${line.replaceAll(/\s+/gu, ' ')}\n`;
    })
    .join('');
}
