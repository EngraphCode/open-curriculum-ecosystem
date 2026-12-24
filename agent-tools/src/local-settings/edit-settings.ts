/**
 * Put lines into the text of a Claude Code settings file, or take them out, and change nothing else.
 *
 * @remarks
 * A settings file can hold secrets. So no error made here carries any of its content: at most the
 * name of a variable that the lines file names too. The parsers' own messages quote the text they
 * failed on, and are dropped.
 *
 * The edit is made in the text, so every other line stays as it was written. After each edit the
 * whole file is compared with what it should now mean, and an edit that did anything else is refused:
 * a file that holds a key twice is such a case.
 *
 * @packageDocumentation
 */

import { isDeepStrictEqual } from 'node:util';

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

import { insertMember, removeMember } from './edit-json-text.js';
import { type SettingsLine } from './settings-lines.js';

/** The new text, and the lines that made it differ from the old. */
export interface SettingsEdit {
  readonly text: string;
  readonly changed: readonly SettingsLine[];
}

const SETTINGS = z.looseObject({
  env: z.record(z.string(), z.unknown()).optional(),
  hooks: z.record(z.string(), z.array(z.unknown())).optional(),
});
type Settings = z.infer<typeof SETTINGS>;

type Block = 'env' | 'hooks';

/** One edit of the text, and what the file should then mean. */
interface Step {
  /** The new text; `undefined` when the place for the edit is not found. */
  readonly edited: (text: string) => string | undefined;
  readonly expected: unknown;
}
/** The edit a line needs; `undefined` when the file is already as it should be. */
type Plan = (settings: Settings, line: SettingsLine) => Result<Step | undefined, Error>;

/** Add each line that is not there yet. */
export function addLines(
  text: string,
  lines: readonly SettingsLine[],
): Result<SettingsEdit, Error> {
  return edit(text, lines, planAddition);
}

/** Remove each line that is there, exactly as it is given, and the list or block it leaves empty. */
export function removeLines(
  text: string,
  lines: readonly SettingsLine[],
): Result<SettingsEdit, Error> {
  return edit(text, lines, planRemoval);
}

function edit(
  original: string,
  lines: readonly SettingsLine[],
  plan: Plan,
): Result<SettingsEdit, Error> {
  let text = original;
  const changed: SettingsLine[] = [];
  for (const line of lines) {
    const settings = parseSettings(text);
    if (!settings.ok) {
      return settings;
    }
    const step = plan(settings.value, line);
    if (!step.ok) {
      return step;
    }
    if (step.value !== undefined) {
      const next = apply(text, step.value);
      if (!next.ok) {
        return next;
      }
      text = next.value;
      changed.push(line);
    }
  }
  return ok({ text, changed });
}

const planAddition: Plan = (settings, line) =>
  line.kind === 'env' ? planVariableAddition(settings, line) : planEntryAddition(settings, line);

const planRemoval: Plan = (settings, line) =>
  line.kind === 'env' ? planVariableRemoval(settings, line) : planEntryRemoval(settings, line);

const planVariableAddition: Plan = (settings, { name, value }) => {
  const env = settings.env ?? {};
  if (!Object.hasOwn(env, name)) {
    return ok(withKey(settings, 'env', name, value));
  }
  return env[name] === value ? ok(undefined) : otherValue(name);
};

const planVariableRemoval: Plan = (settings, { name, value }) => {
  const env = settings.env ?? {};
  if (!Object.hasOwn(env, name)) {
    return ok(undefined);
  }
  return env[name] === value ? ok(withoutKey(settings, 'env', name)) : otherValue(name);
};

const planEntryAddition: Plan = (settings, { name, value }) => {
  const entries = settings.hooks?.[name];
  if (entries === undefined) {
    return ok(withKey(settings, 'hooks', name, [value]));
  }
  if (entries.some((entry) => isDeepStrictEqual(entry, value))) {
    return ok(undefined);
  }
  return ok({
    edited: (text) => insertMember(text, ['hooks', name], undefined, value),
    expected: { ...settings, hooks: { ...settings.hooks, [name]: [...entries, value] } },
  });
};

const planEntryRemoval: Plan = (settings, { name, value }) => {
  const entries = settings.hooks?.[name] ?? [];
  const index = entries.findIndex((entry) => isDeepStrictEqual(entry, value));
  if (index === -1) {
    return ok(undefined);
  }
  if (entries.length === 1) {
    return ok(withoutKey(settings, 'hooks', name));
  }
  return ok({
    edited: (text) => removeMember(text, ['hooks', name, index]),
    expected: { ...settings, hooks: { ...settings.hooks, [name]: entries.toSpliced(index, 1) } },
  });
};

/** Add one key to a block, and the block too when the file has none. */
function withKey(settings: Settings, block: Block, name: string, value: unknown): Step {
  const content = settings[block];
  return {
    edited: (text) =>
      content === undefined
        ? insertMember(text, [], block, { [name]: value })
        : insertMember(text, [block], name, value),
    expected: { ...settings, [block]: { ...content, [name]: value } },
  };
}

/** Remove one key of a block, and the block with it when it held nothing else. */
function withoutKey(settings: Settings, block: Block, name: string): Step {
  const rest = omit(settings[block] ?? {}, name);
  return isDeepStrictEqual(rest, {})
    ? { edited: (text) => removeMember(text, [block]), expected: omit(settings, block) }
    : {
        edited: (text) => removeMember(text, [block, name]),
        expected: { ...settings, [block]: rest },
      };
}

function omit<T>(record: T, name: string): unknown {
  return Object.fromEntries(typeSafeEntries(record).filter(([key]) => key !== name));
}

function apply(text: string, { edited, expected }: Step): Result<string, Error> {
  const next = edited(text);
  const parsed = next === undefined ? undefined : parseSettings(next);
  return next !== undefined && parsed?.ok === true && isDeepStrictEqual(parsed.value, expected)
    ? ok(next)
    : err(new Error('the settings file cannot be changed without changing something else in it'));
}

function otherValue(name: string): Result<never, Error> {
  return err(new Error(`env.${name} is in the settings file with another value`));
}

function parseSettings(text: string): Result<Settings, Error> {
  try {
    const parsed = SETTINGS.safeParse(JSON.parse(text));
    return parsed.success
      ? ok(parsed.data)
      : err(new Error('the settings file holds an `env` or a `hooks` of an unexpected form'));
  } catch {
    return err(new Error('the settings file is not valid JSON'));
  }
}
