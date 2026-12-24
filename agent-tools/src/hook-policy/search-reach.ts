import { basename } from '../shell/interpreter-script.js';
import { isRunByFind } from './argv-options.js';
import { gitSubcommand, readingsOf, type PlacedCommand } from './command-place.js';
import { commandOf } from './command-reading.js';
import { EXCLUDES } from './env-file-print.js';
import type { FindProtected } from './protected-files.js';
import { receivedWords } from './received-words.js';

/**
 * Whether a search (`git grep`, `git ls-files`, `grep`, `rg`, `find`) can find
 * one of the policy's protected files: where it looks, the names it keeps to and
 * the names it leaves out.
 *
 * @packageDocumentation
 */

/** Where one search looks, each name written as the command gives it. */
export interface Search {
  readonly folder: string | undefined;
  /** The files and folders it starts from. */
  readonly places: readonly string[];
  /** The names it keeps to; none where it takes every file. */
  readonly only: readonly string[];
  readonly without: readonly string[];
}

/** An option of a search, with the word it takes. */
type Option = readonly [name: string, value: string];

/** The types of the files on the list, by the ends of their names and as `rg -t` names them. */
const LISTED_TYPES: ReadonlySet<string> = new Set(['md', 'markdown', 'json', 'yml', 'yaml']);

/** The long options of the searches that take the next word where no `=` gives the value. */
const LONG_WITH_VALUE =
  /^--(?:regexp|file|i?glob|type(?:-not)?|include|exclude(?:-dir)?|max-(?:count|depth)|(?:after-|before-)?context)$/u;

/** The options with which no operand is the pattern. */
const GIVES_PATTERN = /^(?:-[ef]|--(?:regexp|file|files))$/u;

/** The short options of each search that take a value, glued or as the next word. */
const SHORT_WITH_VALUE: ReadonlyMap<string, RegExp> = new Map([
  ['git', /^-[^-ABCefmxX]*([ABCefmxX])(.*)$/u],
  ['grep', /^-[^-ABCDdefm]*([ABCDdefm])(.*)$/u],
  ['rg', /^-[^-ABCEMTdefgjmrt]*([ABCEMTdefgjmrt])(.*)$/u],
]);

/** An option as its word gives it, and whether its value is the next word. */
interface GivenOption {
  readonly option: Option;
  readonly takesNext: boolean;
}

function longOption(text: string, next: string): GivenOption {
  const equals = text.indexOf('=');
  if (equals !== -1) {
    return { option: [text.slice(0, equals), text.slice(equals + 1)], takesNext: false };
  }
  const takesNext = LONG_WITH_VALUE.test(text);
  return { option: [text, takesNext ? next : ''], takesNext };
}

function shortOption(text: string, next: string, withValue: RegExp | undefined): GivenOption {
  const [, letter, glued = ''] = withValue?.exec(text) ?? [];
  if (letter === undefined) {
    return { option: [text, ''], takesNext: false };
  }
  return { option: [`-${letter}`, glued || next], takesNext: glued === '' };
}

/** The operands and the options of a search. */
function readSearch(
  texts: readonly string[],
  short: RegExp | undefined,
): { readonly operands: readonly string[]; readonly options: readonly Option[] } {
  const operands: string[] = [];
  const options: Option[] = [];
  for (let index = 0; index < texts.length; index += 1) {
    const text = texts[index] ?? '';
    if (text === '--') {
      return { operands: [...operands, ...texts.slice(index + 1)], options };
    }
    if (text.startsWith('-')) {
      const next = texts[index + 1] ?? '';
      const { option, takesNext } = text.startsWith('--')
        ? longOption(text, next)
        : shortOption(text, next, short);
      options.push(option);
      index += takesNext ? 1 : 0;
    } else {
      operands.push(text);
    }
  }
  return { operands, options };
}

/** A filter on names, which holds in every folder unless it names one. */
function anywhere(name: string): string {
  return name.includes('/') ? name : `*${name}`;
}

/** What `find` searches: its places, then the tests on a name, those it negates or prunes left out. */
function findSearch(texts: readonly string[], folder: string | undefined): Search {
  const from = texts.findIndex((text) => /^(?:-|[(!]$)/u.test(text));
  const places = from === -1 ? texts : texts.slice(0, from);
  const pruned = texts.lastIndexOf('-prune');
  const names = texts.flatMap((text, index) =>
    /^-i?(?:name|path|wholename)$/u.test(text)
      ? [
          {
            name: texts[index + 1] ?? '',
            isOut: index < pruned || /^(?:!|-not)$/u.test(texts[index - 1] ?? ''),
          },
        ]
      : [],
  );
  return {
    folder,
    places: places.length === 0 ? ['.'] : places,
    only: names.filter(({ isOut }) => !isOut).map(({ name }) => anywhere(name)),
    without: names.filter(({ isOut }) => isOut).map(({ name }) => name),
  };
}

/** The path of a git pathspec, without the marks before it. */
function pathOf(spec: string): string {
  return spec.replace(/^:(?:\([^)]*\)|[!^/]+)/u, '');
}

