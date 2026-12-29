import { describe, expect, it } from 'vitest';

import type { AgentDefinition } from './agent-definition-listings.js';
import { getRoleListIssues } from './role-lists.js';

const PEOPLE = 'lists/roles.md';
const PROGRAMS = 'lists/roles.ttl';
const REGISTER = 'lists/README.md';
const IN_REGISTER = `${REGISTER} §Roles (the register)`;
const WHAT_TO_DO = 'see "Add or Change a Role" in .agent/sub-agents/roles-and-agents.md';

const PREFIXES = `@prefix usage: <https://terms.example.org/usage-events#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
`;

/** The list for people, with a heading for each role and one outside the section. */
const people = (...roles: readonly string[]): string => {
  const entries = roles.map((role) => `### ${role}\n\nWhat it does.\n`).join('\n');
  return `# Roles\n\n## The Roles\n\n${entries}\n## Checks\n\n### Not a Role\n`;
};

/** The list for programs, with a thing of the class for each role and one of another class. */
const programs = (...roles: readonly string[]): string => {
  const things = roles.map(
    (role) =>
      `usage:${role} a usage:Role ; rdfs:label "${role}"@en ; usage:platformName "an-agent" .`,
  );
  return `${PREFIXES}usage:high a usage:Effort ; rdfs:label "high"@en .\n${things.join('\n')}\n`;
};

const register = (body: string): string => `# Agents\n\n## Roles\n\n${body}\n\n## Rules\n\nNone.\n`;

const definition = (name: string, ...variants: readonly string[]): AgentDefinition => ({
  name,
  variants,
});

interface Lists {
  readonly definitions?: readonly AgentDefinition[];
  readonly people?: string;
  readonly programs?: string;
  readonly register?: string;
}

/** The refusals over three lists that agree, but for what the case gives. */
const issuesOf = (lists: Lists): string[] =>
  getRoleListIssues({
    definitions: lists.definitions ?? [],
    forPeople: { path: PEOPLE, text: lists.people ?? people('Owner', 'Planner', 'Runner') },
    forPrograms: { path: PROGRAMS, text: lists.programs ?? programs('planner', 'runner') },
    register: { path: REGISTER, text: lists.register ?? register('- **Planner**: `planner`.') },
  });

describe('the roles for people and the roles for programs', () => {
  it('agree whatever the capitals, with the owner in the list for people alone', () => {
    expect(issuesOf({})).toStrictEqual([]);
  });

  it('refuses a role that the list for programs lacks', () => {
    expect(issuesOf({ people: people('Owner', 'Planner', 'Runner', 'Intake') })).toStrictEqual([
      `${PROGRAMS}: lacks the role \`intake\`, which ${PEOPLE} has: ${WHAT_TO_DO}`,
    ]);
  });

  it('refuses a role that the list for people lacks', () => {
    expect(issuesOf({ programs: programs('planner', 'runner', 'intake') })).toStrictEqual([
      `${PEOPLE}: lacks the role \`intake\`, which ${PROGRAMS} has: ${WHAT_TO_DO}`,
    ]);
  });

  it('gives both refusals of a role that is named differently in each', () => {
    expect(issuesOf({ programs: programs('planner', 'courier') })).toStrictEqual([
      `${PROGRAMS}: lacks the role \`runner\`, which ${PEOPLE} has: ${WHAT_TO_DO}`,
      `${PEOPLE}: lacks the role \`courier\`, which ${PROGRAMS} has: ${WHAT_TO_DO}`,
    ]);
  });

  it('refuses a role for programs that has no label, by its address', () => {
    expect(
      issuesOf({ programs: `${programs('planner', 'runner')}usage:x a usage:Role .` }),
    ).toStrictEqual([
      `${PEOPLE}: lacks the role \`https://terms.example.org/usage-events#x\`, which ${PROGRAMS} has: ${WHAT_TO_DO}`,
    ]);
  });

  it('refuses a list for programs that is not Turtle, and names the file', () => {
    expect(issuesOf({ programs: 'usage:planner a' })).toStrictEqual([
      expect.stringMatching(/^lists\/roles\.ttl: ./u),
    ]);
  });

  it('refuses each list in which no role is found, and does not take the two as equal', () => {
    expect(issuesOf({ people: people(), programs: programs() })).toStrictEqual([
      `${PEOPLE}: names no role under "## The Roles"`,
      `${PROGRAMS}: names no role`,
    ]);
  });

  it('refuses a list for people without its section', () => {
    expect(issuesOf({ people: '# Roles\n\n### Planner\n' })).toStrictEqual([
      `${PEOPLE}: has no "## The Roles" section`,
    ]);
  });
});

