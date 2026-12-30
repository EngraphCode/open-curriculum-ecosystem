/**
 * The watch, for the time when the Lead Coordinator is idle and no event of its session starts the hook.
 *
 * @remarks
 * The Lead starts it in the background, and its end wakes the Lead. It asks for the same check as the
 * hook, with the same state and the same lock, so the two never make one check twice. A check that was told
 * ends the watch, also where it was only the count of what stands still.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { failureAsError } from '../../core/failure-as-error.js';
import type { Count } from './count.js';
import type { CheckInput, CheckPorts } from './ports.js';
import { runAlignmentCheck } from './run.js';
import { aloneWithState, readState, writeState } from './state-file.js';
import { FOLDER, minimumWaitOf, parseSettings, SETTINGS_FILE } from './settings.js';

/** From one ask to the next. A shorter minimum wait makes it as short. */
const BETWEEN_ASKS_MS = 10 * 60_000;

/** After so many quiet looks in a row the watch ends. */
const QUIET_LOOKS_TO_THE_END = 2;

const processSchema = z.object({ pid: z.number().int(), started: z.string() });

/** One process of this computer. Its start tells it from a later one with the same number. */
export type ProcessMark = Readonly<z.infer<typeof processSchema>>;

/** What the watch takes from the computer, beside what a check takes. */
export interface WatchPorts extends CheckPorts {
  readonly sleep: (milliseconds: number) => Promise<void>;
  /** The process that the watch runs in. */
  readonly self: ProcessMark;
  readonly isRunning: (process: ProcessMark) => boolean;
}

/** How a watch ended. */
export interface WatchEnd {
  /** Whether it watched, or was refused because another one does. */
  readonly watched: boolean;
  readonly message: string;
}

/**
 * Ask for a check again and again, until there is something to tell.
 *
 * @returns The report, or the one line that says why there is none, that all is quiet, or that another
 *   watch runs in this checkout.
 */
export async function watchAlignmentCheck(input: CheckInput, ports: WatchPorts): Promise<WatchEnd> {
  if (!takeWatch(input.checkout, ports)) {
    const holder = readMark(watchFile(input.checkout), ports);
    const which = holder === undefined ? '' : ` (process ${String(holder.pid)})`;
    return {
      watched: false,
      message: `A watch of the goal alignment check runs in this checkout already${which}, so this one ends.\n`,
    };
  }
  try {
    return { watched: true, message: await askUntilTold(input, ports) };
  } finally {
    ports.remove(watchFile(input.checkout));
  }
}

async function askUntilTold(input: CheckInput, ports: WatchPorts): Promise<string> {
  let quietLooks = 0;
  for (;;) {
    const outcome = await runAlignmentCheck(input, ports);
    if (outcome.kind === 'told') {
      return outcome.message;
    }
    quietLooks += outcome.kind === 'quiet' ? 1 : 0;
    if (outcome.kind === 'quiet' && quietLooks >= QUIET_LOOKS_TO_THE_END) {
      return quietEnd(input.checkout, outcome.count, ports);
    }
    const settings = parseSettings(ports.readText(posix.join(input.checkout, SETTINGS_FILE)));
    await ports.sleep(Math.min(BETWEEN_ASKS_MS, minimumWaitOf(settings)));
  }
}

/** What the watch says after its quiet looks, with the last count, which the Lead has then been told. */
function quietEnd(checkout: string, { words, told }: Count, ports: WatchPorts): string {
  const end =
    'The watch of the goal alignment check ends: in two looks in a row nothing moved: no push, no changed pull request, and no commit or edit in a worktree. Start it again when work goes on.\n';
  const kept = rememberTold(checkout, told, ports);
  return kept.ok
    ? `${end}\n${words}`
    : `${end}That the count was told could not be remembered: ${kept.error}\n\n${words}`;
}

/** Remember what the Lead was told, alone with the state: a check of the hook may begin at any moment. */
function rememberTold(
  checkout: string,
  told: Count['told'],
  ports: CheckPorts,
): Result<undefined, string> {
  let kept: Result<undefined, string> = err('a check begins at this very moment');
  const remember = (): void => {
    const state = readState(checkout, ports);
    if (state !== undefined) {
      writeState(checkout, { ...state, standing: told }, ports);
    }
    kept = ok(undefined);
  };
  try {
    aloneWithState(checkout, remember, ports);
  } catch (error) {
    return err(failureAsError(error, 'state').message);
  }
  return kept;
}

/** Take the one place of a watch in this checkout, unless another process that still runs holds it. */
function takeWatch(checkout: string, ports: WatchPorts): boolean {
  const file = watchFile(checkout);
  let taken = false;
  // Where the lock is held, another watch begins at this very moment.
  ports.alone(posix.join(checkout, FOLDER, 'watch-lock'), () => {
    const holder = readMark(file, ports);
    if (holder === undefined || !ports.isRunning(holder)) {
      ports.writeText(file, `${JSON.stringify(ports.self)}\n`);
      taken = true;
    }
  });
  return taken;
}

function readMark(file: string, ports: CheckPorts): ProcessMark | undefined {
  const text = ports.readText(file);
  return text === undefined ? undefined : processSchema.safeParse(parseJsonLine(text)).data;
}

function watchFile(checkout: string): string {
  return posix.join(checkout, FOLDER, 'watch.json');
}
