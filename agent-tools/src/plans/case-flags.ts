/**
 * How the run of the cases is called.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../core/parse-flags.js';
import { TimeSchema } from './expectation.js';
import { PRINT_FILES } from './prints.js';
import { ALL_CASES_FOLDER, BASE_FOLDER, CASES_FOLDER } from './read-cases.js';
import { ONTOLOGY_FOLDER, THEMES_PATH } from './read-ontology.js';

/** The name that the command says its results under. */
export const NAME = 'validate-planning-ontology';
const COMMAND = `pnpm --filter @oaknational/agent-tools ${NAME}`;

/** How the command is called. */
export const USAGE = `Usage: ${COMMAND} [--cases <case>,...] [--shapes <file>,...]
       ${COMMAND} --query <file> [--cases <case>] [--now <time>]

Runs cases against the rules of the planning ontology. A case is a folder with a case.json and
the plans of each repository in it, which are laid over ${BASE_FOLDER}.
A plan replaces the one of the base set at the same path, such as alpha/work-plans/work-plan-5.md.
A case may hold an extra.ttl, data that the rules see beside the plans. The themes are read from
the themes.ttl of the base set.
A case is refused when a rule fires that it does not name, or one that it names does not, at
that place and with that severity. So is one with a rule whose query is itself at fault.
With the cases, ${THEMES_PATH} is compared with the page of impact
areas, which it has to copy.

A run of every case takes in, from ${ALL_CASES_FOLDER}:
  rules/<case>/         The cases of the rules.
  prints/<case>/        Cases that also hold what has to be printed, a file for each section:
                        ${PRINT_FILES.slice(0, 4).join(', ')},
                        ${PRINT_FILES.slice(4).join(', ')}.
  parts/<name>.json     Lists of single changes to the base set, each a case.
  lists/<name>.json     Lists of the rows and the rules that have to be proved. The run fails when
                        one is not, when a rule is on no list, whether or not it fires, or when a
                        case cites a row that is on no list.

In a repository's folder, of a case or of the base set, each file whose name ends in .md is a plan,
but for a README.md, which is passed over. Any other file there is refused, and so are whatever
else stands in a case or beside one, and a symbolic link. A .DS_Store is passed over.

Options (none is required, and each is given once). A path is from the repository's root, or a whole one:
  --cases <case>,...    The name of each case, of a rule or of a print, or the path of its folder,
                        anywhere. A path has a / in it.
                        Default: every folder of ${CASES_FOLDER}, and the prints,
                        the parts and the lists beside it. A smaller run is held to no list.
  --shapes <file>,...   The files of the rules: .ttl for shapes, .rq for a rule that is a query.
                        They have to be complete in themselves. "none" runs the loader alone.
                        Default: every file of ${ONTOLOGY_FOLDER}/shapes
                        and ${ONTOLOGY_FOLDER}/queries/rules
  --query <file>        Print the rows of this one query, a SPARQL SELECT, over the base set, and
                        run no case. With one case in --cases, over the set of that case.
  --now <time>          The time that the query asks for as <urn:value:now>, with its zone, such as
                        2026-01-02T09:00:00Z.
  --help                Print this.

Exit codes: 0 when every case is as it says and the themes are those of the page, 1 when one is
not, 2 when the cases could not be run. With --query: 0 with the rows, 1 when a plan of the set is
refused, 2 when the query could not be run.

Example:
  ${COMMAND} --cases proof-reader-missing --shapes ${ONTOLOGY_FOLDER}/shapes/shared.ttl`;

/** A run of one query. */
export interface QueryAsked {
  readonly kind: 'query';
  /** The path of the query's file. */
  readonly file: string;
  /** The one case whose set it reads, in place of the base set. */
  readonly ofCase?: string;
  readonly now?: string;
}

/** What the command is asked to do. */
type Asked =
  | { readonly kind: 'help' }
  | QueryAsked
  | {
      readonly kind: 'cases';
      /** Every case, when none is named. */
      readonly cases?: readonly string[];
      /** Every rule, when no file is named. */
      readonly shapes?: readonly string[];
    };

/** The values of the flags, with each list in its parts. */
interface Given {
  readonly cases?: readonly string[];
  readonly shapes?: readonly string[];
  readonly now?: string;
}

/** The parts of a flag's list with commas, or nothing when the flag was not given. */
function listOf(
  flag: string,
  given: readonly string[] = [],
): Result<readonly string[] | undefined, string> {
  return given.length > 1
    ? err(`Invalid flags: --${flag} is given twice. Give it once, with commas in its list.`)
    : ok(given[0]?.split(','));
}

/** The value of a flag that takes one, or nothing when the flag was not given. */
function onlyOne(flag: string, given: readonly string[] = []): Result<string | undefined, string> {
  return given.length > 1
    ? err(`Invalid flags: --${flag} is given twice. Give it once.`)
    : ok(given[0]);
}

/** Take each list with commas apart. */
function readLists(
  given: Readonly<Record<'cases' | 'shapes', readonly string[] | undefined>>,
): Result<Given, string> {
  const cases = listOf('cases', given.cases);
  if (!cases.ok) {
    return cases;
  }
  return map(listOf('shapes', given.shapes), (shapes) => ({
    ...(cases.value !== undefined && { cases: cases.value }),
    ...(shapes !== undefined && { shapes }),
  }));
}

function readQueryFlags(file: string, { cases, shapes, now }: Given): Result<Asked, string> {
  const [ofCase, ...more] = cases ?? [];
  if (more.length > 0) {
    return err('Invalid flags: --query reads one set. Give --cases one case, or leave it out.');
  }
  if (shapes !== undefined) {
    return err('Invalid flags: --query runs no rule. Leave --shapes out.');
  }
  if (now !== undefined && !TimeSchema.safeParse(now).success) {
    return err(
      `Invalid flags: --now is given "${now}". It takes a time with its zone, such as 2026-01-02T09:00:00Z.`,
    );
  }
  return ok({
    kind: 'query',
    file,
    ...(ofCase !== undefined && { ofCase }),
    ...(now !== undefined && { now }),
  });
}

function readCaseRunFlags({ cases, shapes, now }: Given): Result<Asked, string> {
  if (now !== undefined) {
    return err('Invalid flags: --now is for --query. A case names its own time.');
  }
  const files = shapes?.join(',') === 'none' ? [] : shapes;
  return ok({
    kind: 'cases',
    ...(cases !== undefined && { cases }),
    ...(files !== undefined && { shapes: files }),
  });
}

/** Read the flags, or say what is wrong with them. */
export function readCaseFlags(argv: readonly string[]): Result<Asked, string> {
  const flags = parseFlags({
    args: [...argv],
    options: {
      cases: { type: 'string', multiple: true },
      shapes: { type: 'string', multiple: true },
      query: { type: 'string', multiple: true },
      now: { type: 'string', multiple: true },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  const { cases, shapes, help } = flags.value;
  if (help === true) {
    return ok({ kind: 'help' });
  }
  const query = onlyOne('query', flags.value.query);
  if (!query.ok) {
    return query;
  }
  const now = onlyOne('now', flags.value.now);
  if (!now.ok) {
    return now;
  }
  const lists = readLists({ cases, shapes });
  if (!lists.ok) {
    return lists;
  }
  const given: Given = { ...lists.value, ...(now.value !== undefined && { now: now.value }) };
  return query.value === undefined ? readCaseRunFlags(given) : readQueryFlags(query.value, given);
}
