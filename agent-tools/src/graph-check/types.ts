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

/** A file that is there, and that could not be had as text. */
export interface RefusedFile {
  readonly path: string;
  /** Why it could not be had. */
  readonly refused: string;
}

/**
 * One step back through the versions of a file: a version and its commit, or why it is not known what one or more held.
 */
export type OlderVersion =
  { readonly commit: string; readonly file: TextFile | RefusedFile } | { readonly unknown: string };

/** The files to check, the ontology that holds every rule, and what the rules may compare with. */
export interface CheckInput {
  /** Each path is from the folder of the ontology. */
  readonly ontology: readonly TextFile[];
  /** Each path is from the root of the repository. */
  readonly files: readonly (TextFile | RefusedFile)[];
  /** What the same globs find at the commit to compare with. */
  readonly before: readonly (TextFile | RefusedFile)[];
  /**
   * The versions of a path, from the one at the commit to compare with to the first that there was, newest first. It is
   * asked only of a file that cannot be read there, and for no more versions than it takes to find one that can. Left
   * out, it is not known what such a file held, which is an error.
   */
  readonly olderOf?: (path: string) => Iterable<OlderVersion>;
  /**
   * Every file of the checkout, a link among them, by its path from the root, but for those that git ignores. The
   * folders are worked out from these. The rules are told of them only where the ontology asks. Left out, a rule that
   * asks finds none of them there.
   */
  readonly there?: readonly string[];
  /** The same at the commit to compare with. Told only where the ontology also declares its graph of before. */
  readonly thereBefore?: readonly string[];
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

/** What a check found, and how much it ran. */
export interface Checked {
  readonly findings: readonly Finding[];
  /** How many rules ran to their end, over every file that could be read. */
  readonly rulesRun: number;
  /** Whether the ontology declares a graph for what the files held before. If not, nothing was compared. */
  readonly compares: boolean;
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
