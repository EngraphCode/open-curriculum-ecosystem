/**
 * What the check must know about the project it serves, from one file that only this computer holds.
 *
 * @remarks
 * This program is public, so no path and no name of the project stands in it. The file lies in a folder
 * that git ignores.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { type DirectedElsewhere, directedElsewhereSchema } from './elsewhere.js';

/** Where the state, the reports and the settings are kept, under the checkout; git ignores it. */
export const FOLDER = '.claude/logs/alignment-check';

/** The settings file, from the checkout's root. */
export const SETTINGS_FILE = posix.join(FOLDER, 'settings.json');

const MINUTE_MS = 60_000;

/** The minimum wait while no settings can be read. */
const WAIT_WITHOUT_SETTINGS_MS = 60 * MINUTE_MS;

/** A whole path with nothing in it to resolve, and no slash at its end. */
const wholePath = z
  .string()
  .refine(
    (path) => posix.isAbsolute(path) && posix.normalize(path) === path && !path.endsWith('/'),
    'a whole path, with no slash at its end',
  );

/** A path inside the repository of the records. */
const pathInside = z
  .string()
  .regex(/^[\w.]/u)
  .refine(
    (path) => posix.normalize(path) === path && !path.startsWith('..'),
    'a path from the root of the records',
  );

const settingsSchema = z.strictObject({
  records: wholePath,
  repositories: pathInside,
  goals: pathInside,
  leaveOut: z.array(z.string()),
  minimumWaitMinutes: z.number().int().positive(),
  coordinators: z.number().int().positive().default(1),
  elsewhere: z.array(directedElsewhereSchema).default([]),
});

/** What the check knows about the project. */
export interface CheckSettings {
  /** The whole path of the clone that holds the project's records. */
  readonly records: string;
  /** The path, in that clone, of the list of the project's repositories. */
  readonly repositories: string;
  /** The path, in that clone, of the folder that holds the dated goals files. */
  readonly goals: string;
  /** The repositories that are not looked at, `owner/name`. */
  readonly leaveOut: readonly string[];
  /** The least time from the beginning of one check, or of one quiet look, to the next. */
  readonly minimumWaitMs: number;
  /** How many Coordinators there are. Of each kind of thing that stands still, one for each is no excess. */
  readonly coordinators: number;
  /** The branches whose work the owner directs in another session. */
  readonly elsewhere: readonly DirectedElsewhere[];
}

/**
 * Read the settings.
 *
 * @param text - The file's text, or `undefined` where it cannot be read.
 * @returns The settings, or in plain words what is wrong with them.
 */
export function parseSettings(text: string | undefined): Result<CheckSettings, string> {
  if (text === undefined) {
    return err('there is no settings file');
  }
  const parsed = settingsSchema.safeParse(parseJsonLine(text));
  if (!parsed.success) {
    const wrong = parsed.error.issues.map((issue) => issue.path.join('.') || 'the whole');
    return err(`the settings file does not have the form that is expected (${wrong.join(', ')})`);
  }
  const { minimumWaitMinutes, ...rest } = parsed.data;
  return ok({ ...rest, minimumWaitMs: minimumWaitMinutes * MINUTE_MS });
}

/** The minimum wait that the settings give, or an hour where they cannot be read. */
export function minimumWaitOf(settings: Result<CheckSettings, string>): number {
  return settings.ok ? settings.value.minimumWaitMs : WAIT_WITHOUT_SETTINGS_MS;
}

/** How to write the settings file, in one line. */
export const HOW_TO_WRITE = [
  `Write ${SETTINGS_FILE} in this checkout as JSON with five entries:`,
  '"records", the whole path of the clone that holds the project\'s records;',
  '"repositories", the path in it of the list of repositories;',
  '"goals", the path in it of the folder of dated goals files;',
  '"leaveOut", a list of the repositories not to look at (owner/name), which may be empty;',
  '"minimumWaitMinutes", a whole number.',
  'A sixth may be added: "coordinators", how many there are, a whole number of 1 or more (1 without it).',
  'So may a seventh: "elsewhere", a list of the branches whose work the owner directs in another session, each with',
  '"repository" (owner/name), "branch" (one whole name, never main), "whose", "words" (the owner\'s) and "at" (their time, in UTC)',
].join(' ');
