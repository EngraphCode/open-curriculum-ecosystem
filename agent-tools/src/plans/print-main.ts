/**
 * What today's plans were compared with, in lines for a reader: no plan of main, and no part of
 * one, is left out of the comparison in silence.
 *
 * @packageDocumentation
 */

import type { FileFault } from '@oaknational/graph-ingest/front-matter';

import { inOrder } from './in-order.js';
import type { OnMain } from './main-plans.js';
import { fileOf } from './places.js';
import { LIST_PATH } from './plan-lists.js';
import { onOneLine } from './print.js';
import { PLAN } from './vocabulary.js';

/** The faults that change nothing of what the page is read as. */
const READ_AS_TYPED: ReadonlySet<string> = new Set(['raw-html', 'long-row', 'unclosed-block']);

const isAsTyped = ({ name }: FileFault): boolean => READ_AS_TYPED.has(name);

const said = (what: string, faults: readonly FileFault[]): string =>
  faults.length === 0 ? '' : ` ${what}: ${faults.map(({ message }) => message).join(' ')}`;

/** The titles of the plans of main, by their files. */
const titlesOf = ({ quads, origins }: OnMain['graph']): ReadonlyMap<string, string> =>
  new Map(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}title`)
      .flatMap(({ subject, object }) => {
        const origin = origins.get(subject.value);
        return origin === undefined ? [] : [[fileOf(origin), object.value] as const];
      }),
  );

/** A line for each plan of main that does not have today's form. */
function leftOutLines(graph: OnMain['graph']): readonly string[] {
  const titles = titlesOf(graph);
  const files = [...new Set(graph.leftOut.map(fileOf))].toSorted(inOrder);
  return files.map((file) => {
    const faults = graph.leftOut.filter((fault) => fileOf(fault) === file);
    const title = titles.get(file);
    const named = title === undefined ? file : `${title} (${file})`;
    const notCompared = said(
      'Not compared',
      faults.filter((fault) => !isAsTyped(fault)),
    );
    const asTyped = said('Compared as it was typed', faults.filter(isAsTyped));
    return `on main, ${named} does not have today's form, and is read as far as it goes.${notCompared}${asTyped}`;
  });
}

function linesOf({ repository, commit, hasLists, graph }: OnMain): readonly string[] {
  const lines =
    commit === undefined
      ? ['compared with nothing, since main begins with the commit that is checked out']
      : [
          `compared with main as it stood at ${commit}`,
          ...(hasLists
            ? []
            : [`main has no ${LIST_PATH} there, so today's lists say which of its plans are read`]),
          ...leftOutLines(graph),
        ];
  return lines.map((line) => onOneLine(`${repository}: ${line}`));
}

/** Name the terms that the ontology lacks, for what the program found out and no rule can ask for. */
export const printWithoutTerm = (names: readonly string[]): readonly string[] =>
  names.length === 0
    ? []
    : [
        onOneLine(
          `The ontology has no term yet for what was found out as ${names.toSorted(inOrder).join(', ')}, so no rule can ask for it.`,
        ),
      ];

/** The lines of every repository, in the order of their names. */
export const printMain = (read: readonly OnMain[]): readonly string[] =>
  read.toSorted((a, b) => inOrder(a.repository, b.repository)).flatMap(linesOf);
