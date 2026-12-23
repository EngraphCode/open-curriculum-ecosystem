/**
 * The list of themes against the page of impact areas, which is its home.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { err, ok, type Result } from '@oaknational/result';

import {
  couldNotRun,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { readOne } from './file-system.js';
import { THEMES_PATH } from './read-ontology.js';
import { RDF_TYPE, RDFS_LABEL } from './vocabulary.js';

const PAGE = '.agent/plans/impact-areas.md';

const SKOS = 'http://www.w3.org/2004/02/skos/core#';

/** A row of the page's table: the area in backticks, and what it covers. */
const AREA_ROW = /^\|\s*`([^`]+)`\s*\|(.*)\|\s*$/u;

/** An impact area, as the page or the list has it. */
interface Area {
  readonly name: string;
  readonly wording: string;
}

/** The line under the head of a table, after which each line that starts with `|` is a row. */
const UNDER_HEAD = /^\|(?:\s*:?-+:?\s*\|)+$/u;

/**
 * Every area of the page. A row of the table that names none is refused, and not passed over.
 * A row that does not start with `|`, which Markdown accepts, is passed over.
 */
function areasOfPage(text: string): Result<readonly Area[], CouldNotRunError> {
  const lines = text.split('\n').map((line) => line.trim());
  const head = lines.findIndex((line) => UNDER_HEAD.test(line));
  const areas: Area[] = [];
  for (const row of head === -1
    ? []
    : lines.slice(head + 1).filter((line) => line.startsWith('|'))) {
    const [, name, wording] = AREA_ROW.exec(row) ?? [];
    if (name === undefined || wording === undefined) {
      const wanted = 'is no impact area: that is its name in backticks, and what it covers';
      return err({ name: 'bad-area', message: `${PAGE}: the row "${row}" ${wanted}.` });
    }
    areas.push({ name, wording: wording.trim() });
  }
  return ok(areas);
}

/** What the list says of a theme by one property, or `otherwise` where it says nothing. */
function textsOf(
  quads: readonly Quad[],
  theme: string,
  property: string,
  otherwise: string,
): readonly string[] {
  const texts = quads
    .filter(({ subject, predicate }) => subject.value === theme && predicate.value === property)
    .map(({ object }) => (object.termType === 'Literal' ? object.value : otherwise));
  return texts.length === 0 ? [otherwise] : texts;
}

/** Every theme of the list. One with no label goes by its address, which no area has. */
function areasOfList(text: string): Result<readonly Area[], CouldNotRunError> {
  const parsed = parseTurtle(text);
  if (!parsed.ok) {
    const { error } = parsed;
    const why = error.kind === 'turtle-syntax' ? error.message : error.kind;
    return err({ name: 'bad-turtle', message: `${THEMES_PATH}: ${why}` });
  }
  const quads = [...parsed.value.dataset];
  const themes = quads
    .filter(
      ({ predicate, object }) =>
        predicate.value === RDF_TYPE &&
        object.termType === 'NamedNode' &&
        object.value === `${SKOS}Concept`,
    )
    .map(({ subject }) => subject.value);
  return ok(
    themes.flatMap((theme) =>
      textsOf(quads, theme, RDFS_LABEL, theme).flatMap((name) =>
        textsOf(quads, theme, `${SKOS}definition`, '').map((wording) => ({ name, wording })),
      ),
    ),
  );
}

/** Every wording that one side has for a name, in an order that does not hang on the file's. */
function wordingsOf(areas: readonly Area[], name: string): string {
  const wordings = areas.filter((area) => area.name === name).map(({ wording }) => `"${wording}"`);
  return wordings.length === 0
    ? 'nothing'
    : wordings.toSorted((a, b) => (a < b ? -1 : 1)).join(' and ');
}

/** One line for each name that the two do not have with the same wording. */
function differencesOf(page: readonly Area[], list: readonly Area[]): readonly string[] {
  const names = new Set([...page, ...list].map(({ name }) => name));
  return [...names].flatMap((name) => {
    const onPage = wordingsOf(page, name);
    const inList = wordingsOf(list, name);
    return onPage === inList
      ? []
      : [`  ${name}: the page says ${onPage}, and the list says ${inList}.`];
  });
}

/** With no area on one side there is nothing to compare, and two empty sides would agree. */
function noAreaIn(file: string): CouldNotRunError {
  return {
    name: 'no-area',
    message: `No impact area is found in ${file}, so nothing was compared.`,
  };
}

function compare(page: readonly Area[], list: readonly Area[]): CommandResult {
  const differences = differencesOf(page, list);
  return differences.length === 0
    ? { exitCode: 0, output: [`themes: OK (${String(page.length)} as on the page).`], errors: [] }
    : {
        exitCode: 1,
        output: [],
        errors: [
          `themes: ${THEMES_PATH} is not ${PAGE}, by name and wording. The page is the home: change it first, and then the list, word for word.`,
          ...differences,
        ],
      };
}

/** Compare the list of themes with the page, in the repository at `cwd`. Their order may differ. */
export async function checkThemes({ cwd, fileSystem }: CommandInput): Promise<CommandResult> {
  const page = await readOne(fileSystem, cwd, PAGE);
  if (!page.ok) {
    return couldNotRun(page.error);
  }
  const list = await readOne(fileSystem, cwd, THEMES_PATH);
  if (!list.ok) {
    return couldNotRun(list.error);
  }
  const areas = areasOfPage(page.value.text);
  if (!areas.ok) {
    return couldNotRun(areas.error);
  }
  const themes = areasOfList(list.value.text);
  if (!themes.ok) {
    return couldNotRun(themes.error);
  }
  if (areas.value.length === 0) {
    return couldNotRun(noAreaIn(PAGE));
  }
  return themes.value.length === 0
    ? couldNotRun(noAreaIn(THEMES_PATH))
    : compare(areas.value, themes.value);
}
