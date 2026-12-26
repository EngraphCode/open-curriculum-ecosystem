/**
 * The queries that are refused before they run.
 */

import { PLACE, type QueryPart } from './query-text.js';
import type { GraphError } from './types.js';

/** A word that no query may use. */
interface RefusedWord {
  readonly word: RegExp;
  /** An address may follow the word, and so a name that is written against it. */
  readonly takesName: boolean;
  /** What may follow the word, where something may. */
  readonly mayPrecede?: (after: string) => boolean;
  readonly error: GraphError;
}

const NAME_ADVICE =
  'If this is the prefix of a name, put a full stop between the name and the group after it.';

/** Whether a part of a query is one whole address, or a name that stands for one. */
const isOneAddress = (text: string): boolean =>
  /^<./u.test(text) || (text.includes(':') && !text.startsWith('_:'));

const REFUSED_WORDS: readonly RefusedWord[] = [
  {
    word: /service/i,
    takesName: true,
    error: {
      name: 'service-refused',
      message: `The query asks another server, by SERVICE. A query here reads the graph it is given and nothing else. ${NAME_ADVICE}`,
    },
  },
  {
    word: /graph/i,
    takesName: false,
    mayPrecede: isOneAddress,
    error: {
      name: 'graph-refused',
      message:
        'The query says GRAPH and not which one, so it would read every graph that has a name. Write the address of one graph after the word.',
    },
  },
  {
    word: /from/i,
    takesName: true,
    error: {
      name: 'graph-refused',
      message: `The query puts another graph in the place of the data, by FROM. Leave the word out, and name a graph inside the query with GRAPH. ${NAME_ADVICE}`,
    },
  },
  {
    word: /now/i,
    takesName: false,
    error: {
      name: 'unrepeatable-query',
      message: `The query reads the clock, by NOW(). Write ${PLACE}now> in its place, and give the time as the value "now".`,
    },
  },
  {
    word: /rand|uuid|bnode/i,
    takesName: false,
    error: {
      name: 'unrepeatable-query',
      message:
        'The query asks for chance, by RAND(), UUID(), STRUUID() or BNODE(), so it would answer another way each time.',
    },
  },
];

const UNCLEAR: GraphError = {
  name: 'unclear-query',
  message:
    'The query has a "<" that may open an address or mean "less than", or an address or a word with a character escape in it. Write each address and each word whole and without such escapes, and put a space after each "less than" sign.',
};

/** The error for a query that begins with another word than `SELECT`. */
export function otherForm(word: string): GraphError {
  return {
    name: 'not-a-select',
    message: `The query is not a SELECT: it begins with ${word}, or a prefix has no whole address. A query here only reads, and gives rows.`,
  };
}

/**
 * Whether a word of a query holds a refused word.
 *
 * The engine needs no space around a keyword, so `1SERVICE` holds one, and so
 * does `SERVICEex:a {`. A name whose prefix holds the word is a name, unless
 * what can only come after the keyword follows it.
 */
function holds(
  refused: Pick<RefusedWord, 'word' | 'takesName' | 'mayPrecede'>,
  text: string,
  after: string,
): boolean {
  const { word, takesName, mayPrecede } = refused;
  const [start = '', ...rest] = text.split(':');
  const isName = rest.length > 0;
  if (mayPrecede?.(after) === true) {
    return false;
  }
  return word.test(start) && (!isName || (takesName && /^(\{|where|from)/i.test(after)));
}

const NAMED_GRAPH: Pick<RefusedWord, 'word' | 'takesName'> = { word: /graph/i, takesName: true };

/**
 * Refuse a query for a relation that asks a graph with a name. What it makes stands in no such
 * graph, so what another graph holds would come out as if it were said of the data itself.
 */
export function refuseNamedGraph(parts: readonly QueryPart[]): GraphError | undefined {
  const code = parts.filter(({ kind }) => kind !== 'aside');
  return code.some(
    ({ kind, text }, index) =>
      kind === 'word' && holds(NAMED_GRAPH, text, code[index + 1]?.text ?? ''),
  )
    ? {
        name: 'graph-refused',
        message: `It asks a graph with a name, by GRAPH, and what it makes would stand among the data as if it came from there. Ask for what the data itself holds. ${NAME_ADVICE}`,
      }
    : undefined;
}

function refuseWord(text: string, after: string): GraphError | undefined {
  return REFUSED_WORDS.find((refused) => holds(refused, text, after))?.error;
}

/** Refuse an address that was meant to ask for a value, and does not. */
function refuseMisspelt(text: string): GraphError | undefined {
  return text.toLowerCase().startsWith(PLACE) && !text.startsWith(PLACE)
    ? { name: 'unbound-value', message: `The query says ${text}. Write ${PLACE} in small letters.` }
    : undefined;
}

/** What may stand before the word that says what a query is. */
const PROLOGUE = /^(base|prefix|version)$/i;

function refusePart({ kind, text }: QueryPart, after: string): GraphError | undefined {
  return kind === 'word' ? refuseWord(text, after) : refuseMisspelt(text);
}

function refuseForm(code: readonly QueryPart[]): GraphError | undefined {
  const form = code.find(
    ({ kind, text }) => kind === 'word' && !text.includes(':') && !PROLOGUE.test(text),
  );
  return form === undefined || /^select/i.test(form.text) ? undefined : otherForm(form.text);
}

/**
 * Whether a part is unclear, as a word is that has a character escape in it: the
 * word that it stands for is not worked out here.
 */
function isUnclear({ kind, text }: QueryPart): boolean {
  return kind === 'unclear' || (kind === 'word' && /\\u/i.test(text));
}

/** Refuse a query for the first thing in it that is not allowed. */
export function refuseQuery(parts: readonly QueryPart[]): GraphError | undefined {
  if (parts.some((part) => isUnclear(part))) {
    return UNCLEAR;
  }
  const code = parts.filter(({ kind }) => kind !== 'aside');
  for (const [index, part] of code.entries()) {
    const refusal = refusePart(part, code[index + 1]?.text ?? '');
    if (refusal !== undefined) {
      return refusal;
    }
  }
  return refuseForm(code);
}
