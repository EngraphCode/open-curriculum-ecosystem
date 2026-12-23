/**
 * What a GraphQL document would do on GitHub, read from its text: only read,
 * only submit a pull-request review, or something else, unread text included.
 *
 * @packageDocumentation
 */

/** The two review-submission mutations of the bot-identity rule's action map. */
const REVIEW_SUBMISSIONS: ReadonlySet<string> = new Set([
  'addPullRequestReview',
  'submitPullRequestReview',
]);

/** Text that names nothing: a comment, a block string, a string. */
const IGNORED = /#[^\n]*|"""[^]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?/gu;
/** One token: a spread, a name with its `$` or `@`, or one other character. */
const TOKEN = /\.\.\.|[$@]?\w+|[^\s,]/gu;
const OPENERS = '{([';
const CLOSERS = '})]';

/** The scan of a document: the kinds of its definitions, and the root fields of its mutations. */
interface Scan {
  readonly kinds: Set<string>;
  readonly roots: string[];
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

/** Read a token that stands among a mutation's root fields. */
function readRoot(scan: Scan, token: string): void {
  if (token === ':') {
    // What stood before the colon was an alias of the field after it.
    scan.roots.pop();
  } else if (!token.startsWith('@')) {
    scan.roots.push(token);
  }
}

function readToken(scan: Scan, token: string): void {
  if (OPENERS.includes(token) || CLOSERS.includes(token)) {
    readBracket(scan, token);
  } else if (scan.open.length === 0) {
    startDefinition(scan, token);
  } else if (scan.kind === 'mutation' && scan.open.length === 1 && scan.open[0] === '{') {
    readRoot(scan, token);
  }
}

/** Whether a GraphQL document only reads, or only submits a pull-request review. */
export function isReadOrReview(document: string): boolean {
  const scan: Scan = { kinds: new Set(), roots: [], open: [], kind: null };
  for (const [token] of document.replaceAll(IGNORED, ' ').matchAll(TOKEN)) {
    readToken(scan, token);
  }
  const { kinds, roots } = scan;
  const onlyReads = [...kinds].every((kind) => kind === 'query' || kind === 'fragment');
  if (onlyReads) {
    return kinds.has('query');
  }
  return (
    kinds.size === 1 &&
    kinds.has('mutation') &&
    roots.length > 0 &&
    roots.every((root) => REVIEW_SUBMISSIONS.has(root))
  );
}
