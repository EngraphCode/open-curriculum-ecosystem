/**
 * Check the kind and the role that an agent file says at its head.
 *
 * - `node` is the kind of the file: the label of the kind that has the longest `agent:foundIn`
 *   beginning the file's path, in `.agent/ontologies/agent-files/agent-files.ttl`. The kinds are
 *   read from there, and none is named here.
 * - `role`, on a definition alone, is the role of its agent: one of the roles in
 *   `.agent/ontologies/usage-events/roles.ttl`, and the one that the register,
 *   `.agent/sub-agents/README.md` §Roles, gives the definition by its own name.
 *
 * Both are compared exactly. The labels of the roles, and the words of the register, are read in
 * small letters, so a role is written so.
 *
 * Each is asked for here, and not by the schema of the declaration, where both stay optional:
 * other programs read declarations too. No `README.md` is checked, since it is of no kind.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';

import { readTurtle } from '../../plans/read-turtle.js';
import type { TextFile } from '../../plans/file-system.js';
import { RDFS_LABEL } from '../../plans/vocabulary.js';
import { FRONTMATTER_FENCE_LINE } from '../../rule-declarations/frontmatter-lines.js';
import { line } from '../../subagent-declarations/declaration-scalars.js';
import { readSubagentDeclaration } from '../../subagent-declarations/read-subagent-declaration.js';
import { firstZodIssue } from '../../subagent-declarations/zod-issue.js';

import { readForPrograms, type RoleList, rolesInRegister } from './role-lists.js';

const FOUND_IN = 'https://example.org/oce/agent-files#foundIn';

/** The inputs of {@link getAgentFileKindIssues}. */
export interface GetAgentFileKindIssuesArgs {
  /** The agent definitions. */
  readonly templates: readonly TextFile[];
  /** The components, the perspectives among them. */
  readonly components: readonly TextFile[];
  /** `.agent/ontologies/agent-files/agent-files.ttl` */
  readonly terms: TextFile;
  /** `.agent/ontologies/usage-events/roles.ttl` */
  readonly forPrograms: TextFile;
  /** `.agent/sub-agents/README.md` */
  readonly register: TextFile;
}

/** One place where files of a kind are found. */
interface KindPlace {
  readonly kind: string;
  readonly foundIn: string;
}

/** What a file says of itself. */
interface Said {
  readonly path: string;
  readonly node?: string;
  readonly role?: string;
}

const componentFrontMatter = z.object({ node: line.optional() }).strict();

/** The place of each kind that has a label. A term that these terms only place has its label elsewhere. */
const readKindPlaces = (terms: TextFile): Result<readonly KindPlace[], string> => {
  const read = readTurtle([terms]);
  if (!read.ok) {
    return err(read.error.message);
  }
  const labels = new Map(
    read.value
      .filter(({ predicate }) => predicate.value === RDFS_LABEL)
      .map(({ subject, object }) => [subject.value, object.value]),
  );
  const places = read.value.flatMap(({ subject, predicate, object }) => {
    const kind = labels.get(subject.value);
    return predicate.value === FOUND_IN && kind !== undefined
      ? [{ kind, foundIn: object.value }]
      : [];
  });
  return places.length === 0
    ? err(`${terms.path}: gives no kind of agent file a label and a place`)
    : ok(places);
};

const readFrontMatter = (block: string): Result<unknown, string> => {
  try {
    return ok(parseYaml(block));
  } catch (error: unknown) {
    return err(
      `frontmatter is not YAML (${error instanceof Error ? error.message : String(error)})`,
    );
  }
};

/** The kind of the narrowest place that a path is in. */
const kindOf = (path: string, places: readonly KindPlace[]): string | undefined =>
  places
    .filter(({ foundIn }) => path.startsWith(foundIn))
    .toSorted((a, b) => b.foundIn.length - a.foundIn.length)[0]?.kind;

/** What the front matter of a component says, or why it cannot be read. */
const readComponentFields = (text: string): Result<Omit<Said, 'path'>, string> => {
  const lines = text.split('\n');
  if (lines[0] !== FRONTMATTER_FENCE_LINE) {
    return ok({});
  }
  const closing = lines.indexOf(FRONTMATTER_FENCE_LINE, 1);
  if (closing === -1) {
    return err('frontmatter block never closes');
  }
  const value = readFrontMatter(lines.slice(1, closing).join('\n'));
  if (!value.ok) {
    return value;
  }
  const parsed = componentFrontMatter.safeParse(value.value);
  return parsed.success ? ok(parsed.data) : err(firstZodIssue(parsed.error, 'invalid'));
};

