/**
 * Where each address and each statement stands in a text of Turtle, for a program that changes one
 * and leaves every other character as it was. The parser gives statements and no places.
 *
 * It is no second parser: it judges nothing, and what it does not find is not there for it. So who
 * changes a text by it reads the text again with the parser, and sees that the change is the one
 * that was meant.
 *
 * @packageDocumentation
 */

import { RDF_TYPE } from './vocabulary.js';

/** A piece of the text that is no space and no comment. */
interface Token {
  readonly text: string;
  readonly from: number;
  readonly to: number;
}

/** What the short names of a place in the text stand for. */
export interface Names {
  readonly prefixes: ReadonlyMap<string, string>;
  readonly base?: string;
}

/** An address, as it is typed in one place of the text. */
export interface Address extends Token {
  readonly address: string;
  readonly names: Names;
}

/** A statement of the text whose subject and property are addresses. Its value may be of any kind. */
export interface Statement {
  readonly subject: string;
  readonly property: Address;
  readonly value: Address | undefined;
}

/** What stands where in a text. */
export interface Layout {
  /** Every address, however deep it stands. */
  readonly addresses: readonly Address[];
  readonly statements: readonly Statement[];
}

/** Each kind of piece, of which the first that fits is taken. */
const KINDS = [
  /\s+|#[^\r\n]*/uy,
  /<[^<>"\s]*>/uy,
  /"""[^"\\]*(?:(?:\\[\s\S]|"(?!""))[^"\\]*)*"""/uy,
  /'''[^'\\]*(?:(?:\\[\s\S]|'(?!''))[^'\\]*)*'''/uy,
  /"(?:\\.|[^"\\\r\n])*"/uy,
  /'(?:\\.|[^'\\\r\n])*'/uy,
  /@[A-Za-z]+(?:-[A-Za-z0-9]+)*|\^\^|[.;,()[\]]/uy,
  // A name may hold a full stop, and never ends with one.
  /(?:\\.|[^\s<>"'()[\]{};,#^@\\])*(?:\\.|[^\s<>"'()[\]{};,#^@\\.])/uy,
];

/** The pieces of a text, up to the first that is of no kind. */
function tokensOf(text: string): readonly Token[] {
  const tokens: Token[] = [];
  let from = 0;
  while (from < text.length) {
    const found = KINDS.map((kind) => {
      kind.lastIndex = from;
      return kind.exec(text)?.[0];
    });
    const piece = found.find((one) => one !== undefined);
    if (piece === undefined) {
      return tokens;
    }
    const to = from + piece.length;
    if (found[0] === undefined) {
      tokens.push({ text: piece, from, to });
    }
    from = to;
  }
  return tokens;
}

/** The pieces between one mark and the next, where the mark stands in no brackets. */
function splitAt(tokens: readonly Token[], mark: string): readonly (readonly Token[])[] {
  const parts: Token[][] = [[]];
  let depth = 0;
  for (const token of tokens) {
    if (depth === 0 && token.text === mark) {
      parts.push([]);
    } else {
      parts.at(-1)?.push(token);
    }
    if (['[', '('].includes(token.text)) {
      depth += 1;
    } else if ([']', ')'].includes(token.text)) {
      depth -= 1;
    }
  }
  return parts;
}

const inBrackets = (text: string): string | undefined => /^<(.*)>$/u.exec(text)?.[1];

/** An address in brackets, which may leave out what the base gives. */
function whole(address: string, base: string | undefined): string {
  return base !== undefined && URL.canParse(address, base) ? new URL(address, base).href : address;
}

/** The address that a piece stands for, where it is one. */
function addressOf({ text }: Token, { prefixes, base }: Names): string | undefined {
  const typed = inBrackets(text);
  if (typed !== undefined) {
    return whole(typed, base);
  }
  const [, prefix = '', name = ''] = /^([^:"']*):(.*)$/u.exec(text) ?? [];
  const start = text.includes(':') ? prefixes.get(prefix) : undefined;
  return start === undefined ? undefined : start + name.replaceAll(/\\(.)/gu, '$1');
}

/** Take the prefixes and the base that stand before a statement, in either form that Turtle has for them. */
function takeNames(
  tokens: readonly Token[],
  names: Names,
): { readonly names: Names; readonly rest: readonly Token[] } {
  const [first = '', second = '', third = ''] = tokens.map(({ text }) => text);
  if (/^@?prefix$/iu.test(first)) {
    const stands = whole(inBrackets(third) ?? '', names.base);
    const prefixes = new Map([...names.prefixes, [second.replace(/:$/u, ''), stands]]);
    return takeNames(tokens.slice(3), { ...names, prefixes });
  }
  if (/^@?base$/iu.test(first)) {
    const base = whole(inBrackets(second) ?? '', names.base);
    return takeNames(tokens.slice(2), { ...names, base });
  }
  return { names, rest: tokens };
}

/** The statements about the one address that a sentence begins with. */
function statementsOf(sentence: readonly Token[], names: Names): readonly Statement[] {
  const place = (token: Token | undefined): Address | undefined => {
    const address = token === undefined ? undefined : addressOf(token, names);
    return token === undefined || address === undefined ? undefined : { ...token, address, names };
  };
  const [first, ...rest] = sentence;
  const subject = place(first)?.address;
  if (subject === undefined) {
    return [];
  }
  return splitAt(rest, ';').flatMap(([verb, ...values]) => {
    const property = verb?.text === 'a' ? { ...verb, address: RDF_TYPE, names } : place(verb);
    return property === undefined
      ? []
      : splitAt(values, ',').map(([value, ...more]) => ({
          subject,
          property,
          value: more.length === 0 ? place(value) : undefined,
        }));
  });
}

/** Find where each address and each statement of a text stands. */
export function layoutOf(text: string): Layout {
  const addresses: Address[] = [];
  const statements: Statement[] = [];
  let names: Names = { prefixes: new Map() };
  for (const sentence of splitAt(tokensOf(text), '.')) {
    const taken = takeNames(sentence, names);
    names = taken.names;
    for (const token of taken.rest) {
      const address = addressOf(token, names);
      if (address !== undefined) {
        addresses.push({ ...token, address, names });
      }
    }
    statements.push(...statementsOf(taken.rest, names));
  }
  return { addresses, statements };
}

/**
 * Type an address of a known start as it is typed at a place: whole where that one is, and else by
 * the prefix of that one, or by another that has this start.
 */
export function typedLike({ text, names }: Address, start: string, name: string): string {
  const known = [...names.prefixes].filter(([, stands]) => stands === start);
  const own = text.slice(0, text.indexOf(':'));
  const [prefix] = known.find(([one]) => one === own) ?? known[0] ?? [];
  return prefix === undefined || inBrackets(text) !== undefined
    ? `<${start}${name}>`
    : `${prefix}:${name}`;
}
