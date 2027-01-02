/**
 * The ids of the rules: every item at the top level of a rule file is a rule, and begins with at
 * least one label in square brackets and then its canonical id, six hex characters in code type.
 * No label and no id stands twice, over all the rule files together.
 *
 * An item at the top level starts in the first or the second column, since one space does not put
 * it inside the item above. One that is indented further is read as a part of a rule, and needs no
 * ids. A line of the frontmatter or of a code fence is no item. A file with no item at the top
 * level is refused, since whatever rules it holds have no ids.
 *
 * @packageDocumentation
 */

import { closesFence, fenceOpenerOf } from '../../core/markdown/fence-line.js';
import { FRONTMATTER_FENCE_LINE } from '../../rule-declarations/frontmatter-lines.js';

/** A rule file as it was read. */
export interface RuleText {
  /** The path from the repository root. */
  readonly path: string;
  /** The whole text, its frontmatter included. */
  readonly text: string;
}

/** An item at the top level of a rule file. */
interface RuleItem {
  readonly line: string;
  /** The file and the line, counted from 1. */
  readonly place: string;
}

const ITEM = /^ ?(?:[-*+]|\d{1,9}[.)])(?:\s|$)/u;
const NUMBERED_ITEM = /^ ?\d/u;
const ITEM_WITH_IDS =
  /^ ?[-*+] (?<labels>(?:\[[a-z]+-\d{3}\] )+)(?<canonical>`[\da-f]{6}`)(?:\s|$)/u;

const FORM =
  '- [abc-001] `1a2b3c` and then its text, with the next free number and six random hex characters (`openssl rand -hex 3`)';
const NO_IDS = `this rule does not begin with its two ids; write it as ${FORM}`;
const NO_ITEM = `this file has no item, so its rules have no ids; write each rule as ${FORM}`;
const NUMBERED =
  'this rule has a number, which changes when rules move; begin it with "- " and its two ids';
const USED_ALREADY =
  'already; give the newer rule one that no rule has, or take one line out if both are the same rule';

/** The index of the first line after the frontmatter. */
function bodyStart(lines: readonly string[]): number {
  return lines[0] === FRONTMATTER_FENCE_LINE ? lines.indexOf(FRONTMATTER_FENCE_LINE, 1) + 1 : 0;
}

/** The items at the top level of a rule file, in order. */
function itemsOf({ path, text }: RuleText): readonly RuleItem[] {
  const lines = text.split('\n');
  const start = bodyStart(lines);
  const items: RuleItem[] = [];
  let fence: string | undefined;
  for (const [index, line] of lines.entries()) {
    if (index < start) {
      continue;
    }
    if (fence !== undefined) {
      fence = closesFence(fence, line) ? undefined : fence;
    } else if (ITEM.test(line)) {
      items.push({ line, place: `${path}:${index + 1}` });
    } else {
      fence = fenceOpenerOf(line)?.delimiter;
    }
  }
  return items;
}

/** The ids that an item begins with, as written, its canonical id first; none where it has not both kinds. */
function idsOf(line: string): readonly string[] {
  const ids = ITEM_WITH_IDS.exec(line)?.groups;
  return ids === undefined ? [] : [ids.canonical ?? '', ...(ids.labels ?? '').trimEnd().split(' ')];
}

/** What is wrong with the ids of one item, given the place of each id before it, to which its own are added. */
function itemIssues({ line, place }: RuleItem, placeOfId: Map<string, string>): readonly string[] {
  const ids = idsOf(line);
  if (ids.length === 0) {
    return [`${place}: ${NUMBERED_ITEM.test(line) ? NUMBERED : NO_IDS}`];
  }
  const issues: string[] = [];
  for (const id of ids) {
    const first = placeOfId.get(id);
    if (first === undefined) {
      placeOfId.set(id, place);
    } else {
      issues.push(`${place}: ${id} is used at ${first} ${USED_ALREADY}`);
    }
  }
  return issues;
}

/**
 * What is wrong with the ids of the rules.
 *
 * @param rules - Every rule file.
 * @returns One issue for each fault, naming the file, the line where it has one, and what to do.
 */
export function ruleIdIssues(rules: readonly RuleText[]): readonly string[] {
  const placeOfId = new Map<string, string>();
  return rules.flatMap((rule) => {
    const items = itemsOf(rule);
    return items.length === 0
      ? [`${rule.path}: ${NO_ITEM}`]
      : items.flatMap((item) => itemIssues(item, placeOfId));
  });
}
