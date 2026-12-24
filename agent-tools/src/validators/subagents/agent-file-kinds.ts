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
 * Both may be left out. No `README.md` is checked, since it is of no kind.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';

import { readTurtle } from '../../plans/build-graph.js';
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

const readComponent = ({ path, text }: TextFile): Result<Said, string> => {
  const lines = text.split('\n');
  if (lines[0] !== FRONTMATTER_FENCE_LINE) {
    return ok({ path });
  }
  const closing = lines.indexOf(FRONTMATTER_FENCE_LINE, 1);
  if (closing === -1) {
    return err(`${path}: frontmatter block never closes`);
  }
  const value = readFrontMatter(lines.slice(1, closing).join('\n'));
  if (!value.ok) {
    return err(`${path}: ${value.error}`);
  }
  const parsed = componentFrontMatter.safeParse(value.value);
  return parsed.success
    ? ok({ path, ...parsed.data })
    : err(`${path}: ${firstZodIssue(parsed.error, 'invalid front matter')}`);
};

const definitionName = (path: string): string => posix.basename(path, '.md');

/** A definition whose declaration cannot be read says nothing here: the check that reads it refuses it. */
const readDefinition = ({ path, text }: TextFile): Said => {
  const head = readSubagentDeclaration(definitionName(path), text);
  return head.ok && head.value.kind === 'declared'
    ? { path, node: head.value.declaration.node, role: head.value.declaration.role }
    : { path };
};

const nodeIssues = (
  { path, node }: Said,
  places: readonly KindPlace[],
  termsPath: string,
): string[] => {
  if (node === undefined) {
    return [];
  }
  const [narrowest] = places
    .filter(({ foundIn }) => path.startsWith(foundIn))
    .toSorted((a, b) => b.foundIn.length - a.foundIn.length);
  if (narrowest === undefined) {
    return [`${path}: says \`node: ${node}\`, and no kind is found in its folder (${termsPath})`];
  }
  const { kind } = narrowest;
  return node === kind
    ? []
    : [
        `${path}: says \`node: ${node}\`, and a file in its folder is a ${kind}: write \`node: ${kind}\` (${termsPath})`,
      ];
};

const roleIssues = ({ path, role }: Said, allowed: RoleList, register: TextFile): string[] => {
  if (role === undefined) {
    return [];
  }
  const said = role.toLowerCase();
  if (!allowed.roles.has(said)) {
    return [
      `${path}: says \`role: ${role}\`, which is no role: the roles are ${[...allowed.roles].join(', ')} (${allowed.label})`,
    ];
  }
  const given = rolesInRegister(register, definitionName(path));
  return given.roles.size === 0 || given.roles.has(said)
    ? []
    : [
        `${path}: says \`role: ${role}\`, and ${given.label} gives it the role ${[...given.roles].join(', ')}`,
      ];
};

/**
 * Every agent file that says a wrong kind or a wrong role.
 *
 * @param args - The definitions, the components and the three texts that hold the right words.
 * @returns One issue for the terms where they cannot be read, for each component whose front matter
 *   cannot, for each wrong kind and for each wrong role; empty when every file is right. The list
 *   of roles, where it cannot be read, and a definition that the register gives no role, or more
 *   than one, are refused by the check of the lists of roles or of the listings.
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
  const definitions = templates.map(readDefinition);
  const read = components
    .filter(({ path }) => posix.basename(path) !== 'README.md')
    .map(readComponent);
  return [
    ...(places.ok ? [] : [places.error]),
    ...read.flatMap((component) => (component.ok ? [] : [component.error])),
    ...[
      ...definitions,
      ...read.flatMap((component) => (component.ok ? [component.value] : [])),
    ].flatMap((said) => (places.ok ? nodeIssues(said, places.value, terms.path) : [])),
    ...definitions.flatMap((said) => (allowed.ok ? roleIssues(said, allowed.value, register) : [])),
  ];
};
