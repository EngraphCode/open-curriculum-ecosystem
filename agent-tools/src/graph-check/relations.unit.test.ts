/**
 * Proves, with a made-up ontology about the books of a lending library, what the relations of an ontology may make
 * of the files: a text, a class, and what is made from that.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { expect, it } from 'vitest';

import { checkFiles } from './check-files.js';
import { OWN, OWN_RULES, type TextFile } from './types.js';

const RULES = 'https://example.org/books-rules#';
const PREFIXES = `@prefix b: <https://example.org/books#> .
@prefix rule: <${RULES}> .
@prefix own: <${OWN}> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
`;

const turtle = (path: string, text: string): TextFile => ({ path, text: PREFIXES + text });

const relation = (name: string, text: string): TextFile => ({
  path: `queries/relations/${name}.rq`,
  text: PREFIXES.replaceAll(/@prefix (.*) \.\n/gu, 'PREFIX $1\n') + text,
});

const TERMS = turtle(
  'books.ttl',
  `b:LongBook a owl:Class . b:onShelf a owl:ObjectProperty . b:bears a owl:ObjectProperty .
   b:pages a owl:DatatypeProperty . b:standsIn a owl:DatatypeProperty .
   own:holds a owl:ObjectProperty . own:path a owl:DatatypeProperty .`,
);
const SHAPES = turtle(
  'shapes/books.ttl',
  `rule:long a sh:NodeShape ; sh:targetClass b:LongBook ; sh:property rule:has-index .
   rule:has-index a sh:PropertyShape ; sh:path b:index ; sh:minCount 1 ; sh:message "A long book has an index." .
   rule:bearer a sh:NodeShape ; sh:targetSubjectsOf b:bears ; sh:property rule:is-strong .
   rule:is-strong a sh:PropertyShape ; sh:path b:strong ; sh:minCount 1 ; sh:message "It bears a long book." .
   rule:placed a sh:NodeShape ; sh:targetSubjectsOf b:standsIn ; sh:property rule:in-shelf .
   rule:in-shelf a sh:PropertyShape ; sh:path b:standsIn ; sh:pattern "^shelf/" ; sh:message "It stands elsewhere." .`,
);
const STANDS_IN = relation(
  'stands-in',
  'CONSTRUCT { ?thing b:standsIn ?path } WHERE { ?file own:holds ?thing ; own:path ?path }',
);
/** Its name puts it before the one that gives the class. */
const BEARS = relation(
  'bears',
  'CONSTRUCT { ?shelf b:bears ?book } WHERE { ?book a b:LongBook ; b:onShelf ?shelf }',
);
const LONG = relation(
  'long',
  'CONSTRUCT { ?book a ?class } WHERE { ?book b:pages ?pages FILTER(?pages > 500) BIND(b:LongBook AS ?class) }',
);

/** A file with one book, which stands on a shelf. */
const shelved = (pages: number): TextFile =>
  turtle('shelf/a.ttl', `b:clarissa b:pages ${String(pages)} ; b:onShelf b:top .`);

const notRun = (path: string) => ({ rule: OWN_RULES.ruleNotRun, subject: path });

async function findingsOf(file: TextFile, relations: readonly TextFile[]) {
  const checked = await checkFiles({
    ontology: [TERMS, SHAPES, ...relations],
    files: [file],
    before: [],
    now: '2027-01-02T10:00:00Z',
  });
  return unwrapOrThrow(checked).findings;
}

it('may say of each thing the path of its file, as a text', async () => {
  const book = 'b:emma b:pages 400 .';

  expect(await findingsOf(turtle('shelf/emma.ttl', book), [STANDS_IN])).toStrictEqual([]);
  expect(await findingsOf(turtle('attic/emma.ttl', book), [STANDS_IN])).toMatchObject([
    { rule: `${RULES}in-shelf`, files: ['attic/emma.ttl'] },
  ]);
});

it('may give a class, for which a shape and another relation then ask', async () => {
  expect(await findingsOf(shelved(400), [BEARS, LONG])).toStrictEqual([]);
  const found = await findingsOf(shelved(1500), [BEARS, LONG]);
  expect(found.map(({ rule }) => rule).toSorted((a, b) => a.localeCompare(b))).toStrictEqual([
    `${RULES}has-index`,
    `${RULES}is-strong`,
  ]);
});

it('says of a relation that it did not run, where the one that it waits for failed', async () => {
  const failing = { ...LONG, text: LONG.text.replace('b:LongBook AS', '"long" AS') };
  const found = await findingsOf(shelved(1500), [BEARS, failing]);

  expect(found.toSorted((a, b) => a.subject.localeCompare(b.subject))).toMatchObject([
    notRun(BEARS.path),
    notRun(LONG.path),
  ]);
});
