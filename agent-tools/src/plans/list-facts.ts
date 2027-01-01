/**
 * With which repositories the plans of each repository are read, as statements that a rule can ask for: what its lists say today, and what those on
 * main said.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import type { PlanLists } from './plan-lists.js';
import { PLAN, PLANNING, RDF_TYPE } from './vocabulary.js';

/** The lists of one repository, by the names that stand in them. */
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

type ListsAsTyped = Pick<PlanLists, 'read_with'>;

/** What is read of each repository, today and on main. Main may have had no lists. */
interface ReadLists {
  readonly lists: readonly { readonly repository: string; readonly lists: ListsAsTyped }[];
  readonly main: readonly {
    readonly repository: string;
    readonly lists: ListsAsTyped | undefined;
  }[];
}

const listOf = (repository: string, lists: ListsAsTyped): RepositoryList => ({
  repository,
  readWith: lists.read_with,
});

/** The lists of all that was read. */
export const repositoryLists = ({ lists, main }: ReadLists): RepositoryLists => ({
  today: lists.map((one) => listOf(one.repository, one.lists)),
  onMain: main.flatMap((one) =>
    one.lists === undefined ? [] : [listOf(one.repository, one.lists)],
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
