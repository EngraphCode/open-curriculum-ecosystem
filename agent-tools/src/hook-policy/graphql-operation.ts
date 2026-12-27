/**
 * Whether a GraphQL document would only read on GitHub, by its text. Text that
 * cannot be read counts as no read.
 *
 * @packageDocumentation
 */

const COMMENT = /#[^\n\r]*/u;
const BLOCK_STRING = /"""(?:\\"""|[^])*?(?:"""|$)/u;
const STRING = /"(?:\\.|[^"\\\n])*"?/u;
/** Text that names nothing: whichever of the three begins first is read to its end. */
const IGNORED = new RegExp(
  [COMMENT, BLOCK_STRING, STRING].map(({ source }) => source).join('|'),
  'gu',
);
/** One token: a spread, a name with its `$` or `@`, or one other character. */
const TOKEN = /\.\.\.|[$@]?\w+|[^\s,]/gu;
const OPENERS = '{([';
const CLOSERS = '})]';

/** The scan of a document: the kinds of its definitions, and the brackets that are open. */
interface Scan {
  readonly kinds: Set<string>;
  readonly open: string[];
  /** The kind of the definition being read; `null` between definitions. */
  kind: string | null;
}

function startDefinition(scan: Scan, kind: string): void {
  if (scan.kind === null) {
    scan.kind = kind;
    scan.kinds.add(kind);
  }
}

function readBracket(scan: Scan, token: string): void {
  if (OPENERS.includes(token)) {
    if (scan.open.length === 0) {
      // A selection with no keyword before it is a query.
      startDefinition(scan, token === '{' ? 'query' : token);
    }
    scan.open.push(token);
    return;
  }
  scan.open.pop();
  if (token === '}' && scan.open.length === 0) {
    scan.kind = null;
  }
}

function readToken(scan: Scan, token: string): void {
  if (OPENERS.includes(token) || CLOSERS.includes(token)) {
    readBracket(scan, token);
  } else if (scan.open.length === 0) {
    startDefinition(scan, token);
  }
}

/** Whether a GraphQL document only reads: it holds a query, and nothing but queries and fragments. */
export function isRead(document: string): boolean {
  const scan: Scan = { kinds: new Set(), open: [], kind: null };
  for (const [token] of document.replaceAll(IGNORED, ' ').matchAll(TOKEN)) {
    readToken(scan, token);
  }
  const kinds = [...scan.kinds];
  return kinds.includes('query') && kinds.every((kind) => kind === 'query' || kind === 'fragment');
}