/** What `git grep` and `git ls-files` search: the folder they run in, by their pathspecs. */
function gitSearch(git: PlacedCommand): Search | undefined {
  const { name, args, folder } = gitSubcommand(git);
  if (name !== 'grep' && name !== 'ls-files') {
    return undefined;
  }
  const texts = receivedWords(args).map(({ text }) => text);
  const { operands, options } = readSearch(texts, SHORT_WITH_VALUE.get('git'));
  const hasPattern = name === 'grep' && !options.some(([option]) => GIVES_PATTERN.test(option));
  const specs = hasPattern ? operands.slice(1) : operands;
  return {
    folder,
    places: ['.'],
    only: specs.filter((spec) => !EXCLUDES.test(spec)).map(pathOf),
    without: specs.filter((spec) => EXCLUDES.test(spec)).map(pathOf),
  };
}

/** The names that the options of `grep` and `rg` keep to, and those they leave out. */
function filtersOf(options: readonly Option[]): Pick<Search, 'only' | 'without'> {
  const valuesOf = (names: RegExp): readonly string[] =>
    options.filter(([name]) => names.test(name)).map(([, value]) => value);
  const typesOf = (names: RegExp): readonly string[] => valuesOf(names).map((type) => `*.${type}`);
  const globs = valuesOf(/^(?:-g|--i?glob)$/u);
  return {
    only: [
      ...valuesOf(/^--include$/u),
      ...typesOf(/^(?:-t|--type)$/u),
      ...globs.filter((glob) => !glob.startsWith('!')),
    ].map(anywhere),
    without: [
      ...valuesOf(/^--exclude(?:-dir)?$/u),
      ...typesOf(/^(?:-T|--type-not)$/u),
      ...globs.filter((glob) => glob.startsWith('!')).map((glob) => glob.slice(1)),
    ],
  };
}

/** What `grep` and `rg` search; a `grep` that is given no place and does not recurse reads its input. */
function textSearch({ name, args, folder }: PlacedCommand): Search | undefined {
  const texts = receivedWords(args).map(({ text }) => text);
  const { operands, options } = readSearch(texts, SHORT_WITH_VALUE.get(name));
  const hasPattern = !options.some(([option]) => GIVES_PATTERN.test(option));
  const places = hasPattern ? operands.slice(1) : operands;
  const recurses =
    name === 'rg' || texts.some((text) => /^-(?:[a-zA-Z]*[rR]|-(?:dereference-)?rec)/u.test(text));
  if (places.length === 0 && !recurses) {
    return undefined;
  }
  return { folder, places: places.length === 0 ? ['.'] : places, ...filtersOf(options) };
}

/** The search that a command makes, or `undefined` for any other command. */
export function searchOf(command: PlacedCommand): Search | undefined {
  const { name, words, folder } = command;
  if (name === 'find' || isRunByFind(words)) {
    const texts = words.map(({ text }) => text);
    const after = texts.slice(texts.findIndex((text) => basename(text) === 'find') + 1);
    const runs = after.findIndex((text) => /^-(?:exec|ok)/u.test(text));
    return findSearch(runs === -1 ? after : after.slice(0, runs), folder);
  }
  if (name === 'git') {
    return gitSearch(command);
  }
  return (name === 'grep' || name === 'rg') && !commandOf(words).appendsArgs
    ? textSearch(command)
    : undefined;
}

/** Whether a name can only be that of a file of a type that no listed file has. */
function isOfOtherType(name: string): boolean {
  if (/(?:^|[*/])package\.json$/u.test(name)) {
    return true;
  }
  const types = /[^/]\.(\w+|\{[\w,]+\})$/u.exec(name)?.[1];
  return types?.split(/[{},]/u).some((type) => LISTED_TYPES.has(type)) === false;
}

/** The folder, or the file, that a name with wildcards starts from. */
function startOf(name: string): string {
  const wild = name.search(/[*?[{]/u);
  return wild === -1 ? name : name.slice(0, name.lastIndexOf('/', wild) + 1);
}

/** One name read from another. */
function under(place: string, name: string): string {
  return name.startsWith('/') ? name : `${place}/${name}`;
}

/** The first entry of the list whose files the search can find. */
export function entryReached(
  { folder, places, only, without }: Search,
  paths: readonly string[],
  findProtected: FindProtected,
): string | undefined {
  const left = without.map((name) => name.replace(/^(?:\.|\*{1,2})\//u, ''));
  if (left.includes('*.md')) {
    return undefined;
  }
  const roots = ['.', ...places];
  const leavesOut = (name: string, entry: string): boolean =>
    roots
      .flatMap((root) => readingsOf(under(root, name.replace(/\/\*{0,2}$/u, '')), folder))
      .some((path) => {
        const finding = findProtected(path, [entry], 'remove');
        return finding?.kind === 'held' || finding?.name === entry.replace(/\/$/u, '');
      });
  const starts = places
    .filter((place) => !isOfOtherType(place))
    .flatMap((place) =>
      (only.length === 0 ? [''] : only)
        .filter((name) => !isOfOtherType(name))
        .map((name) => under(startOf(place) || '.', startOf(name))),
    )
    .flatMap((start) => readingsOf(start, folder));
  return paths.find(
    (entry) =>
      starts.some((start) => findProtected(start, [entry], 'remove') !== undefined) &&
      !left.some((name) => leavesOut(name, entry)),
  );
}
