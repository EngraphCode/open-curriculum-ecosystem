import { isReadOrReview } from './graphql-operation.js';
import type { LineReading } from './minted-names.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * Whether a `gh api` request only reads, or submits a pull-request review, by
 * the options of gh 2.108.0: a request is a GET unless a method is named or a
 * field or a body is given. What cannot be read from the text is taken to write.
 *
 * @packageDocumentation
 */

/** The options that take a value, by each spelling, under one name. */
const VALUED: ReadonlyMap<string, string> = new Map([
  ['-F', 'field'],
  ['--field', 'field'],
  ['-f', 'field'],
  ['--raw-field', 'field'],
  ['-X', 'method'],
  ['--method', 'method'],
  ['--input', 'input'],
  ...['-H', '--header', '-q', '--jq', '-p', '--preview', '-t', '--template'].map(ofNoEffect),
  ...['--hostname', '--cache'].map(ofNoEffect),
]);
const SWITCH =
  /^(?:-i+|--(?:include|paginate|silent|slurp|verbose|allow-escape-sequences)(?:=\w+)?)$/u;

function ofNoEffect(spelling: string): [string, string] {
  return [spelling, 'other'];
}

interface GivenOption {
  readonly name: string;
  readonly value: string;
  /** Whether a command substitution gives some of the value. */
  readonly substituted: boolean;
  /** The index of the word that holds the value. */
  readonly at: number;
}

interface Request {
  readonly options: readonly GivenOption[];
  readonly operands: readonly string[];
}

/** An option word's spelling, and the value it holds; empty where the value is the next word. */
function splitOption(text: string): readonly [spelling: string, value: string] {
  if (text.startsWith('--')) {
    const equals = text.indexOf('=');
    return equals === -1 ? [text, ''] : [text.slice(0, equals), text.slice(equals + 1)];
  }
  // `-i` is the one switch with a letter, so it alone can stand before another in a cluster.
  const cluster = text.replace(/^-i+/u, '-');
  return [cluster.slice(0, 2), cluster.slice(2).replace(/^=/u, '')];
}

const NO_WORD: ShellWord = { text: '', nested: [] };

/** Read the option at `at`; `null` for one gh does not list. */
function readOption(words: readonly ShellWord[], at: number): GivenOption | null {
  const [spelling, held] = splitOption(words[at]?.text ?? '');
  const name = VALUED.get(spelling);
  if (name === undefined) {
    return null;
  }
  const holder = held === '' ? at + 1 : at;
  const { text, nested } = words[holder] ?? NO_WORD;
  return { name, value: held === '' ? text : held, substituted: nested.length > 0, at: holder };
}

/** Read the words after `gh api`; `null` where one is an option gh does not list. */
function readRequest(words: readonly ShellWord[]): Request | null {
  const options: GivenOption[] = [];
  const operands: string[] = [];
  let at = 0;
  while (at < words.length) {
    const text = words[at]?.text ?? '';
    if (!text.startsWith('-')) {
      operands.push(text);
    } else if (!SWITCH.test(text)) {
      const option = readOption(words, at);
      if (option === null) {
        return null;
      }
      options.push(option);
      at = option.at;
    }
    at += 1;
  }
  return { options, operands };
}

const QUERY = 'query=';

/** The words from `start` to the next option: read as text, a document's own blanks have parted it into words. */
function wordsToOption(words: readonly ShellWord[], start: number): readonly string[] {
  const parts: string[] = [];
  for (let at = start; at < words.length; at += 1) {
    const text = words[at]?.text ?? '';
    if (SWITCH.test(text) || VALUED.has(splitOption(text)[0])) {
      break;
    }
    parts.push(text);
  }
  return parts;
}

/** Whether every document the request sends can be read, and only reads or submits a review. */
function graphqlPasses(
  { options }: Request,
  words: readonly ShellWord[],
  reading: LineReading,
): boolean {
  const queries = options.filter(({ name, value }) => name === 'field' && value.startsWith(QUERY));
  return (
    queries.length > 0 &&
    !options.some(({ name }) => name === 'input') &&
    queries.every(({ value, substituted, at }) => {
      const rest = reading === 'text' ? wordsToOption(words, at + 1) : [];
      return !substituted && isReadOrReview([value.slice(QUERY.length), ...rest].join(' '));
    })
  );
}

/** Whether an endpoint is a pull request's reviews (`repos/<owner>/<repo>/pulls/<n>/reviews`). */
function isReviewsEndpoint(endpoint: string): boolean {
  const parts = endpoint.split('/');
  return parts.at(-1) === 'reviews' && parts.at(-3) === 'pulls' && parts.includes('repos');
}

/** The methods a REST request may use: each one named, else what gh sends. */
function methodsOf(options: readonly GivenOption[]): readonly string[] {
  const named = options.filter(({ name }) => name === 'method');
  if (named.length > 0) {
    return named.map(({ value }) => value.toUpperCase());
  }
  return options.some(({ name }) => name === 'field' || name === 'input') ? ['POST'] : ['GET'];
}

/** Whether a REST request reads, or submits a review. */
function restPasses({ options, operands }: Request, reading: LineReading): boolean {
  const methods = methodsOf(options);
  const submits =
    methods.every((method) => method === 'POST') &&
    isReviewsEndpoint(endpointOf(operands, reading));
  return submits || onlyRead(methods);
}

/** The endpoint among the operands: read as text, a variable's blanked `$` has parted it into words. */
function endpointOf(operands: readonly string[], reading: LineReading): string {
  return reading === 'text' ? operands.join('') : (operands[0] ?? '');
}

function onlyRead(methods: readonly string[]): boolean {
  return methods.every((method) => method === 'GET' || method === 'HEAD');
}

/** The endpoint that the words after `gh api` write to, a review's included; empty where they only read, or it cannot be told. */
export function writtenEndpoint(words: readonly ShellWord[], reading: LineReading): string {
  const request = readRequest(words);
  return request === null || onlyRead(methodsOf(request.options))
    ? ''
    : endpointOf(request.operands, reading);
}

/**
 * Whether the words after `gh api` make a request that reads, or that submits a
 * review. `appendsArgs` says that a wrapper adds words the line does not show.
 */
export function isApiReadOrReview(
  words: readonly ShellWord[],
  reading: LineReading,
  appendsArgs: boolean,
): boolean {
  const request = readRequest(words);
  if (request === null || (appendsArgs && request.operands.length === 0)) {
    return false;
  }
  if (/(?:^|\/)graphql$/u.test(request.operands[0] ?? '')) {
    return graphqlPasses(request, words, reading);
  }
  return restPasses(request, reading);
}
