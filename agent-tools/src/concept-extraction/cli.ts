/**
 * CLI: prepare a run of concept extraction (`split`), and join what its scanners found (`join`).
 *
 * @packageDocumentation
 */

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { unwrapOrThrow } from '@oaknational/result';

import { buildWorkflows } from './build-workflows.js';
import { writeSplit } from './prepare-run.js';
import { checkCompared, writeJoin, writeSettled } from './run-folder.js';

/** The most characters in one section, where the call names no size. */
const SECTION_SIZE = 8000;
/** The most characters in one file of findings: about fifteen thousand tokens. */
const READ_SIZE = 60_000;

const USAGE = `Usage: pnpm agent-tools:concept-extraction <split|join|settle|check> --out <folder> [options] <file>...

split   Cut the texts named into overlapping sections, and write them into the folder with the
        workflow scripts scan, judge, compare and score. Prints how many there are, the front matter left
        out, and the texts that could not be read or cut. Ends with 1 if there is such a text.
          --size <characters>       The most that a section may hold (default ${SECTION_SIZE}).
join    Join the findings in the scan workflows' journals named, and write them into the folder
        for the readers. Prints the totals, the mark of this join, the scans that are still to be
        done, the kinds that no scan came back for, the scans that did not open their section,
        and the sections in which nothing was found.
          --read-size <characters>  The most that a file of findings may hold (default ${READ_SIZE}).
settle  Put the findings back into the verdicts of the judges in the judge workflow's journal named,
        which give ids alone, and write settled.md into the folder.
check   Name each id in the compare workflow's journal named that no finding has, and each file of
        findings that no comparer came back from. Ends with 1 if there is one of either,
        or no comparison at all. It also lists, as nothingNamedIn, the files whose comparer
        answered and named nothing, and this alone does not make it end with 1.

settle and check refuse a journal whose results are on the findings of another join.

  --out <folder>  The folder of the run, outside the repository.
  --help          Print this usage block and exit 0.

Relative paths start at the folder that the command was called from.

Examples:
  pnpm agent-tools:concept-extraction split --out ../run texts/one.md texts/two.md
  pnpm agent-tools:concept-extraction join --out ../run <workflow folder>/journal.jsonl
`;

function sizeOf(option: string, value: string): number {
  const size = Number(value);
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError(`--${option} must be a whole number of characters from 1, not ${value}`);
  }
  return size;
}

const from = process.env['INIT_CWD'] ?? process.cwd();
const show = (value: unknown): boolean =>
  process.stdout.write(`${JSON.stringify(value, null, 1)}\n`);

const COMMANDS = ['split', 'join', 'settle', 'check'] as const;
type Command = (typeof COMMANDS)[number];

interface Asked {
  readonly command: Command;
  readonly out: string;
  readonly files: readonly string[];
  readonly size: number;
  readonly readSize: number;
}

function readArguments(): Asked | 'help' {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      size: { type: 'string', default: String(SECTION_SIZE) },
      'read-size': { type: 'string', default: String(READ_SIZE) },
      help: { type: 'boolean', default: false },
    },
  });
  const [named, ...files] = positionals;
  const command = COMMANDS.find((one) => one === named);
  if (values.help) {
    return 'help';
  }
  if (command === undefined || values.out === undefined) {
    throw new Error('Name split, join, settle or check, and the folder of the run with --out.');
  }
  if (files.length === 0) {
    throw new Error('Name at least one file.');
  }
  return {
    command,
    out: resolve(from, values.out),
    files: files.map((file) => resolve(from, file)),
    size: sizeOf('size', values.size),
    readSize: sizeOf('read-size', values['read-size']),
  };
}

async function split({ files, out, size }: Asked): Promise<void> {
  const totals = unwrapOrThrow(writeSplit({ paths: files, out, size }));
  for (const { file, source } of await buildWorkflows()) {
    writeFileSync(join(out, file), source);
  }
  show({ folder: out, ...totals });
  process.exitCode = totals.refused.length > 0 ? 1 : 0;
}

function check({ files, out }: Asked): void {
  const totals = unwrapOrThrow(checkCompared({ folder: out, journals: files }));
  show(totals);
  const wrong = totals.unknown.length + totals.notCompared.length;
  process.exitCode = totals.comparers === 0 || wrong > 0 ? 1 : 0;
}

const RUN: Readonly<Record<Command, (asked: Asked) => void | Promise<void>>> = {
  split,
  check,
  join: ({ files, out, readSize }) => {
    show(writeJoin({ folder: out, journals: files, readSize }));
  },
  settle: ({ files, out }) => {
    show(unwrapOrThrow(writeSettled({ folder: out, journals: files })));
  },
};

try {
  const asked = readArguments();
  if (asked === 'help') {
    process.stdout.write(USAGE);
  } else {
    await RUN[asked.command](asked);
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n\n${USAGE}`);
  process.exitCode = 1;
}
