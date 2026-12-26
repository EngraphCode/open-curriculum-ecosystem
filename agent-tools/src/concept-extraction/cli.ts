/**
 * CLI: prepare a run of concept extraction (`split`), and join what its scanners found (`join`).
 *
 * @packageDocumentation
 */

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { buildWorkflows } from './build-workflows.js';
import { writeJoin, writeSettled, writeSplit } from './run-folder.js';

/** Chosen from the scan that src/concept-extraction/README.md describes, "The size of a section". */
const SECTION_SIZE = 8000;
/** The most characters in one file of findings: about fifteen thousand tokens. */
const READ_SIZE = 60_000;

const USAGE = `Usage: pnpm agent-tools:concept-extraction <split|join|settle> --out <folder> [options] <file>...

split   Cut the texts named into overlapping sections, and write them into the folder with the
        workflow scripts scan, judge, compare and score. Prints the arguments that say how many there are.
          --size <characters>       The most that a section may hold (default ${SECTION_SIZE}).
join    Join the findings in the scan workflows' journals named, and write them into the folder
        for the readers. Prints the totals, and the scans that are still to be done.
          --read-size <characters>  The most that a file of findings may hold (default ${READ_SIZE}).
settle  Put the findings back into the verdicts of the judges in the judge workflow's journal named,
        which give ids alone, and write settled.md into the folder.

  --out <folder>  The folder of the run, outside the repository.
  --help          Print this usage block and exit 0.

Relative paths start at the folder that the command was called from.

Examples:
  pnpm agent-tools:concept-extraction split --out ../run texts/one.md texts/two.md
  pnpm agent-tools:concept-extraction join --out ../run <workflow folder>/journal.jsonl
`;

const from = process.env['INIT_CWD'] ?? process.cwd();
const show = (value: unknown): boolean =>
  process.stdout.write(`${JSON.stringify(value, null, 1)}\n`);

interface Asked {
  readonly command: 'split' | 'join' | 'settle';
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
  const [command, ...files] = positionals;
  if (values.help) {
    return 'help';
  }
  if (
    (command !== 'split' && command !== 'join' && command !== 'settle') ||
    values.out === undefined
  ) {
    throw new Error('Name split, join or settle, and the folder of the run with --out.');
  }
  if (files.length === 0) {
    throw new Error('Name at least one file.');
  }
  return {
    command,
    out: resolve(from, values.out),
    files: files.map((file) => resolve(from, file)),
    size: Number(values.size),
    readSize: Number(values['read-size']),
  };
}

async function split({ files, out, size }: Asked): Promise<void> {
  const manifest = writeSplit({ paths: files, out, size });
  if (!manifest.ok) {
    throw manifest.error;
  }
  for (const { file, source } of await buildWorkflows()) {
    writeFileSync(join(out, file), source);
  }
  show({ folder: out, sections: manifest.value.sections.length });
}

try {
  const asked = readArguments();
  if (asked === 'help') {
    process.stdout.write(USAGE);
  } else if (asked.command === 'join') {
    show(writeJoin({ folder: asked.out, journals: asked.files, readSize: asked.readSize }));
  } else if (asked.command === 'settle') {
    show(writeSettled({ folder: asked.out, journals: asked.files }));
  } else {
    await split(asked);
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n\n${USAGE}`);
  process.exitCode = 1;
}
