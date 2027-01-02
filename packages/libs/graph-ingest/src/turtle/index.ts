/**
 * Turtle / SKOS ingestion entrypoint.
 *
 * Parses a Turtle source string (Turtle and SKOS-in-Turtle both
 * accepted; the SKOS vocabulary is an IRI taxonomy on top of plain
 * Turtle and requires no parser-level special case) into a graph-core
 * `DatasetCore` paired with a `SourceMap` of per-quad source
 * locations.
 *
 * **Source-location resolution** follows the
 * `ws2-source-map-parser-integration` cycle's Option B (per the
 * type-expert RESHAPE verdict on 2026-05-23): n3.js v2.0.3 does not
 * surface per-quad token position to its public or private APIs
 * (verified at `node_modules/n3/src/N3Parser.js:1079-1082` —
 * `_emit` receives only quad terms, never the token). Cure:
 * pre-split the source into a line index, post-correlate each
 * emitted quad to a line by scanning for its subject IRI. Compound
 * triples like `ex:a ex:p ex:b, ex:c ;` produce multiple quads from
 * one line; only one can be unambiguously located by subject-IRI
 * scan. The unresolvable case emits
 * `{ line: null, column: null }`. The column position is currently
 * always `null` (line-level resolution only); reserved in the type
 * for forward compatibility.
 *
 * Each emitted Quad is normalised through graph-core's `DataFactory`
 * constructors via {@link normalizeQuad} so the resulting Dataset
 * carries only graph-core typed `Term`/`Quad` values, never raw
 * n3.js Term outputs.
 *
 * @packageDocumentation
 */

import { createDataset, type DatasetCore } from '@oaknational/graph-core/dataset';
import { err, map, ok, type Result } from '@oaknational/result';
import { Lexer as N3Lexer, Parser as N3Parser, type Token as N3Token } from 'n3';

import { isNormalizeError, normalizeQuad, type NormalizeError } from '../normalize-rdfjs.js';
import { quadKey, type SourceLocation, type SourceMap } from '../source-path/index.js';

/**
 * Discriminated failure variants from {@link parseTurtle}.
 *
 * - `turtle-syntax`: n3.js rejected the input as syntactically
 *   invalid Turtle. The original error message from n3 is preserved
 *   in `message` for diagnostics.
 * - `unsupported-term`: a Term in the parser output had a `termType`
 *   the graph-core surface does not admit at that position (e.g. a
 *   Variable in subject position, which Turtle does not produce), or
 *   a text has a base direction, as `"x"@ar--rtl` has.
 */
export type TurtleParseError =
  | {
      readonly kind: 'turtle-syntax';
      readonly message: string;
    }
  | NormalizeError;

/**
 * Successful parse output: the typed Dataset plus a `SourceMap`
 * keyed by `quadKey(q)` carrying the best-effort line position for
 * each emitted Quad.
 */
export interface TurtleParseOutput {
  readonly dataset: DatasetCore;
  readonly sourceMap: SourceMap;
}

/**
 * Resolve a Quad's source line by scanning the line index for its
 * subject IRI. Returns the 1-indexed line number on a unique match,
 * `null` otherwise (zero matches OR ambiguous multiple matches —
 * the latter happens for compound triples that share a subject
 * across multiple lines, which is unusual for Turtle but possible).
 *
 * The scan tolerates prefixed names (`ex:concept-1`) and absolute
 * IRIs (`<https://example.test/concept-1>`) by checking for either
 * the full IRI inside angle brackets OR the IRI's "local part"
 * (everything after the last `/` or `#`). The local-part match is
 * best-effort; an IRI-set heuristic for prefix resolution lives in
 * a future cycle if precision-of-attribution becomes load-bearing.
 */
