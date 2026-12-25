import { basename } from '../shell/interpreter-script.js';
import { isRunByFind } from './argv-options.js';
import { gitSubcommand, type PlacedCommand } from './command-place.js';
import { commandOf } from './command-reading.js';
import { EXCLUDES } from './env-file-print.js';
import { receivedWords } from './received-words.js';

/**
 * What a search of files (`git grep`, `git ls-files`, `grep`, `rg`, `find`)
 * looks at, read from its words: where it looks, the names it keeps to and the
 * names it leaves out.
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

/** The options with which no operand is the pattern. */
const LEAVES_NO_PATTERN = /^(?:-[ef]|--(?:regexp|file|files))$/u;

/** The options of a search that take a value, glued or as the next word. */
interface OptionTable {
  readonly short: RegExp;
  readonly long: ReadonlySet<string>;
}

/** The long options of every text search that take a value. */
const LONG = '--regexp --file --max-count --max-depth --after-context --before-context --context';

const longOptions = (names: string): ReadonlySet<string> => new Set(names.split(' '));

const TABLES: ReadonlyMap<string, OptionTable> = new Map([
  ['git grep', { short: /^-[^-ABCefm]*([ABCefm])(.*)$/u, long: longOptions(`${LONG} --threads`) }],
  [
    'git ls-files',
    {
      short: /^-[^-xX]*([xX])(.*)$/u,
      long: longOptions('--exclude --exclude-from --exclude-per-directory --with-tree --format'),
    },
  ],
  [
    'grep',
    {
      short: /^-[^-ABCDdefm]*([ABCDdefm])(.*)$/u,
      long: longOptions(
        `${LONG} --include --exclude --exclude-dir --exclude-from --label --devices --directories --binary-files`,
      ),
    },
  ],
  [
    'rg',
    {
      short: /^-[^-ABCEMTdefgjmrt]*([ABCEMTdefgjmrt])(.*)$/u,
      long: longOptions(
        `${LONG} --glob --iglob --type --type-not --type-add --type-clear --sort --sortr --color ` +
          '--colors --max-columns --max-filesize --threads --ignore-file --encoding --engine ' +
          '--replace --pre --pre-glob --context-separator --path-separator --field-match-separator ' +
          '--field-context-separator --regex-size-limit --dfa-size-limit --hostname-bin ' +
          '--hyperlink-format --generate',
      ),
    },
  ],
]);

/** An option as its word gives it, and whether its value is the next word. */
interface GivenOption {
  readonly option: Option;
  readonly takesNext: boolean;
}

function longOption(text: string, next: string, table: OptionTable | undefined): GivenOption {
  const equals = text.indexOf('=');
  if (equals !== -1) {
    return { option: [text.slice(0, equals), text.slice(equals + 1)], takesNext: false };
  }
  const takesNext = table?.long.has(text) === true;
  return { option: [text, takesNext ? next : ''], takesNext };
}

function shortOption(text: string, next: string, table: OptionTable | undefined): GivenOption {
  const [, letter, glued = ''] = table?.short.exec(text) ?? [];
  if (letter === undefined) {
    return { option: [text, ''], takesNext: false };
  }
  return { option: [`-${letter}`, glued || next], takesNext: glued === '' };
}

/** The operands and the options of a search. */
function readSearch(
  texts: readonly string[],
  command: string,
): { readonly operands: readonly string[]; readonly options: readonly Option[] } {
  const table = TABLES.get(command);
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
        ? longOption(text, next, table)
        : shortOption(text, next, table);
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
  const { operands, options } = readSearch(texts, `git ${name}`);
  const hasPattern = name === 'grep' && !options.some(([option]) => LEAVES_NO_PATTERN.test(option));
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
  const globs = valuesOf(/^(?:-g|--i?glob)$/u);
  return {
    only: [
      ...valuesOf(/^--include$/u),
      ...valuesOf(/^(?:-t|--type)$/u).map((type) => `*.${type}`),
      ...globs.filter((glob) => !glob.startsWith('!')),
    ].map(anywhere),
    without: [
      ...valuesOf(/^--exclude(?:-dir)?$/u),
      ...globs.filter((glob) => glob.startsWith('!')).map((glob) => glob.slice(1)),
    ],
  };
}

/** What `grep` and `rg` search; a `grep` that is given no place and does not recurse reads its input. */
function textSearch({ name, args, folder }: PlacedCommand): Search | undefined {
  const texts = receivedWords(args).map(({ text }) => text);
  const { operands, options } = readSearch(texts, name);
  const hasPattern = !options.some(([option]) => LEAVES_NO_PATTERN.test(option));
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
