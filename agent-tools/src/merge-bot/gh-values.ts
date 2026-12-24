import { err, ok, type Result } from '@oaknational/result';

import { printable } from '../pr-watch/printable.js';
import type { OptionKind } from './gh-commands.js';

/**
 * What the value of an option of `merge-bot gh` may be, by its kind, and how a
 * refusal says so. The walk over the argv is `gh-args.ts`. Pure.
 *
 * @packageDocumentation
 */

/** What a value of each kind looks like, and how a refusal says so. */
const VALUES: Readonly<
  Record<Exclude<OptionKind, 'switch'>, { readonly shape: RegExp; readonly is: string }>
> = {
  text: { shape: /\S/u, is: 'a text that is not blank' },
  branch: { shape: /^[^\s-]\S*$/u, is: 'the name of a branch' },
  file: { shape: /^(?!-$)[^]+$/u, is: 'the path of a file (not -, standard input)' },
  labels: { shape: /^[^]+$/u, is: 'labels with commas between them' },
  logins: {
    shape: /^@?[\w-]+(?:\/[\w.-]+)?(?:,@?[\w-]+(?:\/[\w.-]+)?)*$/u,
    is: 'logins with commas between them',
  },
  fields: { shape: /^[A-Za-z]+(?:,[A-Za-z]+)*$/u, is: 'field names with commas between them' },
  commit: { shape: /^[0-9a-f]{40}$/u, is: 'a full commit id of 40 characters' },
};

/** A usage refusal. */
export function refusal(message: string): Result<never, Error> {
  return err(new Error(message));
}

/** What to do instead of giving an option twice, for the kinds that take several values. */
export function severalValuesHint(kind: OptionKind): string {
  return kind === 'labels' || kind === 'logins'
    ? `; several ${kind} go in one value, with commas between them`
    : '';
}

/**
 * An option's value, once it looks like one of its kind. A separate word that
 * begins with `-` is a forgotten value, never one that anyone meant.
 */
export function readValue(
  flag: string,
  kind: Exclude<OptionKind, 'switch'>,
  joined: string | undefined,
  next: string | undefined,
): Result<string, Error> {
  if (joined === undefined && next?.startsWith('-') === true) {
    return refusal(
      `${flag} needs a value, got "${printable(next)}"; one that begins with - is joined: ${flag}=<value>`,
    );
  }
  const value = joined ?? next;
  const { shape, is } = VALUES[kind];
  return value !== undefined && shape.test(value) ? ok(value) : refusal(`${flag} needs ${is}`);
}
