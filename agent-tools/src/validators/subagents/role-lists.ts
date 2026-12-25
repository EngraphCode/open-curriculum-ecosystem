/**
 * Check that the three lists of roles agree.
 *
 * - The list for people says what each role does: the headings under "The Roles" in
 *   `.agent/sub-agents/roles.md`.
 * - The list for programs holds the roles that a usage event may name: the things of the class
 *   `usage:Role` in `.agent/ontologies/usage-events/roles.ttl`.
 * - The register says which agent definition has which role: the items that open with a role in
 *   bold under "Roles" in `.agent/sub-agents/README.md`.
 *
 * Roles are compared without regard to capitals.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readTurtle } from '../../plans/build-graph.js';
import type { TextFile } from '../../plans/file-system.js';
import { RDF_TYPE, RDFS_LABEL } from '../../plans/vocabulary.js';
import { USAGE } from '../../usage-events/vocabulary.js';

import {
  type AgentDefinition,
  backtickedNames,
  isNamed,
  markdownSection,
} from './agent-definition-listings.js';

const PEOPLE_SECTION = 'The Roles';
const REGISTER_SECTION = 'Roles';
const ROLE_CLASS = `${USAGE}Role`;

/** The one role that only the list for people has: the owner runs no session, so no event names it. */
const OWNER = 'owner';

const WHAT_TO_DO = 'see "Add or Change a Role" in .agent/sub-agents/roles-and-agents.md';

/** The inputs of {@link getRoleListIssues}. */
export interface GetRoleListIssuesArgs {
  readonly definitions: readonly AgentDefinition[];
  /** `.agent/sub-agents/roles.md` */
  readonly forPeople: TextFile;
  /** `.agent/ontologies/usage-events/roles.ttl` */
  readonly forPrograms: TextFile;
  /** `.agent/sub-agents/README.md` */
  readonly register: TextFile;
}

/** The roles of one list, in small letters, and what a refusal calls that list. */
export interface RoleList {
  readonly label: string;
  readonly roles: ReadonlySet<string>;
}

/** One item of the register that gives a role to the names in it. */
interface RegisterItem {
  readonly role: string;
  readonly names: ReadonlySet<string>;
}

