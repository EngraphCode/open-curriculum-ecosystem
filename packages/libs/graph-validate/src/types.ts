/**
 * What the package gives back: findings, rows and errors.
 */

import type { HeldTerm, PlainTerm } from './terms.js';

/**
 * How serious a finding is: `sh:Violation` is an error, `sh:Warning` a warning.
 */
export type Severity = 'error' | 'warning';

/**
 * One place where the data breaks a rule.
 */
export interface Finding {
  /** The whole address of the rule: a shape's own, or the one handed over with a query. */
  readonly rule: string;
  readonly severity: Severity;
  /**
   * What breaks the rule. A node with no address has the label that it has in the
   * data. It is a text or a number where a shape checks one. For a row that has no
   * subject, or a whole statement as its subject, it is the rule itself: see `notFilled`.
   */
  readonly subject: PlainTerm;
  /** The rule's own message, as its author wrote it. */
  readonly message: string;
  /** The property at fault, where the shape's path is a single address. */
  readonly path?: string;
  /** The value at fault, where the engine names one. It may be a whole statement. */
  readonly value?: HeldTerm;
  /**
   * The rule's query gave a row that it could not fill, so the fault is in the
   * query, and not in the data. The severity is then always `error`, whatever the
   * query says. No other finding has this.
   */
  readonly notFilled?: true;
}

/**
 * Why a check or a query was refused, or could not finish.
 *
 * - `bad-term`: a term that an engine cannot hold, such as an address with a
 *   space in it, or a text with a base direction; or, in a check, a statement used as
 *   a term by another property than `rdf:reifies`.
 * - `sparql-in-shape`: a shape holds `sh:sparql`, which the engine cannot run.
 * - `target-in-shape`: a shape holds `sh:target`, which the engine accepts and
 *   never runs.
 * - `unchecked-shape`: the shapes say something else that is not supported here,
 *   or that the engine would pass over or check wrongly.
 * - `unnamed-rule`: a shape that can report has no address, or a rule query is
 *   given without a whole one.
 * - `no-message`: a shape that can report has not exactly one `sh:message`.
 * - `unknown-severity`: a shape has a severity other than `sh:Violation` and `sh:Warning`.
 * - `rule-held-twice`: a rule is in a shape and in a query, or in two queries.
 * - `service-refused`: a query asks another server.
 * - `graph-refused`: a query says `FROM`, or `GRAPH` without the address of one graph, or a relation says `GRAPH`.
 * - `unrepeatable-query`: a query reads the clock, or asks for chance.
 * - `unclear-query`: a query has a `<` that may open an address or mean "less
 *   than", or an address or a word with a character escape in it, such as
 *   `\u0053`.
 * - `not-a-select`: a query is of another form than `SELECT`.
 * - `unbound-value`: a query asks for a value that is not given, or misspells the
 *   address that asks for one.
 * - `unused-value`: a value is given that no query asks for.
 * - `bad-row`: a query returns what is no term of a graph; or a rule query returns
 *   other columns than its three; or an answer of a relation has no node where it needs one,
 *   or no text or number where it needs that.
 * - `bad-relation`: a relation is no `CONSTRUCT` of statements between two variables that
 *   it asks for.
 * - `term-not-declared`: a relation names an address that the vocabulary does not have.
 * - `relation-feeds-relation`: relations ask for what each other make, in a ring, or one for what it
 *   makes itself; or one is to run, and another that makes what it asks for did not run before it.
 * - `relation-held-twice`: two relations have one name.
 * - `engine-failed`: an engine threw, for a query that it cannot read as for any
 *   other reason; `cause` holds what it threw.
 */
export type GraphErrorName =
  | 'bad-term'
  | 'sparql-in-shape'
  | 'target-in-shape'
  | 'unchecked-shape'
  | 'unnamed-rule'
  | 'no-message'
  | 'unknown-severity'
  | 'rule-held-twice'
  | 'service-refused'
  | 'graph-refused'
  | 'unrepeatable-query'
  | 'unclear-query'
  | 'not-a-select'
  | 'unbound-value'
  | 'unused-value'
  | 'bad-row'
  | 'bad-relation'
  | 'term-not-declared'
  | 'relation-feeds-relation'
  | 'relation-held-twice'
  | 'engine-failed';

/**
 * An error of this package. The message says what to change.
 */
export interface GraphError {
  readonly name: GraphErrorName;
  readonly message: string;
  readonly cause?: Error;
  /** The name of the relation that it is about, where it is about a single one. */
  readonly relation?: string;
}
