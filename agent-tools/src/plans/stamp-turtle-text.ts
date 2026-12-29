/**
 * Where each address and each statement stands in a text of Turtle, for a program that changes one
 * and leaves every other character as it was. The parser gives statements and no places, and its
 * lexer gives places and no statements.
 *
 * So this joins the tokens of the lexer into statements. It is no second parser: it judges nothing,
 * and what it does not find is not there for it. So who changes a text by it reads the text again
 * with the parser, and sees that the change is the one that was meant.
 *
 * @packageDocumentation
 */

import {
  turtleTokens,
  type TurtleToken,
  type TurtleTokenError,
} from '@oaknational/graph-ingest/turtle';
import { ok, type Result } from '@oaknational/result';

import { RDF_TYPE } from './vocabulary.js';

/** What the short names of a place in the text stand for. */
export interface Names {
  readonly prefixes: ReadonlyMap<string, string>;
  readonly base?: string;
}

/** An address, as it is typed in one place of the text. */
export interface Address extends TurtleToken {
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

/** The tokens between one mark and the next, where the mark stands in no brackets. */
function splitAt(
  tokens: readonly TurtleToken[],
  mark: string,
): readonly (readonly TurtleToken[])[] {
  const parts: TurtleToken[][] = [[]];
  let depth = 0;
  for (const token of tokens) {
    if (depth === 0 && token.kind === mark) {
      parts.push([]);
    } else {
      parts.at(-1)?.push(token);
    }
    if (['[', '('].includes(token.kind)) {
      depth += 1;
    } else if ([']', ')'].includes(token.kind)) {
      depth -= 1;
    }
  }
  return parts;
}

/** An address in brackets, which may leave out what the base gives. */
function whole(address: string, base: string | undefined): string {
  return base !== undefined && URL.canParse(address, base) ? new URL(address, base).href : address;
}

/** The address that a token stands for, where it is one. */
function addressOf({ kind, value, prefix }: TurtleToken, names: Names): string | undefined {
  if (kind === 'IRI') {
    return whole(value, names.base);
  }
  const start = kind === 'prefixed' ? names.prefixes.get(prefix) : undefined;
  return start === undefined ? undefined : start + value;
}

/** Take the prefixes and the base that stand before a statement, in either form that Turtle has for them. */
function takeNames(
  tokens: readonly TurtleToken[],
  names: Names,
): { readonly names: Names; readonly rest: readonly TurtleToken[] } {
  const [keyword = ''] = tokens.map(({ kind }) => kind);
  const [, second = '', third = ''] = tokens.map(({ value }) => value);
  if (['@prefix', 'PREFIX'].includes(keyword)) {
    const stands = whole(third, names.base);
    const prefixes = new Map([...names.prefixes, [second, stands]]);
    return takeNames(tokens.slice(3), { ...names, prefixes });
  }
  if (['@base', 'BASE'].includes(keyword)) {
    const base = whole(second, names.base);
    return takeNames(tokens.slice(2), { ...names, base });
  }
  return { names, rest: tokens };
}

/** The statements about the one address that a sentence begins with. */
function statementsOf(sentence: readonly TurtleToken[], names: Names): readonly Statement[] {
  const place = (token: TurtleToken | undefined): Address | undefined => {
    const address = token === undefined ? undefined : addressOf(token, names);
    return token === undefined || address === undefined ? undefined : { ...token, address, names };
  };
  const [first, ...rest] = sentence;
  const subject = place(first)?.address;
  if (subject === undefined) {
    return [];
  }
  return splitAt(rest, ';').flatMap(([verb, ...values]) => {
    const property =
      verb?.kind === 'abbreviation' ? { ...verb, address: RDF_TYPE, names } : place(verb);
    return property === undefined
      ? []
      : splitAt(values, ',').map(([value, ...more]) => ({
          subject,
          property,
          value: more.length === 0 ? place(value) : undefined,
        }));
  });
}

/** Find where each address and each statement of a text stands, or say why it has no tokens of Turtle. */
export function layoutOf(text: string): Result<Layout, TurtleTokenError> {
  const tokens = turtleTokens(text);
  if (!tokens.ok) {
    return tokens;
  }
  const addresses: Address[] = [];
  const statements: Statement[] = [];
  let names: Names = { prefixes: new Map() };
  for (const sentence of splitAt(tokens.value, '.')) {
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
  return ok({ addresses, statements });
}

/**
 * Type an address of a known start as it is typed at a place: whole where that one is, and else by
 * the prefix of that one, or by another that has this start.
 */
export function typedLike(
  { kind, prefix: own, names }: Address,
  start: string,
  name: string,
): string {
  const known = [...names.prefixes].filter(([, stands]) => stands === start);
  const [prefix] = known.find(([one]) => one === own) ?? known[0] ?? [];
  return prefix === undefined || kind === 'IRI' ? `<${start}${name}>` : `${prefix}:${name}`;
}
