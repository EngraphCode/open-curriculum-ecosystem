/**
 * Puts what `compare-forms.ts` printed into files: each plan of the base set as Turtle, and the cases of
 * each family with what they make of it.
 *
 * Run: `pnpm exec tsx agent-tools/src/plans/cases/turtle/write-cases.ts <folder> <file of lines>...`
 *
 * @packageDocumentation
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

const line = z.union([
  z.strictObject({ base: z.record(z.string(), z.string()) }),
  z.looseObject({
    name: z.string(),
    family: z.string(),
    outcome: z.string(),
    made: z.unknown().optional(),
  }),
]);

async function write(file: string, text: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}

type Case = Extract<z.output<typeof line>, { readonly name: string }>;

const inOrderOfCases = new Intl.Collator('en', { numeric: true });

/** Write the plans of the base set. */
async function writeBase(folder: string, base: Readonly<Record<string, string>>): Promise<void> {
  for (const [name, turtle] of typeSafeEntries(base)) {
    await write(path.join(folder, 'plans', `${name}.case`), turtle);
  }
}

/** Write the cases of one family, in an order that no run changes. */
async function writeFamily(folder: string, family: string, all: readonly Case[]): Promise<void> {
  const cases = all
    .filter((one) => one.family === family)
    .toSorted((one, other) => inOrderOfCases.compare(one.name, other.name))
    .map(({ name, outcome, made }) => ({ name, outcome, made }));
  const text = `${JSON.stringify({ cases }, undefined, 2)}\n`;
  await write(path.join(folder, 'rules', `${family}.json`), text);
}

async function run([folder = '', ...files]: readonly string[]): Promise<void> {
  const texts = await Promise.all(files.map(async (file) => readFile(file, 'utf8')));
  const lines = texts
    .flatMap((text) => text.split('\n'))
    .filter((typed) => typed !== '')
    .map((typed) => line.parse(JSON.parse(typed)));
  const cases: Case[] = [];
  for (const one of lines) {
    if ('name' in one) {
      cases.push(one);
    } else {
      await writeBase(folder, one.base);
    }
  }
  // The base set itself has no family.
  const families = new Set(cases.map(({ family }) => family).filter((family) => family !== '-'));
  for (const family of families) {
    await writeFamily(folder, family, cases);
  }
}

await run(process.argv.slice(2));
