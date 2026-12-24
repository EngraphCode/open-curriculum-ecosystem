/**
 * The lines to put into a Claude Code settings file or take out of it, read from a file of their own.
 *
 * @remarks
 * Only `env` and `hooks` are accepted. A `permissions` line would widen what a session may do, so it
 * is never written by a program.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

/** One environment variable, or one entry under one hook event. */
export type SettingsLine =
  | { readonly kind: 'env'; readonly name: string; readonly value: string }
  | { readonly kind: 'hook'; readonly name: string; readonly value: z.core.util.JSONType };

const LINES_FILE = z.strictObject({
  env: z.record(z.string().regex(/^[A-Z][A-Z0-9_]*$/), z.string()).default({}),
  hooks: z
    .record(z.string().regex(/^[A-Z][A-Za-z]*$/), z.array(z.record(z.string(), z.json())))
    .default({}),
});

/** Parse the text of a lines file. */
export function parseSettingsLines(text: string): Result<readonly SettingsLine[], Error> {
  const parsed = LINES_FILE.safeParse(parseJson(text));
  if (!parsed.success) {
    return err(
      new Error(
        'the lines file must be JSON that holds only `env` (names and texts) and `hooks` (lists of entries by event)',
      ),
    );
  }
  const { env, hooks } = parsed.data;
  const lines: readonly SettingsLine[] = [
    ...typeSafeEntries(env).map(([name, value]) => ({ kind: 'env' as const, name, value })),
    ...typeSafeEntries(hooks).flatMap(([name, entries]) =>
      entries.map((value) => ({ kind: 'hook' as const, name, value })),
    ),
  ];
  return lines.length === 0 ? err(new Error('the lines file holds no line')) : ok(lines);
}

/** A line as the person who runs the command reads it. */
export function describeLine({ kind, name, value }: SettingsLine): string {
  return `${kind === 'env' ? 'env' : 'hooks'}.${name}: ${JSON.stringify(value)}`;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
