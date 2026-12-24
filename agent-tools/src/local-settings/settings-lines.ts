/**
 * The lines to put into a Claude Code settings file or take out of it, read from a file of their own.
 *
 * @remarks
 * Only `env` and `hooks` are accepted, and never `permissions`. That is not enough to make a line
 * safe: a hook runs a program and can answer a permission prompt, and a variable can change what a
 * session may do. So a person reads the exact lines, and confirms them, before any is written.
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

/** A line as the person who runs the command reads it: exactly what is written. */
export function describeLine({ kind, name, value }: SettingsLine): string {
  return `${kind === 'env' ? 'env' : 'hooks'}.${name}: ${escapeUnseen(JSON.stringify(value))}`;
}

/**
 * JSON with every character outside printable ASCII as a `\u` escape, which means the same. One
 * that is invisible, or turns the text round, could else make a line look like another.
 */
function escapeUnseen(json: string): string {
  return json.replaceAll(
    /[^ -~]/g,
    (unit) => String.raw`\u` + (unit.codePointAt(0) ?? 0).toString(16).padStart(4, '0'),
  );
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
