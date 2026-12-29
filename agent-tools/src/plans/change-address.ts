/**
 * Another start for the address of every term, wherever it stands.
 *
 * The address is a placeholder that names no project. The code has it from one constant, but Turtle,
 * SPARQL and JSON cannot import one, so a command writes it into each file, and can change it back.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, mapErr, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { escapeRegExp } from '../core/escape-reg-exp.js';
import { couldNotRun, type CommandResult, type CouldNotRunError } from './command-result.js';
import { readOne, type PlanFileSystem, type TextFile } from './file-system.js';
import { onOneLine } from './print.js';
import { stampOntology } from './stamp-command.js';
import type { Mint } from './uuid-v7.js';
import { ADDRESS, VERSION_BASE } from './vocabulary.js';
import { writeOne, type PlanWriter } from './write-file.js';

/** Which start of an address takes the place of which. */
export interface AddressChange {
  /** The start that the program holds. */
  readonly held: string;
  /** The new start. */
  readonly to: string;
  /** The old start, where it is another than the one that is held. The new one may then stand beside it. */
  readonly was: string | undefined;
}

/** The ways in which a dot is written: as it is, and as a pattern escapes it, also inside a string. */
const DOTS = ['.', '[.]', String.raw`\.`, String.raw`\\.`] as const;

const ANY_DOT = `(?:${DOTS.map(escapeRegExp).join('|')})`;

const FIRST_DOT = new RegExp(ANY_DOT, 'u');

/** An address that says the same in a text and, but for its dots, in a pattern. */
const PLAIN = /^https:\/\/(?=[^/]*\.)[\w.-]+\/(?:[\w.~-]+\/)*$/u;

/** This start of an address, in any spelling of its dots. */
const spelled = (address: string): string => address.replaceAll('.', () => ANY_DOT);

/** Finds both starts. Where one begins with the other, the longer is seen first. */
function finder(from: string, to: string): RegExp {
  const both = [`(?<to>${spelled(to)})`, `(?<from>${spelled(from)})`];
  return new RegExp((from.length > to.length ? both.toReversed() : both).join('|'), 'gu');
}

/** What is wrong with an address that was given, if anything. */
const faultOf = (address: string): CouldNotRunError | undefined =>
  PLAIN.test(address)
    ? undefined
    : {
        name: 'bad-address',
        message: `"${address}" cannot be the start of the terms. It begins with https:// and ends with /, has a dot in the name of its host, and holds only letters without accents, digits and the signs . - _ ~ and /.`,
      };

/** Put the new start in the place of each old one, with every dot spelled as the first was there. */
const withNew = (text: string, find: RegExp, to: string): string =>
  text.replaceAll(find, (found) => {
    const dot = FIRST_DOT.exec(found)?.[0] ?? '.';
    return to.replaceAll('.', () => dot);
  });

/** Whether the start that the finder calls `to` stands in a text. */
const hasNew = (text: string, find: RegExp): boolean =>
  [...text.matchAll(find)].some(({ groups }) => groups?.to !== undefined);

/**
 * Give each file in which the old start stands, with the new one in its place, or say why nothing
 * may be changed.
 */
export function changeAddress(
  files: readonly TextFile[],
  { held, to, was }: AddressChange,
): Result<readonly TextFile[], CouldNotRunError> {
  const from = was ?? held;
  const fault = faultOf(to) ?? faultOf(from);
  if (fault !== undefined) {
    return err(fault);
  }
  const find = finder(from, to);
  const inUse = files.find(({ text }) => hasNew(text, find));
  if (inUse !== undefined && was === undefined) {
    return err({
      name: 'address-in-use',
      message: `${to} stands in ${inUse.path} already, so the terms could not be told from it later. Give another address. Where it stands there from an earlier change, name the old one with --address-was.`,
    });
  }
  const changed = files.flatMap((file) => {
    const text = withNew(file.text, find, to);
    return text === file.text ? [] : [{ path: file.path, text }];
  });
  return changed.length === 0 && inUse === undefined
    ? err({
        name: 'address-not-found',
        message: `${from} stands in no file, so nothing was changed. Run \`pnpm agent-tools:build\` if the address was changed since the last build, or name the old one with --address-was.`,
      })
    : ok(changed);
}

/** Where the address stands, from the root of the repository. */
const FOLDERS = ['.agent/ontologies/', 'agent-tools/'] as const;

/** Read each file of those folders that git tracks. */
async function trackedFiles(
  cwd: string,
  fileSystem: PlanFileSystem,
  runGit: GitRunner,
): Promise<Result<readonly TextFile[], CouldNotRunError>> {
  const listed = mapErr(runGit(['ls-files', '-z', '--cached'], cwd), (cause): CouldNotRunError => ({
    name: 'no-list-of-files',
    message: `git does not list the files of ${cwd}. Run \`git status\` there, and mend what it says.`,
    cause,
  }));
  if (!listed.ok) {
    return listed;
  }
  const files: TextFile[] = [];
  // Git names a file more than once while a merge of it is not settled.
  for (const name of new Set(listed.value.split('\0'))) {
    if (FOLDERS.some((folder) => name.startsWith(folder))) {
      const file = await readOne(fileSystem, cwd, name);
      if (!file.ok) {
        const { error } = file;
        return error.name === 'missing-file'
          ? err({
              ...error,
              message: `${error.message} Put it back, or stage its deletion, and run again.`,
            })
          : file;
      }
      files.push(file.value);
    }
  }
  return ok(files);
}

/** What a change of the address is run with. */
export interface AddressCommandInput {
  /** The repository's root. */
  readonly cwd: string;
  readonly fileSystem: PlanWriter;
  readonly runGit: GitRunner;
  readonly mint: Mint;
}

/** Change the address in every file, name each of them, and write the new version of the ontology. */
export async function runAddressChange(
  asked: Pick<AddressChange, 'to' | 'was'>,
  { cwd, fileSystem, runGit, mint }: AddressCommandInput,
): Promise<CommandResult> {
  const files = await trackedFiles(cwd, fileSystem, runGit);
  const changed = files.ok ? changeAddress(files.value, { held: ADDRESS, ...asked }) : files;
  if (!changed.ok) {
    return couldNotRun(changed.error);
  }
  for (const { path: file, text } of changed.value) {
    const put = await writeOne(fileSystem, path.join(cwd, file), text);
    if (!put.ok) {
      return couldNotRun({
        ...put.error,
        message: `${file}: ${put.error.message} Files before it may be changed. Mend the cause, and run the same again with --address-was ${asked.was ?? ADDRESS}`,
      });
    }
  }
  // The constants of this run still hold the old start.
  const versionBase = `${asked.to}${VERSION_BASE.slice(ADDRESS.length)}`;
  const stamped = await stampOntology(cwd, fileSystem, mint, versionBase);
  const named = changed.value.map(({ path: file }) => onOneLine(`- ${file}`));
  const output = [`Changed the address in ${String(named.length)} files`, ...named];
  return { ...stamped, output: [...output, ...stamped.output] };
}
