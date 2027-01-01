/**
 * A new plan, from the template of its level: the same structure, with ids of its own, and with
 * nothing of the example in it.
 *
 * @packageDocumentation
 */

import {
  blocksOf,
  isOfType,
  textOfBlocks,
  withoutComments,
  type Block,
  type Statement,
} from '../reference/turtle-blocks.js';
import { newId, type Mint } from '../uuid-v7.js';
import type { Level } from './levels.js';
import { takeOut, type TakenOut } from './take-out.js';

/** A new plan, and what its author has to put into it. */
export interface StartedPlan {
  readonly text: string;
  readonly taken: readonly TakenOut[];
}

const TEXTS: ReadonlySet<string> = new Set(['p:text', 'p:title', 'p:who', 'p:question']);

/** An id as a link of a plan has it. One of a version has a letter before the colon. */
const LINK = /(?<![a-z]):[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gu;

/** A statement as it stands in a plan that was just started. */
function atTheStart(statement: Statement, { state }: Level): Statement {
  const { predicate } = statement;
  const saying = (value: string): Statement => ({
    predicate,
    lines: [`  ${predicate} ${value} ;`],
  });
  if (TEXTS.has(predicate)) {
    return saying('""');
  }
  if (predicate === 'p:hasVersion') {
    return saying('v:new');
  }
  return predicate === 'p:state' && state !== undefined ? saying(`p:${state}`) : statement;
}

/** Give each thing of the plan a new id, the same one wherever the text names it. */
function withNewIds(text: string, blocks: readonly Block[], mint: Mint): string {
  const ids = new Map(blocks.map(({ subject }) => [subject, `:${newId(mint)}`]));
  return text.replaceAll(LINK, (link) => ids.get(link) ?? link);
}

/** Start a plan of a level from the text of its template. */
export function startPlan(template: string, level: Level, mint: Mint): StartedPlan {
  const [prefixes, ...blocks] = blocksOf(withoutComments(template));
  const plan = blocks.find((block) => isOfType(block, level.type))?.subject ?? '';
  const left = takeOut(blocks, plan);
  const started = left.blocks.map(({ subject, statements }) => ({
    subject,
    statements: statements.map((statement) => atTheStart(statement, level)),
  }));
  const top =
    prefixes === undefined
      ? []
      : [prefixes.subject, ...prefixes.statements.flatMap(({ lines }) => lines)];
  const text = `${top.join('\n')}\n\n${textOfBlocks(started)}`;
  return { text: withNewIds(text, started, mint), taken: left.taken };
}
