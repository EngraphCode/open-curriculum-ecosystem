/**
 * What the check of a graph is given, and what it gives back.
 *
 * @packageDocumentation
 */

/** A file as text. */
export interface TextFile {
  readonly path: string;
  readonly text: string;
}

/** The files to check, the ontology that holds every rule, and what the rules may compare with. */
export interface CheckInput {
  /** Each path is from the folder of the ontology. */
  readonly ontology: readonly TextFile[];
  /** Each path is from the root of the repository. */
  readonly files: readonly TextFile[];
  /** What the same globs find at the commit to compare with. */
  readonly before: readonly TextFile[];
  /** The time that a rule may ask for, as an `xsd:dateTime`. */
  readonly now: string;
}

/** One thing that is wrong, or that asks for a review. */
export interface Finding {
  /** The whole address of the rule, or one of {@link OWN_RULES}. */
  readonly rule: string;
  readonly severity: 'error' | 'warning';
  /** An address, a text or a number. What has no address is told by what leads to it. */
  readonly subject: string;
  /** Where the subject stands. A file of the ontology has its path from the ontology's folder. */
  readonly files: readonly string[];
  readonly message: string;
  /** The address of the property at fault, where a shape names one. */
  readonly property?: string;
}

/** The ontology cannot be used at all, so nothing was checked. */
export interface OntologyError {
  readonly name: 'bad-ontology';
  readonly message: string;
}

/** The words that this program has of its own: the facts that it gives to the rules, and what it finds itself. */
export const OWN = 'https://example.org/oce/graph-check#';

/** What is found with no rule of an ontology: that something could not be read or run. */
export const OWN_RULES = {
  fileNotRead: `${OWN}file-not-read`,
  ruleNotRun: `${OWN}rule-not-run`,
  globFindsNothing: `${OWN}glob-finds-nothing`,
} as const;