function resolveSubjectLine(subjectIri: string, lineIndex: readonly string[]): number | null {
  const angleBracketed = `<${subjectIri}>`;
  const localPart = subjectIri.split(/[#/]/).findLast((s) => s.length > 0) ?? subjectIri;
  let matchedLine: number | null = null;
  for (let i = 0; i < lineIndex.length; i += 1) {
    const line = lineIndex[i] ?? '';
    if (line.includes(angleBracketed) || line.includes(`:${localPart}`)) {
      if (matchedLine !== null) {
        return null;
      }
      matchedLine = i + 1;
    }
  }
  return matchedLine;
}

/**
 * Parse a Turtle source string into a graph-core `DatasetCore` plus
 * a `SourceMap` of per-quad source locations.
 *
 * Synchronous: n3.js's `Parser.parse(input, null)` overload returns
 * the full Quad array eagerly. The function is pure — repeated calls
 * with the same input return structurally-equal outputs, and no
 * shared mutable state crosses the call boundary.
 */
export function parseTurtle(input: string): Result<TurtleParseOutput, TurtleParseError> {
  let n3Quads;
  try {
    n3Quads = new N3Parser().parse(input, null);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return err({ kind: 'turtle-syntax', message });
  }

  const lineIndex = input.split('\n');
  const dataset = createDataset();
  const entries: [string, SourceLocation][] = [];

  for (const n3Quad of n3Quads) {
    const normalised = normalizeQuad(n3Quad);
    if (isNormalizeError(normalised)) {
      return err(normalised);
    }
    dataset.add(normalised);
    const line = resolveSubjectLine(normalised.subject.value, lineIndex);
    const location: SourceLocation = { kind: 'turtle-location', line, column: null };
    entries.push([quadKey(normalised), location]);
  }

  const sourceMap: SourceMap = new Map(entries);
  return ok({ dataset, sourceMap });
}

/**
 * A piece of a Turtle text as the parser reads it, and where it stands.
 *
 * `kind` is the name that n3.js has for it: `IRI`, `prefixed`, `literal`, a mark such as `;`, or a
 * keyword such as `@prefix`. `value` has its escapes undone.
 */
export interface TurtleToken {
  readonly kind: string;
  readonly value: string;
  /** The prefix of a prefixed name, and the datatype of a number or a boolean. Else empty. */
  readonly prefix: string;
  /** Where it starts in the text, as an index of the string. */
  readonly from: number;
  /** Where it ends in the text: the index after its last character. */
  readonly to: number;
}

/** Why a Turtle text could not be cut into its tokens. */
export type TurtleTokenError = Extract<TurtleParseError, { readonly kind: 'turtle-syntax' }>;

/** A token with its columns, which n3.js gives and its published types leave out. */
interface PlacedToken extends N3Token {
  readonly start: number;
  /** A column of `endLine`, where the token has one, and else of `line`. */
  readonly end: number;
  readonly endLine?: number;
}

const isPlaced = (token: N3Token): token is PlacedToken =>
  'start' in token &&
  typeof token.start === 'number' &&
  'end' in token &&
  typeof token.end === 'number' &&
  (!('endLine' in token) || typeof token.endLine === 'number');

/** Cut a Turtle text as n3.js does, with its comments or without them. */
function lexed(input: string, comments: boolean): Result<readonly N3Token[], TurtleTokenError> {
  try {
    return ok(new N3Lexer({ n3: false, comments }).tokenize(input));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return err({ kind: 'turtle-syntax', message });
  }
}

/**
 * The comments of a Turtle text, in their order: of each, what stands after its `#`, to the end of
 * its line. A `#` in an address, in a name or in a text opens none.
 *
 * It judges no grammar: a text of good tokens may still be no Turtle.
 */
export const turtleComments = (input: string): Result<readonly string[], TurtleTokenError> =>
  map(lexed(input, true), (tokens) =>
    tokens.filter(({ type }) => type === 'comment').map(({ value = '' }) => value),
  );

/**
 * Cut a Turtle text into the tokens that {@link parseTurtle} reads it by, each with its place, for
 * a program that changes one of them and leaves every other character as it was.
 *
 * It judges no grammar: a text of good tokens may still be no Turtle.
 */
export function turtleTokens(input: string): Result<readonly TurtleToken[], TurtleTokenError> {
  const n3Tokens = lexed(input, false);
  if (!n3Tokens.ok) {
    return n3Tokens;
  }
  const lineStarts = [
    0,
    ...[...input.matchAll(/\r\n|\r|\n/gu)].map((end) => end.index + end[0].length),
  ];
  const indexOf = (line: number, column: number): number => (lineStarts[line - 1] ?? 0) + column;
  const tokens: TurtleToken[] = [];
  for (const token of n3Tokens.value.filter(({ type }) => type !== 'eof')) {
    const { type, value = '', prefix = '', line } = token;
    if (!isPlaced(token)) {
      return err({
        kind: 'turtle-syntax',
        message: `No place is known for a token on line ${String(line)}.`,
      });
    }
    const [from, to] = [indexOf(line, token.start), indexOf(token.endLine ?? line, token.end)];
    tokens.push({ kind: type, value, prefix, from, to });
  }
  return ok(tokens);
}
