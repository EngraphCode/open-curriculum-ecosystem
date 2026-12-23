/**
 * What YAML, or the JSON-LD processor after it, would drop or change in a value
 * without a word. Each is said as the end of a sentence that opens with the key.
 *
 * @packageDocumentation
 */

import { isAlias, isNode, isScalar, type Scalar } from 'yaml';

const MARK_LOST =
  'starts with a mark that YAML takes for itself (&, * or !): put the text in quotes, or leave the mark out';
const COMMENT_LOST =
  'would lose what follows "#", which YAML takes for a comment: put the text in quotes, or the comment on a line of its own';

/**
 * Say what would be lost from a node as it was typed, or give nothing.
 *
 * @param node - a node of the YAML, a key or a value
 * @param yaml - the text that the node was read from
 */
export function lossIn(node: unknown, yaml: string): string | undefined {
  if (isAlias(node)) {
    return MARK_LOST;
  }
  if (isNode(node) && (node.anchor !== undefined || node.tag !== undefined)) {
    return MARK_LOST;
  }
  if (!isScalar(node)) {
    return undefined;
  }
  return isCutShort(node, yaml) ? COMMENT_LOST : lossInNumber(node);
}

/** Text without quotes ends where a comment starts. One on a later line is no part of it. */
function isCutShort({ type, comment, range }: Scalar, yaml: string): boolean {
  if (type !== 'PLAIN' || typeof comment !== 'string' || !range) {
    return false;
  }
  const [restOfLine = ''] = yaml.slice(range[1]).split('\n', 1);
  return restOfLine.includes('#');
}

function lossInNumber({ value, source }: Scalar): string | undefined {
  if (typeof value !== 'number' || (source === String(value) && isKept(value))) {
    return undefined;
  }
  return isKept(value)
    ? `is not typed as a number is written: write ${value}, or put it in quotes if it is text`
    : 'is a number that would not be kept as it was typed: put it in quotes';
}

/** The processor writes a fraction with sixteen digits, and one such as 1e-7 as nought. */
function isKept(value: number): boolean {
  if (Number.isInteger(value)) {
    return Number.isSafeInteger(value);
  }
  return String(value).includes('.') && Number(value.toExponential(15)) === value;
}
