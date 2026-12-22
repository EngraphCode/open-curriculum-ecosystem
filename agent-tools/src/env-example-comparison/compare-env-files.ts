/**
 * What a real env file lacks, holds in another place, or has that its example does not name.
 */
import { NO_SECTION, parseEnvFile, type EnvName, type EnvOutline } from './parse-env-file.js';
import { maskUnpublished } from './published-words.js';

/** One example and the real file beside it, as text. */
export interface EnvFilePair {
  readonly example: string;
  readonly real: string;
}

/** How the comparison is shown. */
export interface ComparisonOptions {
  /** The words that may be shown when they come from the real file. */
  readonly published: ReadonlySet<string>;
  /** Whether to list the comments that only one of the files holds. */
  readonly withComments: boolean;
}

/** Each name, and where its file holds it, in the file's order. */
type NamePlaces = ReadonlyMap<string, EnvName>;

/** The first place of each name; a set one goes before a commented-out one. */
function byName(names: readonly EnvName[]): NamePlaces {
  const places = new Map<string, EnvName>();
  for (const entry of names) {
    const known = places.get(entry.name);
    if (known === undefined || (entry.set && !known.set)) {
      places.set(entry.name, entry);
    }
  }
  return new Map([...places].sort(([, a], [, b]) => a.line - b.line));
}

/** Of two runs of names, the longer; the first when they are equal. */
function longer(a: readonly string[], b: readonly string[]): readonly string[] {
  return b.length > a.length ? b : a;
}

/** The longest run of names that both lists hold in the same order. */
function sameOrder(a: readonly string[], b: readonly string[]): ReadonlySet<string> {
  let best: (readonly string[])[] = [[], ...b.map(() => [])];
  for (const name of a) {
    const next: (readonly string[])[] = [[]];
    for (const [index, other] of b.entries()) {
      const extended = other === name ? [...(best[index] ?? []), name] : [];
      next.push(longer(longer(best[index + 1] ?? [], next[index] ?? []), extended));
    }
    best = next;
  }
  return new Set(best.at(-1));
}

/** A title and its items, indented; nothing when there are no items. */
function group(title: string, items: readonly string[]): readonly string[] {
  return items.length === 0 ? [] : [`  ${title}`, ...items.map((item) => `    ${item}`)];
}

/** `section`, as it reads after "under". */
function sectionTitle(section: string): string {
  return section === NO_SECTION ? NO_SECTION : `"${section}"`;
}

/** The groups for names that only one of the files holds. */
function namesInOneFile(
  inExample: NamePlaces,
  inReal: NamePlaces,
  published: ReadonlySet<string>,
): readonly string[] {
  const missing = [...inExample.values()].filter(({ name }) => !inReal.has(name));
  const unnamed = [...inReal.values()].filter(({ name }) => !inExample.has(name));
  return [
    ...group(
      'The real file lacks:',
      missing.map(
        ({ name, set, section }) =>
          `${name} (${set ? 'set' : 'commented out'} in the example, under ${sectionTitle(section)})`,
      ),
    ),
    ...group(
      'The example does not name:',
      unnamed.map(({ name, line }) => {
        const shown = published.has(name) ? name : 'a name that no tracked file holds';
        return `${shown}, line ${String(line)}`;
      }),
    ),
  ];
}

/** The groups for names that both files hold, in different places or states. */
function namesInBothFiles(inExample: NamePlaces, inReal: NamePlaces): readonly string[] {
  const shared = [...inExample.values()].flatMap((entry) => {
    const found = inReal.get(entry.name);
    return found === undefined ? [] : [{ entry, found }];
  });
  const realOrder = [...inReal.keys()].filter((name) => inExample.has(name));
  const inOrder = sameOrder(
    shared.map(({ entry }) => entry.name),
    realOrder,
  );
  return [
    ...group(
      'Set in the example, commented out in the real file:',
      shared.filter(({ entry, found }) => entry.set && !found.set).map(({ entry }) => entry.name),
    ),
    ...group(
      'In another order in the real file:',
      realOrder.filter((name) => !inOrder.has(name)),
    ),
    ...group(
      'Under another section in the real file:',
      shared
        .filter(({ entry, found }) => entry.section !== found.section)
        .map(
          ({ entry }) => `${entry.name} (the example has it under ${sectionTitle(entry.section)})`,
        ),
    ),
  ];
}

/** The groups that compare comments; a word of the real file's that is not published is masked. */
function compareComments(
  example: EnvOutline,
  real: EnvOutline,
  published: ReadonlySet<string>,
): readonly string[] {
  const inExample = new Set(example.comments.map(({ text }) => text));
  const inReal = new Set(real.comments.map(({ text }) => text));
  return [
    ...group(
      'Comments the real file lacks:',
      [...inExample].filter((text) => !inReal.has(text)),
    ),
    ...group(
      'Comments only the real file holds (read them before you pass them on):',
      real.comments
        .filter(({ text }) => !inExample.has(text))
        .map(({ text, line }) => `line ${String(line)}: ${maskUnpublished(text, published)}`),
    ),
  ];
}

/** The groups that say which lines of the real file were not read, by number alone. */
function unreadLines({ unread, stoppedAt }: EnvOutline): readonly string[] {
  return [
    ...group(
      'Not a name, a comment or a blank in the real file:',
      unread.map((line) => `line ${String(line)}`),
    ),
    ...group(
      'The real file was read no further than a quote that never closes:',
      stoppedAt === undefined ? [] : [`line ${String(stoppedAt)}`],
    ),
  ];
}

/**
 * The differences between an example and the real file beside it, as lines to show.
 *
 * @param pair - The text of the two files
 * @param options - What may be shown
 * @returns Lines that hold no value, and no word of the real file that is not published
 */
export function compareEnvFiles(pair: EnvFilePair, options: ComparisonOptions): readonly string[] {
  const example = parseEnvFile(pair.example);
  const real = parseEnvFile(pair.real);
  const inExample = byName(example.names);
  const inReal = byName(real.names);
  const differences = [
    ...namesInOneFile(inExample, inReal, options.published),
    ...namesInBothFiles(inExample, inReal),
    ...(options.withComments ? compareComments(example, real, options.published) : []),
    ...unreadLines(real),
  ];
  return differences.length === 0 ? ['  No difference.'] : differences;
}
