#!/usr/bin/env node
/**
 * Two proofs that a test task cannot hold, for a built element that does the
 * arithmetic of a binary tree kept in a row: its speed beside the
 * expressions a caller would write by hand, and its answers over every index there is. Run
 * on demand from the repository root. It reports, and no gate runs it.
 *
 * Every run opens with a line that names its command, its commit and, for a
 * timing, its machine with that machine's systematic uncertainty, which the run
 * must be given. A third command sets two saved timing runs side by side, and
 * refuses two whose machines differ.
 *
 * The element is given by the path of its built file, so this tool imports no
 * part of the foundations. It copies and runs that file, so it takes none from
 * outside their folder.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

import type { Result } from '@oaknational/result';
import { assertPathWithinBase } from '@oaknational/safe-path';
import { typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

import { writeErrorLine, writeLine } from '../core/terminal-output.js';
import { ARMS, judge, orderOfRound } from './judgement.js';
import type { Arm, Judgement, JudgementTerms } from './judgement.js';
import {
  plantedCalls,
  plantedLineOf,
  SUBJECTS,
  timingProgram,
  WHOLE_DOMAIN_PROGRAM,
} from './programs.js';
import type { Subject } from './programs.js';
import { readRun } from './read-run.js';
import { batchRecord, compareRuns, timingTermsOf } from './runs.js';
import type { Run } from './runs.js';
import { header, machineOf } from './run-header.js';

const USAGE = [
  'Usage: foundations-proof timing --element <built file> --machine <name> --uncertainty <fraction> [--processes 30]',
  '       foundations-proof whole-domain --element <built file>',
  '       foundations-proof compare <saved timing run> <saved timing run>',
].join('\n');

/** The one folder an element is taken from, whose files this tool copies and runs. */
const FOUNDATIONS_FOLDER = 'packages/foundations';

/** Each way Node is run: with recompilation held to the main thread, and as it comes. */
const NODE_MODES = [
  { name: 'one thread compiles', flags: ['--no-concurrent-recompilation'] },
  { name: 'node as it comes', flags: [] },
] as const;

const TimingFigure = z.object({ nanosecondsPerCall: z.number().positive() });
const DomainFigure = z.object({ checked: z.number(), wrong: z.number() });

/** Write a program beside its own copy of the element, and answer its path. */
function place(element: string, folder: string, program: string): string {
  mkdirSync(folder, { recursive: true });
  copyFileSync(element, path.join(folder, 'element.js'));
  const file = path.join(folder, 'program.js');
  writeFileSync(path.join(folder, 'package.json'), '{"type":"module"}');
  writeFileSync(file, program);
  return file;
}

/** Run a program in a process of its own, with no environment, and read what it prints. */
function figureOf(file: string, flags: readonly string[]): unknown {
  const child = spawnSync(process.execPath, [...flags, file], { encoding: 'utf8', env: {} });
  if (child.status !== 0) {
    throw new Error(`${file} ended with ${String(child.status)}: ${child.stderr}`);
  }
  return JSON.parse(child.stdout);
}

function runBatch(
  folder: string,
  flags: readonly string[],
  processes: number,
  terms: JudgementTerms,
): Judgement {
  const times: Record<Arm, number[]> = {
    element: [],
    'element-copy': [],
    'by-hand': [],
    'by-hand-copy': [],
    planted: [],
  };
  for (let round = 0; round < processes; round += 1) {
    for (const arm of orderOfRound(round)) {
      const figure = TimingFigure.parse(figureOf(path.join(folder, arm, 'program.js'), flags));
      times[arm].push(figure.nanosecondsPerCall);
    }
  }
  writeLine(JSON.stringify({ times }));
  return judge(times, terms);
}

function placeArms(element: string, folder: string, subject: Subject, planted: number): void {
  for (const arm of ARMS) {
    place(element, path.join(folder, arm), timingProgram(subject, arm, planted));
  }
}

/** Time every subject in every mode, with the control planted at twice the machine's limit. */
function runTiming(element: string, root: string, processes: number, limit: number): void {
  const planted = plantedCalls(limit);
  const terms = { limit, plantedLine: plantedLineOf(planted) };
  for (const mode of NODE_MODES) {
    for (const subject of typeSafeKeys(SUBJECTS)) {
      const folder = path.join(root, mode.name.replaceAll(' ', '-'), subject);
      placeArms(element, folder, subject, planted);
      const judgement = runBatch(folder, mode.flags, processes, terms);
      writeLine(JSON.stringify(batchRecord(subject, mode.name, processes, judgement)));
    }
  }
}

