/**
 * The one form in which rules compare the files and folders that plans name, and what is wrong
 * with a name that cannot have it.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin, PlanText, TypedFile } from '@oaknational/graph-ingest/front-matter';

import type { PlaceFinder } from './find-places.js';
import { keyOf } from './place-key.js';
import { planNotReadAt } from './plan-not-read.js';
import { PLAN, PLANNING, RDF_TYPE } from './vocabulary.js';

/** The fields whose value is a file that is run. */
const RUN: ReadonlySet<string> = new Set([`${PLAN}runs`, `${PLAN}script`]);
/** The fields whose value is a file or a folder. */
const PLACES: ReadonlySet<string> = new Set([...RUN, `${PLAN}path`, `${PLAN}writes`]);

const REPOSITORY = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;
/** What stands for other names in a pattern, and the stroke that Windows has for `/`. */
const PATTERN = /[*?\\]/u;
/** What leads to a heading or a line of a file. */
const INSIDE = /[#:]/u;
const PERCENT_CODE = /%[0-9A-Fa-f]{2}/u;
/** What a pattern may hold, and the name of a file may too. Square brackets are plain characters in a name. */
const BRACE = /[{}]/u;
/** Characters that nobody sees, and white space that is no plain space. */
const UNSEEN = /[\p{Default_Ignorable_Code_Point}\p{C}\p{Zl}\p{Zp}\u2800]|(?! )\p{Zs}/u;

/** Say what a text has in it that nobody sees, as the end of a sentence. */
function unseenIn(text: string, names: readonly string[]): string | undefined {
  const code = UNSEEN.exec(text)?.[0].codePointAt(0);
  if (code !== undefined) {
    const name = code.toString(16).toUpperCase().padStart(4, '0');
    return `holds the character U+${name}, which nobody sees. Take it out, or type the path again`;
  }
  return names.some((name) => name !== name.trim())
    ? 'has a space where a name in it starts or ends. Take the space out'
    : undefined;
}

/** Say why the names in a path lead to no file and no folder, as the end of a sentence with its cure. */
function faultOfNames(repository: string, names: readonly string[]): string | undefined {
  if (!REPOSITORY.test(repository)) {
    return 'does not start with the name of a repository. Write the repository, `/`, and the path from there';
  }
  if (names.length === 0) {
    return 'names a repository and nothing in it. Add the path of the file or the folder';
  }
  return names.some((name) => ['', '.', '..'].includes(name))
    ? 'goes up, stays in place, or has two slashes together. Give the path as it is from the root of the repository'
    : undefined;
}

/** Say why a text can name no file and no folder, as the end of a sentence with its cure. */
function faultOfText(text: string): string | undefined {
  const [repository = '', ...rest] = text.split('/');
  const names = rest.at(-1) === '' ? rest.slice(0, -1) : rest;
  const unseen = unseenIn(text, [repository, ...names]);
  if (unseen !== undefined) {
    return unseen;
  }
  if (PATTERN.test(text)) {
    return 'holds `*`, `?` or a back stroke, so it is a pattern or no path. Name each file, or their folder, with `/` between the names';
  }
  if (PERCENT_CODE.test(text)) {
    return 'holds a percent code, which stands for another character. Type that character';
  }
  const inside = INSIDE.test(text)
    ? 'holds `#` or `:`, which leads to a place in a file. Name the whole file, and nothing after its name'
    : undefined;
  return faultOfNames(repository, names) ?? inside;
}

/** The folder of a file, ended by `/`, or nothing where it is in none. */
const folderOf = (file: string): string => file.slice(0, file.lastIndexOf('/') + 1);

/** Each folder in which a run found the plans of a repository, as the key of its place. A plan that lies elsewhere tells of none. */
export const foldersOfPlans = (
  plans: readonly Pick<PlanText, 'repository' | 'path' | 'pathInGraph'>[],
): readonly string[] => [
  ...new Set(
    plans
      .map(({ repository, path, pathInGraph = path }) => ({
        folder: `${repository}/${folderOf(path)}`,
        below: folderOf(pathInGraph),
      }))
      .filter(({ folder, below }) => folder.endsWith(`/${below}`))
      .map(({ folder, below }) => keyOf(folder.slice(0, folder.length - below.length))),
  ),
];

/**
 * Give the name under which a place is there: the one it has, or the same with the slash that a
 * folder ends in, or with another Unicode spelling.
 */
async function foundAs(text: string, places: PlaceFinder): Promise<string | undefined> {
  const names = [text, text.normalize('NFC'), text.normalize('NFD')];
  const folders = text.endsWith('/') ? [] : names.map((name) => `${name}/`);
  for (const name of new Set([...names, ...folders])) {
    if (await places.isThere(name)) {
      return name;
    }
  }
  return undefined;
}

/** One name of a place, and what is found out about it. */
interface Named {
  readonly text: string;
  /** The name under which it is there. */
  readonly found: string | undefined;
  /** What is wrong with the name, whatever field it stands in. */
  readonly fault: string | undefined;
}

async function lookAt(text: string, places: PlaceFinder): Promise<Named> {
  const found = await foundAs(text, places);
  const isLookedFor = places.repositories.some((repository) => text.startsWith(`${repository}/`));
  const brace =
    found === undefined && isLookedFor && BRACE.test(text)
      ? 'holds braces, and there is nothing of that name, so it is a pattern. Name each file, or their folder'
      : undefined;
  return { text, found, fault: faultOfText(text) ?? brace };
}

/** Say what is wrong with a name in the field that it stands in. */
function faultIn(field: string, { text, found, fault }: Named): string | undefined {
  const isFolder = (found ?? text).endsWith('/');
  return fault === undefined && isFolder && RUN.has(field)
    ? 'is a folder, and what is run is a file. Name the file'
    : fault;
}

const factOf = (subject: string, property: string, value: string): Quad =>
  quad(namedNode(subject), namedNode(`${PLAN}${property}`), literal(value));

const typeOf = (subject: string, name: string): Quad =>
  quad(namedNode(subject), namedNode(RDF_TYPE), namedNode(`${PLAN}${name}`));

/** What the places that plans name are read with. */
export interface PlaceReading {
  readonly places: PlaceFinder;
  /** What each file gives, from which the line of a fault is told. */
  readonly typed: readonly TypedFile[];
  /** The file of every plan and of every part of one. */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
  /** The word that a plan has for a property. */
  readonly words: ReadonlyMap<string, string>;
  /** The file of each proof on main, so that a rule can tell whether it is there still. */
  readonly ranOnMain: readonly string[];
}

/** Every statement that names a place, by the name, with the names that stand in none. */
function namesIn(
  quads: readonly Quad[],
  more: readonly string[],
): ReadonlyMap<string, readonly Quad[]> {
  const names = new Map<string, Quad[]>(more.map((text) => [text, []]));
  for (const one of quads.filter(({ predicate }) => PLACES.has(predicate.value))) {
    const text = one.object.value;
    names.set(text, [...(names.get(text) ?? []), one]);
  }
  return names;
}

/** The plan, record or thing whose own file each path is, by the key of the path from the top of its repository. */
function ownersIn(
  quads: readonly Quad[],
  origins: PlaceReading['origins'],
): ReadonlyMap<string, string> {
  return new Map(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
      .flatMap(({ subject }) => {
        const origin = origins.get(subject.value);
        return origin === undefined
          ? []
          : [[keyOf(`${origin.repository}/${origin.path}`), subject.value] as const];
      }),
  );
}

/** Open a message with where a place is named, as far as its file tells. */
function whereIn({ subject, predicate, object }: Quad, reading: PlaceReading): string {
  const origin = reading.origins.get(subject.value);
  const file = reading.typed.find(
    ({ repository, path }) => repository === origin?.repository && path === origin.path,
  );
  const word = reading.words.get(predicate.value);
  const values = file?.values.filter(({ key, value }) => key === word && value === object.value);
  const lines = [...new Set(values?.map(({ line }) => line))];
  if (lines.length === 0) {
    return '';
  }
  return `${lines.length === 1 ? 'Line' : 'Lines'} ${lines.join(' and ')}: `;
}

/**
 * Say of each file and folder that a plan names the form in which it is compared with others, the
 * name under which it is there, which for a folder ends in its slash, and the plan whose own file it
 * is; and of each plan or part that names one wrongly, what is wrong, on which line, and what to write.
 */
export async function placeFacts(
  quads: readonly Quad[],
  reading: PlaceReading,
): Promise<readonly Quad[]> {
  const facts: Quad[] = [];
  const owners = ownersIn(quads, reading.origins);
  for (const [index, [text, statements]] of [...namesIn(quads, reading.ranOnMain)].entries()) {
    const place = `${PLANNING}/place/${String(index + 1)}`;
    const named = await lookAt(text, reading.places);
    const owner = owners.get(keyOf(text));
    facts.push(
      typeOf(place, 'Place'),
      factOf(place, 'placeName', text),
      factOf(place, 'placeKey', keyOf(text)),
      ...(named.found === undefined ? [] : [factOf(place, 'foundAs', named.found)]),
      ...(owner === undefined
        ? []
        : [quad(namedNode(place), namedNode(`${PLAN}fileOf`), namedNode(owner))]),
      ...(await planNotReadAt(place, named.found ?? text, reading)),
    );
    for (const [turn, statement] of statements.entries()) {
      const fault = faultIn(statement.predicate.value, named);
      if (fault !== undefined) {
        const node = `${place}/fault/${String(turn + 1)}`;
        facts.push(
          typeOf(node, 'PlaceFault'),
          quad(namedNode(node), namedNode(`${PLAN}faultOf`), statement.subject),
          quad(namedNode(node), namedNode(`${PLAN}faultIn`), namedNode(place)),
          factOf(node, 'placeFault', `${whereIn(statement, reading)}\`${text}\` ${fault}.`),
        );
      }
    }
  }
  return facts;
}