/** A component whose front matter cannot be read is refused with what the front matter may be. */
const readComponent = (
  { path, text }: TextFile,
  places: readonly KindPlace[],
): Result<Said, string> => {
  const fields = readComponentFields(text);
  if (fields.ok) {
    return ok({ path, ...fields.value });
  }
  const kind = kindOf(path, places);
  const write = kind === undefined ? '' : `: write \`node: ${kind}\``;
  return err(`${path}: its front matter holds \`node\` alone${write} (${fields.error})`);
};

const definitionName = (path: string): string => posix.basename(path, '.md');

/** A definition whose declaration cannot be read is left out: the check that reads it refuses it. */
const readDefinition = ({ path, text }: TextFile): Said[] => {
  const head = readSubagentDeclaration(definitionName(path), text);
  if (!head.ok) {
    return [];
  }
  return head.value.kind === 'declared'
    ? [{ path, node: head.value.declaration.node, role: head.value.declaration.role }]
    : [{ path }];
};

/** What a file says in a field, as a refusal puts it. */
const saying = (field: 'node' | 'role', value: string | undefined): string =>
  value === undefined ? `says no \`${field}\`` : `says \`${field}: ${value}\``;

const nodeIssues = (
  { path, node }: Said,
  places: readonly KindPlace[],
  termsPath: string,
): string[] => {
  const said = saying('node', node);
  const kind = kindOf(path, places);
  if (kind === undefined) {
    return [`${path}: ${said}, and no kind is found in its folder (${termsPath})`];
  }
  if (node === kind) {
    return [];
  }
  // A block that opens in any other way is not read, so its file seems to say nothing.
  const where = node === undefined ? ', in front matter that opens on line 1 with `---` alone' : '';
  return [
    `${path}: ${said}, and a file in its folder is a ${kind}: write \`node: ${kind}\`${where} (${termsPath})`,
  ];
};

/** The register is asked first, since it names the one right role; the list, where it gives none. */
const roleIssues = (
  { path, role }: Said,
  allowed: Result<RoleList, string>,
  register: TextFile,
): string[] => {
  const said = saying('role', role);
  const given = rolesInRegister(register, definitionName(path));
  if (given.roles.size > 0) {
    const right = [...given.roles].join(', ');
    return role !== undefined && given.roles.has(role)
      ? []
      : [
          `${path}: ${said}, and ${given.label} gives it the role ${right}: write \`role: ${right}\``,
        ];
  }
  if (!allowed.ok || (role !== undefined && allowed.value.roles.has(role))) {
    return [];
  }
  const wrong = role === undefined ? said : `${said}, which is no role`;
  return [
    `${path}: ${wrong}: the roles are ${[...allowed.value.roles].join(', ')} (${allowed.value.label})`,
  ];
};

/**
 * Every agent file that says no kind or a wrong one, and every definition that does so of its role.
 *
 * @param args - The definitions, the components and the three texts that hold the right words.
 * @returns One issue for the terms where they cannot be read, for each component whose front matter
 *   cannot, for each kind and for each role that is missing or wrong; empty when every file is
 *   right. The list of roles, where it cannot be read, and a definition that the register gives no
 *   role, or more than one, are refused by the check of the lists of roles or of the listings.
 */
export const getAgentFileKindIssues = ({
  templates,
  components,
  terms,
  forPrograms,
  register,
}: GetAgentFileKindIssuesArgs): string[] => {
  const places = readKindPlaces(terms);
  const allowed = readForPrograms(forPrograms);
  const definitions = templates.flatMap(readDefinition);
  const read = components
    .filter(({ path }) => posix.basename(path) !== 'README.md')
    .map((file) => readComponent(file, places.ok ? places.value : []));
  return [
    ...(places.ok ? [] : [places.error]),
    ...read.flatMap((component) => (component.ok ? [] : [component.error])),
    ...[
      ...definitions,
      ...read.flatMap((component) => (component.ok ? [component.value] : [])),
    ].flatMap((said) => (places.ok ? nodeIssues(said, places.value, terms.path) : [])),
    ...definitions.flatMap((said) => roleIssues(said, allowed, register)),
  ];
};
