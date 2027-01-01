/**
 * The ids of the plans in a text of Turtle, also where the text has a fault and cannot be parsed.
 *
 * @packageDocumentation
 */

import { PLAN } from './vocabulary.js';

/** A text of several lines, or of one. One that is not closed goes on to the end of the file, or of its line. */
const TEXTS = [
  String.raw`"""(?:\\[\s\S]|[^\\])*?(?:"""|$)`,
  String.raw`'''(?:\\[\s\S]|[^\\])*?(?:'''|$)`,
  String.raw`"(?:\\.|[^"\\\r\n])*"?`,
  String.raw`'(?:\\.|[^'\\\r\n])*'?`,
];
/** An address, in which a `#` opens no comment. */
const ADDRESS = String.raw`<[^<>\s]*>`;
const COMMENT = String.raw`#[^\r\n]*`;
/** What our files open a plan with: its id, and of which level it is. */
const OPENING = String.raw`(?<![\w.-]):(?<id>[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\s+a\s+p:(?<type>\w+)`;

/** What is looked for, after all that may hold the same words and says nothing by them, so that it is passed over whole. */
const PARTS = new RegExp([...TEXTS, ADDRESS, COMMENT, OPENING].join('|'), 'gu');

/**
 * The ids that a text of Turtle gives its plans, of which a good one has one: each that is said to be of
 * a level of plan, in the form that our files have, `:<id> a p:<level>`.
 *
 * @param levels - the address of each level of plan
 */
export const idsInTurtle = (text: string, levels: ReadonlySet<string>): readonly string[] =>
  [...text.matchAll(PARTS)].flatMap(({ groups: { id, type } = {} }) =>
    id !== undefined && type !== undefined && levels.has(`${PLAN}${type}`) ? [id] : [],
  );