describe('the register of which role each definition has', () => {
  it('passes when it gives each definition one role, over several lines and in later items', () => {
    const issues = issuesOf({
      definitions: [definition('planner'), definition('mapper'), definition('stage', 'stage-low')],
      register: register(
        '- **Planner**: `planner`.\n- **Runner**, one card exactly: `mapper`\n  and `stage`.\n\nTwo run off their tier:\n\n- `mapper` and `stage`, on another model.',
      ),
    });

    expect(issues).toStrictEqual([]);
  });

  it('passes when the names of a role stand in a list inside its item', () => {
    const issues = issuesOf({
      definitions: [definition('planner'), definition('mapper')],
      register: register('- **Planner**:\n  - `planner`, for plans;\n  - `mapper`, for maps.'),
    });

    expect(issues).toStrictEqual([]);
  });

  it('refuses a definition with a variant under another role', () => {
    const issues = issuesOf({
      definitions: [definition('planner', 'planner-low')],
      register: register('- **Planner**: `planner`.\n- **Runner**: `planner-low`.'),
    });

    expect(issues).toStrictEqual([
      `${IN_REGISTER}: gives the agent definition \`planner\` more than one role: planner, runner`,
    ]);
  });

  it('refuses a definition under two roles', () => {
    const issues = issuesOf({
      definitions: [definition('planner')],
      register: register('- **Planner**: `planner`.\n- **Runner**: `planner`.'),
    });

    expect(issues).toStrictEqual([
      `${IN_REGISTER}: gives the agent definition \`planner\` more than one role: planner, runner`,
    ]);
  });

  it.each([
    ['in a later item', '- **Planner**: `planner`.\n\n- `mapper`, on another model.'],
    ['in an item with no role after one with a role', '- **Planner**: `planner`.\n- `mapper`.'],
    [
      'in a paragraph after the list',
      '- **Planner**: `planner`.\n\nThe `mapper` is on another model.',
    ],
    ['by a variant alone', '- **Planner**: `planner`, `mapper-low`.'],
  ])('refuses a definition that the section names %s, under no role', (_where, body) => {
    const issues = issuesOf({
      definitions: [definition('planner'), definition('mapper', 'mapper-low')],
      register: register(body),
    });

    expect(issues).toStrictEqual([
      `${IN_REGISTER}: gives the agent definition \`mapper\` no role: no item that opens with a role in bold names it`,
    ]);
  });

  it('leaves a definition that the section does not name to the check of the listings', () => {
    expect(issuesOf({ definitions: [definition('mapper', 'mapper-low')] })).toStrictEqual([]);
  });

  it('refuses a role that the list for programs does not have', () => {
    expect(issuesOf({ register: register('- **Courier**: `courier`.') })).toStrictEqual([
      `${IN_REGISTER}: names the role \`courier\`, which ${PROGRAMS} does not have`,
    ]);
  });

  it('is still checked when the list for programs cannot be read', () => {
    const issues = issuesOf({
      definitions: [definition('planner')],
      programs: '',
      register: register('- **Planner**: `planner`.\n- **Runner**: `planner`.'),
    });

    expect(issues).toStrictEqual([
      `${PROGRAMS}: names no role`,
      expect.stringContaining('more than one role'),
    ]);
  });
});