function runWholeDomain(element: string, root: string): void {
  const figure = DomainFigure.parse(figureOf(place(element, root, WHOLE_DOMAIN_PROGRAM), []));
  writeLine(JSON.stringify(figure));
  if (figure.wrong > 0) {
    process.exitCode = 1;
  }
}

/** Write a refusal, and end the run with its code. */
function refuse(message: string, code: number): void {
  writeErrorLine(message);
  process.exitCode = code;
}

/** Read a saved timing run, from the repository's root. */
function readSaved(repositoryRoot: string, file: string): Result<Run, string> {
  return readRun(readFileSync(path.resolve(repositoryRoot, file), 'utf8'));
}

/** Two saved runs side by side, or the first refusal of either. */
function compareSaved(first: Result<Run, string>, second: Result<Run, string>) {
  if (!first.ok) {
    return first;
  }
  return second.ok ? compareRuns(first.value, second.value) : second;
}

/** Set two saved timing runs side by side, or say why they cannot be. */
function runCompare(repositoryRoot: string, files: readonly string[]): void {
  const [firstFile, secondFile, ...extra] = files;
  if (firstFile === undefined || secondFile === undefined || extra.length > 0) {
    refuse(USAGE, 2);
    return;
  }
  const compared = compareSaved(
    readSaved(repositoryRoot, firstFile),
    readSaved(repositoryRoot, secondFile),
  );
  if (!compared.ok) {
    refuse(compared.error, 1);
    return;
  }
  const { first, second, paired, onlyInFirst, onlyInSecond } = compared.value;
  writeLine(JSON.stringify({ first: { file: firstFile, ...first } }));
  writeLine(JSON.stringify({ second: { file: secondFile, ...second } }));
  for (const batch of paired) {
    writeLine(JSON.stringify(batch));
  }
  for (const batch of onlyInFirst) {
    writeLine(JSON.stringify({ onlyInFirst: batch }));
  }
  for (const batch of onlyInSecond) {
    writeLine(JSON.stringify({ onlyInSecond: batch }));
  }
}

/** What the command line gives a proof. */
interface Given {
  readonly element: string | undefined;
  readonly processes: string | undefined;
  readonly machine: string | undefined;
  readonly uncertainty: string | undefined;
}

/** The element's built file, which must lie in the foundations' folder. */
function elementAt(repositoryRoot: string, element: string): string {
  return assertPathWithinBase(
    path.resolve(repositoryRoot, element),
    path.join(repositoryRoot, FOUNDATIONS_FOLDER),
  );
}

/** Time the element, once the run's terms are read: nothing is timed before they are. */
function startTiming(repositoryRoot: string, element: string, given: Given): void {
  const terms = timingTermsOf(given);
  if (!terms.ok) {
    refuse(`${terms.error}\n${USAGE}`, 2);
    return;
  }
  const built = elementAt(repositoryRoot, element);
  const root = mkdtempSync(path.join(tmpdir(), 'foundations-proof-'));
  writeLine(header(repositoryRoot, machineOf(terms.value.machine, terms.value.uncertainty)));
  writeLine(JSON.stringify({ root }));
  runTiming(built, root, terms.value.processes, terms.value.uncertainty);
}

/** Run a proof of the element the command line names. */
function startProof(repositoryRoot: string, command: string | undefined, given: Given): void {
  if (given.element === undefined || (command !== 'timing' && command !== 'whole-domain')) {
    refuse(USAGE, 2);
    return;
  }
  if (command === 'timing') {
    startTiming(repositoryRoot, given.element, given);
    return;
  }
  const built = elementAt(repositoryRoot, given.element);
  writeLine(header(repositoryRoot, undefined));
  runWholeDomain(built, mkdtempSync(path.join(tmpdir(), 'foundations-proof-')));
}

function main(): void {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      element: { type: 'string' },
      processes: { type: 'string' },
      machine: { type: 'string' },
      uncertainty: { type: 'string' },
    },
  });
  const [command, ...rest] = positionals;
  if (command === 'compare') {
    runCompare(process.cwd(), rest);
    return;
  }
  startProof(process.cwd(), command, {
    element: values.element,
    processes: values.processes,
    machine: values.machine,
    uncertainty: values.uncertainty,
  });
}

main();
