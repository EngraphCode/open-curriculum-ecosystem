/**
 * The marks of plans and of their parts, as statements for the graph.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import type { Marks } from './marks.js';
import { PLAN, PLAN_BASE, PLANNING, RDF_TYPE } from './vocabulary.js';

/**
 * Say the marks, each set of them of a node beside the plan or the part, which has no field for them.
 * The node is named by the id of what it marks, so it has one name today and on main.
 */
export function markFacts(marks: ReadonlyMap<string, Marks>): readonly Quad[] {
  return [...marks].flatMap(([address, { text, agreement, outline }]) => {
    const beside = namedNode(`${PLANNING}/mark/${address.slice(PLAN_BASE.length)}`);
    const says = (property: string, mark: string): Quad =>
      quad(beside, namedNode(PLAN + property), literal(mark));
    return [
      quad(beside, namedNode(RDF_TYPE), namedNode(`${PLAN}MarkOfPart`)),
      quad(beside, namedNode(`${PLAN}markOf`), namedNode(address)),
      says('textMark', text),
      ...(agreement === undefined ? [] : [says('agreementMark', agreement)]),
      ...(outline === undefined ? [] : [says('outlineMark', outline)]),
    ];
  });
}
