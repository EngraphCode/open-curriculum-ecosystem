/**
 * The `presence` command: it says whether the human engineer is here, or records what they said.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

import { type CommandRun } from '../core/terminal-output.js';
import { decidePresence, type PresenceAnswer, type PresenceReadings } from './decide-presence.js';

/** The call, the computer's readings, and the way to record what they said. */
export interface PresenceCommandInput {
  readonly argv: readonly string[];
  readonly readings: PresenceReadings;
  /** Record that they said "I'm away" (`true`), or that they are back (`false`). */
  readonly recordSaidAway: (saidAway: boolean) => Result<void, Error>;
  readonly playSound: () => Result<string, Error>;
}

/**
 * The exit code of each answer, so that a caller needs to read no text. None is 1, which is how Node
 * ends when it fails: a caller must not take a crash for an answer.
 */
const EXIT_CODES: Readonly<Record<PresenceAnswer, number>> = { here: 0, away: 10, unknown: 11 };
const NO_ANSWER = 2;

const USAGE = [
  'Usage: presence           print here, away or unknown, and on the next line the reason',
  '       presence away      record that the human engineer said they are away',
  '       presence back      forget that, and go back to measuring',
  '       presence sound     play a short sound if they are here, and nothing if not',
  '       presence --help    print this',
  'Exit codes: 0 here, 10 away, 11 unknown; anything else is no answer.',
  'After away and back: 0 when it was recorded, 2 when it was not.',
  'After sound: 0 when it played or they are not here, 2 when it should have played and did not.',
  'Example: pnpm --silent agent-tools:presence',
];

/** Run the command. */
export function runPresence(input: PresenceCommandInput): CommandRun {
  const { argv, readings } = input;
  if (argv.length > 1) {
    return wrongCall(argv);
  }
  const [word] = argv;
  switch (word) {
    case undefined:
      return answer(readings);
    case 'away':
    case 'back':
      return record(word, input);
    case 'sound':
      return sound(input);
    case '--help':
      return { exitCode: 0, output: USAGE, errors: [] };
    default:
      return wrongCall(argv);
  }
}

function answer(readings: PresenceReadings): CommandRun {
  const presence = decidePresence(readings);
  return {
    exitCode: EXIT_CODES[presence.answer],
    output: [presence.answer, presence.reason],
    errors: [],
  };
}

function record(
  word: 'away' | 'back',
  { recordSaidAway }: Pick<PresenceCommandInput, 'recordSaidAway'>,
): CommandRun {
  const recorded = recordSaidAway(word === 'away');
  if (!recorded.ok) {
    return { exitCode: NO_ANSWER, output: [], errors: [`Not recorded: ${recorded.error.message}`] };
  }
  const said =
    word === 'away' ? 'Recorded: away, until `presence back`.' : 'Recorded: back to measuring.';
  return { exitCode: 0, output: [said], errors: [] };
}

function sound({
  readings,
  playSound,
}: Pick<PresenceCommandInput, 'readings' | 'playSound'>): CommandRun {
  const played = decidePresence(readings).answer === 'here' ? playSound() : undefined;
  return played?.ok === false
    ? { exitCode: NO_ANSWER, output: [], errors: [`Not played: ${played.error.message}`] }
    : { exitCode: 0, output: [], errors: [] };
}

function wrongCall(argv: readonly string[]): CommandRun {
  const error = `presence takes away, back, sound or nothing, not: ${argv.join(' ')}`;
  return { exitCode: NO_ANSWER, output: [], errors: [error, ...USAGE] };
}
