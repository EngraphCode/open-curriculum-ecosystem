/**
 * One part of a rule, and the rule without it.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { RuleQuery } from '@oaknational/graph-validate';

/** What a check runs of one rule: the statements of its shape, or its query. */
export interface RuleText {
  readonly shapes: readonly Quad[];
  readonly ruleQueries: readonly RuleQuery[];
}

/** What is printed of a part. */
export interface PartSeen {
  /** What sort of part it is, such as `minCount` or `filter`. */
  readonly kind: string;
  /** What it says, on one line. */
  readonly says: string;
  /** Where it starts in its file, as `<line>:<column>`, where that is known. */
  readonly at?: string;
}

/** A part that is taken out. */
export interface Part extends PartSeen {
  /** The whole rule as it is loaded, but for this part. */
  readonly without: RuleText;
}

/** A part that cannot be taken out, and why. */
export interface NotMade extends PartSeen {
  readonly notTried: string;
}
