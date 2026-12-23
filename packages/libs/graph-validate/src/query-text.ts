/**
 * Reads the text of a SPARQL query as the parts it is made of.
 *
 * Two things have to be seen in a query before it runs: a call on another
 * server, and the places where values go. Neither can be found by a search of
 * the text, since the same characters may stand in a comment, in a text or in
 * an address. This is no parser of SPARQL: the engine is that. It only tells
 * those apart.
 */

/**
 * One part of a query. The parts, put together, are the query again.
 *
 * - `aside`: a comment, a text, or white space.
 * - `address`: a whole address, in its angle brackets.
 * - `unclear`: a `<` that opens an address or means "less than", where the two
 *   readings end at different places.
 * - `word`: a keyword, a number or a prefixed name.
 * - `mark`: a variable, a language, or a sign such as `{`.
 */
export interface QueryPart {
  readonly kind: 'aside' | 'address' | 'unclear' | 'word' | 'mark';
  readonly text: string;
}

/** What the address that stands for a value begins with. */
export const PLACE = '<urn:value:';

const ASIDES: readonly RegExp[] = [
  /\s+/y,
  /#[^\n\r]*/y,
  /"""(?:(?!""")[^\\]|\\[^])*"""/y,
  /'''(?:(?!''')[^\\]|\\[^])*'''/y,
  /"(?:[^"\\\n\r]|\\[^])*"/y,
  /'(?:[^'\\\n\r]|\\[^])*'/y,
];
const BRACKETED = /<[^<>"{}|^`]*>/y;
const WHOLE_ADDRESS = /^<([a-z][a-z0-9+.-]*):/i;
const VARIABLE_OR_LANGUAGE = /[?$][\p{L}\p{N}\p{M}\p{Pc}\u00B7\u200C-\u200D]+|@[a-z0-9-]+/iuy;
/** A name may hold dots, but not at its end, nor just after its prefix. */
const WORD =
  /(?:[\p{L}\p{N}\p{M}\p{Pc}\u00B7\u200C-\u200D:%-]|\\[^]|(?<!:)\.(?=[\p{L}\p{N}_:%\\-]))+/uy;

function matchAt(pattern: RegExp, query: string, at: number): string | undefined {
  pattern.lastIndex = at;
  return pattern.exec(query)?.[0];
}

/** Whether a text holds white space or a control character, which no address does. */
function hasBlank(text: string): boolean {
  return Array.from(text).some((character) => character <= ' ');
}

/**
 * Read what a `<` opens. `?a<5#b>` is a comparison with a comment after it, and
 * `<ex:a#b>` is one too where `ex:` is a prefix.
 */
function readBracket(query: string, at: number, prefixes: ReadonlySet<string>): QueryPart {
  const text = matchAt(BRACKETED, query, at);
  if (text === undefined || hasBlank(text)) {
    return { kind: 'mark', text: '<' };
  }
  const scheme = WHOLE_ADDRESS.exec(text)?.[1];
  if (text.startsWith(PLACE) || (scheme !== undefined && !prefixes.has(scheme))) {
    return { kind: 'address', text };
  }
  return /[#'\\]/.test(text) ? { kind: 'unclear', text } : { kind: 'mark', text: '<' };
}

function readPart(query: string, at: number, prefixes: ReadonlySet<string>): QueryPart {
  for (const pattern of ASIDES) {
    const text = matchAt(pattern, query, at);
    if (text !== undefined) {
      return { kind: 'aside', text };
    }
  }
  if (query[at] === '<') {
    return readBracket(query, at, prefixes);
  }
  const word = matchAt(WORD, query, at);
  if (word !== undefined) {
    return { kind: 'word', text: word };
  }
  const text = matchAt(VARIABLE_OR_LANGUAGE, query, at) ?? query.charAt(at);
  return { kind: 'mark', text };
}

/** Read a query as its parts. */
export function readQuery(query: string): readonly QueryPart[] {
  const parts: QueryPart[] = [];
  const prefixes = new Set<string>();
  let previous = '';
  for (let at = 0; at < query.length; at += parts.at(-1)?.text.length ?? 1) {
    const part = readPart(query, at, prefixes);
    parts.push(part);
    if (part.kind === 'word' && previous.toLowerCase() === 'prefix') {
      prefixes.add(part.text.split(':', 1).join(''));
    }
    previous = part.kind === 'aside' ? previous : part.text;
  }
  return parts;
}

const FORM = /^(select|ask|construct|describe)/i;

/** Whether a query is of another form than `SELECT`. */
export function isOtherForm(parts: readonly QueryPart[]): boolean {
  const form = parts.find(
    ({ kind, text }) => kind === 'word' && !text.includes(':') && FORM.test(text),
  );
  return form !== undefined && !/^select/i.test(form.text);
}

const SERVICE = /service/i;

/**
 * Whether a word calls on another server.
 *
 * The engine needs no space around a keyword, so `1SERVICE` holds one, and so
 * does `SERVICEex:a {`. A name whose prefix holds the word is a name unless a
 * group follows it, and the name of a graph is followed by a group too.
 */
function callsService(word: string, before: string, after: string): boolean {
  const [start = '', ...rest] = word.split(':');
  if (rest.length === 0 || !SERVICE.test(start)) {
    return rest.length === 0 && SERVICE.test(start);
  }
  return after === '{' && !/^(graph|from|named)$/i.test(before);
}

/**
 * Whether a query asks another server for anything.
 *
 * Where it is unclear what a `<` opens, the word is enough, wherever it stands.
 */
export function asksService(parts: readonly QueryPart[]): boolean {
  const code = parts.filter(({ kind }) => kind !== 'aside');
  if (code.some(({ kind }) => kind === 'unclear') && parts.some(({ text }) => SERVICE.test(text))) {
    return true;
  }
  return code.some(
    ({ kind, text }, index) =>
      kind === 'word' &&
      callsService(text, code[index - 1]?.text ?? '', code[index + 1]?.text ?? ''),
  );
}
