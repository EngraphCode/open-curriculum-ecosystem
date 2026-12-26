/**
 * With which repositories the plans of each repository are read, as statements that a rule can ask
 * for: what its list says today, and what the list on main said.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import { PLAN, PLANNING, RDF_TYPE } from './vocabulary.js';

/** The list of one repository, by the names that stand in it. */
export interface RepositoryList {
  readonly repository: string;
  readonly readWith: readonly string[];
}

/** The lists of a run, and those that main held. A repository whose main had no list is not in the second. */
export interface RepositoryLists {
  readonly today: readonly RepositoryList[];
  readonly onMain: readonly RepositoryList[];
}

/** A run over plans of which nobody asks with which others they are read. */
export const NO_LISTS: RepositoryLists = { today: [], onMain: [] };

/** What is read of each repository, today and on main, as far as it says with which others it is read. */
interface ReadLists {
  readonly lists: readonly {
    readonly repository: string;
    readonly lists: { readonly read_with: readonly string[] };
  }[];
  readonly main: readonly {
    readonly repository: string;
    readonly readWith: readonly string[] | undefined;
  }[];
}

/** The lists of all that was read. */
export const repositoryLists = ({ lists, main }: ReadLists): RepositoryLists => ({
  today: lists.map((one) => ({ repository: one.repository, readWith: one.lists.read_with })),
  onMain: main.flatMap(({ repository, readWith }) =>
    readWith === undefined ? [] : [{ repository, readWith }],
  ),
});

/** Say of each list whose it is, and each name in it. A list has one address, today and on main. */
export const listFacts = (lists: readonly RepositoryList[]): readonly Quad[] =>
  lists.flatMap(({ repository, readWith }) => {
    const list = namedNode(`${PLANNING}/repository-list/${repository}`);
    return [
      quad(list, namedNode(RDF_TYPE), namedNode(`${PLAN}RepositoryList`)),
      quad(list, namedNode(`${PLAN}listOf`), literal(repository)),
      ...readWith.map((name) => quad(list, namedNode(`${PLAN}readWith`), literal(name))),
    ];
  });
