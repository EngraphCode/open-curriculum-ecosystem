/**
 * Reads the text of a SPARQL query as the parts it is made of.
 *
 * Two things have to be seen in a query before it runs: the words that are
 * refused, such as a call on another server, and the places where values go.
 * Neither can be found by a search of the text, since the same characters may stand in a comment, in a text or in
 * an address. This is no parser of SPARQL: the engine is that. It only tells
 * those apart.
 */

/**
 * One part of a query. The parts, put together, are the query again.
 *
 * - `aside`: a comment, a text, or white space.
 * - `address`: a whole address, in its angle brackets.
 * - `unclear`: a `<` that opens an address or means "less than", where the two
 *   readings end at different places; or an address with an escape in it.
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

/** What brackets hold, or `undefined` where the first is no more than a sign. */
function kindOfBracket(
  text: string,
  prefixes: ReadonlySet<string>,
): 'address' | 'unclear' | undefined {
  if (text.includes('\\')) {
    return 'unclear';
  }
  const scheme = WHOLE_ADDRESS.exec(text)?.[1];
  if (text.startsWith(PLACE) || (scheme !== undefined && !prefixes.has(scheme))) {
    return 'address';
  }
  return /[#']/.test(text) ? 'unclear' : undefined;
}

/**
 * Read what a `<` opens. `?a<5#b>` is a comparison with a comment after it, and
 * `<ex:a#b>` is one too where `ex:` is a prefix. An address with an escape in it
 * is unclear as well, since it is another address than it seems.
 */
function readBracket(query: string, at: number, prefixes: ReadonlySet<string>): QueryPart {
  const text = matchAt(BRACKETED, query, at);
  if (text === undefined || hasBlank(text)) {
    return { kind: 'mark', text: '<' };
  }
  const kind = kindOfBracket(text, prefixes);
  return kind === undefined ? { kind: 'mark', text: '<' } : { kind, text };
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

/**
 * The prefix that a word declares. The engine needs no space after the keyword,
 * so `PREFIXex:` declares `ex` too.
 */
function declaredPrefix(word: string, previous: string): string | undefined {
  const [start = ''] = word.split(':', 1);
  if (/^prefix$/i.test(previous)) {
    return start;
  }
  return word.includes(':') && /^prefix/i.test(start) ? start.slice('prefix'.length) : undefined;
}

/** Read a query as its parts. */
export function readQuery(query: string): readonly QueryPart[] {
  const parts: QueryPart[] = [];
  const prefixes = new Set<string>();
  let previous = '';
  for (let at = 0; at < query.length; at += parts.at(-1)?.text.length ?? 1) {
    const part = readPart(query, at, prefixes);
    parts.push(part);
    const prefix = part.kind === 'word' ? declaredPrefix(part.text, previous) : undefined;
    if (prefix !== undefined) {
      prefixes.add(prefix);
    }
    previous = part.kind === 'aside' ? previous : part.text;
  }
  return parts;
}