const readForPeople = ({ path, text }: TextFile): Result<RoleList, string> => {
  const section = markdownSection(text, PEOPLE_SECTION);
  if (section === undefined) {
    return err(`${path}: has no "## ${PEOPLE_SECTION}" section`);
  }
  const headings = [...section.matchAll(/^### (.+)$/gmu)].map((match) => match[1] ?? '');
  return headings.length === 0
    ? err(`${path}: names no role under "## ${PEOPLE_SECTION}"`)
    : ok({ label: path, roles: new Set(headings.map((role) => role.trim().toLowerCase())) });
};

/**
 * The roles of the list for programs. One with no label goes by its address, so that it is refused
 * and not passed over.
 */
export const readForPrograms = (file: TextFile): Result<RoleList, string> => {
  const read = readTurtle([file]);
  if (!read.ok) {
    return err(read.error.message);
  }
  const quads = read.value;
  const roles = quads
    .filter(({ predicate, object }) => predicate.value === RDF_TYPE && object.value === ROLE_CLASS)
    .flatMap(({ subject }) => {
      const labels = quads
        .filter(
          (quad) => quad.subject.value === subject.value && quad.predicate.value === RDFS_LABEL,
        )
        .map(({ object }) => object.value);
      return labels.length === 0 ? [subject.value] : labels;
    });
  return roles.length === 0
    ? err(`${file.path}: names no role`)
    : ok({ label: file.path, roles: new Set(roles.map((role) => role.toLowerCase())) });
};

/**
 * An item ends at the next item that is not indented, or at an empty line, so a list inside an item
 * belongs to it. One that opens with no bold word gives no role.
 */
const registerItems = (section: string): readonly RegisterItem[] =>
  section.split(/\n(?=- )|\n[ \t]*\n/u).flatMap((block) => {
    const role = /^- \*\*([^*]+)\*\*/u.exec(block)?.[1];
    return role === undefined
      ? []
      : [{ role: role.trim().toLowerCase(), names: backtickedNames(block) }];
  });

/** What a refusal calls the register. */
const registerLabel = ({ path }: TextFile): string => `${path} §${REGISTER_SECTION} (the register)`;

/** The body of the register; empty where its file has no such section. */
const registerSection = ({ text }: TextFile): string =>
  markdownSection(text, REGISTER_SECTION) ?? '';

/** The roles that the register gives an agent definition by its own name, and what it is called. */
export const rolesInRegister = (register: TextFile, definition: string): RoleList => ({
  label: registerLabel(register),
  roles: new Set(
    registerItems(registerSection(register))
      .filter(({ names }) => names.has(definition))
      .map(({ role }) => role),
  ),
});

const rolesNotIn = (other: RoleList, from: RoleList): readonly string[] =>
  [...from.roles].filter((role) => !other.roles.has(role));

/** A refusal for each role of `from` that `other` lacks. */
const lackingIssues = (other: RoleList, from: RoleList): string[] =>
  rolesNotIn(other, from).map(
    (role) => `${other.label}: lacks the role \`${role}\`, which ${from.label} has: ${WHAT_TO_DO}`,
  );

/** A refusal for each role that only the register names: the fault may be a bold phrase that is no role. */
const unknownRoleIssues = (registered: RoleList, programs: RoleList): string[] =>
  rolesNotIn(programs, registered).map(
    (role) =>
      `${registered.label}: names the role \`${role}\`, which ${programs.label} does not have`,
  );

/**
 * A definition has the roles of every item that names it or a variant of it, but an item that names
 * only a variant does not give the definition its role. One that the section does not name at all is
 * refused by the check of the listings.
 */
const definitionIssues = (
  label: string,
  section: string,
  definitions: readonly AgentDefinition[],
): string[] => {
  const items = registerItems(section);
  const named = backtickedNames(section);
  return definitions.flatMap((definition) => {
    const gives = `${label}: gives the agent definition \`${definition.name}\``;
    if (!items.some(({ names }) => names.has(definition.name))) {
      return isNamed(definition, named)
        ? [`${gives} no role: no item that opens with a role in bold names it`]
        : [];
    }
    const roles = new Set(
      items.filter(({ names }) => isNamed(definition, names)).map(({ role }) => role),
    );
    return roles.size > 1 ? [`${gives} more than one role: ${[...roles].join(', ')}`] : [];
  });
};

/**
 * Every place where the lists of roles do not agree.
 *
 * @param args - The agent definitions, and the three lists as text.
 * @returns One issue for each list that cannot be read or names no role, for each role that a
 *   list lacks, and for each definition that the register names and does not give one role; empty
 *   when the lists agree. A register without its section is refused by the check of the listings.
 */
export const getRoleListIssues = ({
  definitions,
  forPeople,
  forPrograms,
  register,
}: GetRoleListIssuesArgs): string[] => {
  const people = readForPeople(forPeople);
  const programs = readForPrograms(forPrograms);
  const section = registerSection(register);
  const registered: RoleList = {
    label: registerLabel(register),
    roles: new Set(registerItems(section).map(({ role }) => role)),
  };
  const withoutOwner = (list: RoleList): RoleList => ({
    ...list,
    roles: new Set([...list.roles].filter((role) => role !== OWNER)),
  });
  return [
    ...[people, programs].flatMap((list) => (list.ok ? [] : [list.error])),
    ...(people.ok && programs.ok
      ? [
          ...lackingIssues(programs.value, withoutOwner(people.value)),
          ...lackingIssues(people.value, programs.value),
        ]
      : []),
    ...(programs.ok ? unknownRoleIssues(registered, programs.value) : []),
    ...definitionIssues(registered.label, section, definitions),
  ];
};
