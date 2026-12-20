import { describe, expect, it } from 'vitest';

import {
  type AgentDefinition,
  CATALOGUE_EXCLUSIONS,
  getAgentDefinitionListingIssues,
  markdownSection,
} from './agent-definition-listings.js';

const README_PATH = '.agent/sub-agents/README.md';
const CATALOGUE_PATH = '.agent/memory/executive/invoke-code-experts.md';

const EXCLUDED = [...CATALOGUE_EXCLUSIONS];
const EXCLUDED_NAMES = EXCLUDED.map((name) => `\`${name}\``).join(', ');

/** The definitions under test beside every catalogue exclusion, so no exclusion is stale. */
const withExcluded = (definitions: readonly AgentDefinition[]): AgentDefinition[] => [
  ...definitions,
  ...EXCLUDED.map((name) => ({ name, variants: [] })),
];

/** A README whose two sections hold the given text and name every catalogue exclusion. */
const readme = (roster: string, roles: string): string =>
  `# Sub-agents\n\n## Roster\n\n${roster}; ${EXCLUDED_NAMES}\n\n## Roles\n\n${roles}; ${EXCLUDED_NAMES}\n\n## Dependency Rules\n\nNone.\n`;

describe('markdownSection', () => {
  it('returns the body under a level-two heading, up to the next level-two heading', () => {
    expect(markdownSection('# T\n\n## A\n\none\n\n### Sub\n\ntwo\n\n## B\n\nthree\n', 'A')).toBe(
      '\none\n\n### Sub\n\ntwo\n',
    );
  });

  it('runs to the end of the text when no later level-two heading follows', () => {
    expect(markdownSection('## A\nlast', 'A')).toBe('last');
  });

  it('is undefined when the heading is absent', () => {
    expect(markdownSection('## B\ntext', 'A')).toBeUndefined();
  });
});

describe('getAgentDefinitionListingIssues', () => {
  it('reports nothing when the register, the roster and the catalogue each name every definition', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([
        { name: 'code-expert', variants: [] },
        { name: 'architecture-expert', variants: ['architecture-expert-fred'] },
        { name: 'implementer', variants: [] },
      ]),
      readme: readme(
        '`code-expert`, `architecture-expert`, `implementer`',
        '`code-expert`, `architecture-expert`, `implementer`',
      ),
      catalogue: `\`code-expert\` and \`architecture-expert-fred\``,
    });

    expect(issues).toStrictEqual([]);
  });

  it('names the definition the register leaves out, even when the roster names it', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'code-expert', variants: [] }]),
      readme: readme('`code-expert`', 'none yet'),
      catalogue: `\`code-expert\``,
    });

    expect(issues).toStrictEqual([
      `${README_PATH} §Roles (the register): does not name the agent definition \`code-expert\` (.agent/sub-agents/templates/code-expert.md)`,
    ]);
  });

  it('names the definition the roster leaves out, even when the register names it', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'code-expert', variants: [] }]),
      readme: readme('none yet', '`code-expert`'),
      catalogue: `\`code-expert\``,
    });

    expect(issues).toStrictEqual([
      `${README_PATH} §Roster: does not name the agent definition \`code-expert\` (.agent/sub-agents/templates/code-expert.md)`,
    ]);
  });

  it('names a reviewer definition the catalogue leaves out', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'sentry-expert', variants: [] }]),
      readme: readme('`sentry-expert`', '`sentry-expert`'),
      catalogue: '',
    });

    expect(issues).toStrictEqual([
      `${CATALOGUE_PATH} (the executive catalogue): does not name the agent definition \`sentry-expert\` (.agent/sub-agents/templates/sentry-expert.md)`,
    ]);
  });

  it('does not ask the catalogue to name a definition it covers by class', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'implementer', variants: [] }]),
      readme: readme('`implementer`', '`implementer`'),
      catalogue: 'no names at all',
    });

    expect(issues).toStrictEqual([]);
  });

  it('accepts a fan-out definition named by one of its variants', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([
        {
          name: 'architecture-expert',
          variants: ['architecture-expert-barney', 'architecture-expert-wilma'],
        },
      ]),
      readme: readme('`architecture-expert-wilma`', '`architecture-expert`'),
      catalogue: `\`architecture-expert-barney\``,
    });

    expect(issues).toStrictEqual([]);
  });

  it('does not count a name that is only a prefix of another backticked name', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'code-expert', variants: [] }]),
      readme: readme('`code-expert-extra`', 'code-expert, unquoted'),
      catalogue: `\`code-expert\``,
    });

    expect(issues).toStrictEqual([
      `${README_PATH} §Roster: does not name the agent definition \`code-expert\` (.agent/sub-agents/templates/code-expert.md)`,
      `${README_PATH} §Roles (the register): does not name the agent definition \`code-expert\` (.agent/sub-agents/templates/code-expert.md)`,
    ]);
  });

  it('does not count a name that appears in the README outside the section', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([{ name: 'code-expert', variants: [] }]),
      readme: `${readme('`code-expert`', 'none')}\n\`code-expert\`\n`,
      catalogue: `\`code-expert\``,
    });

    expect(issues).toStrictEqual([
      `${README_PATH} §Roles (the register): does not name the agent definition \`code-expert\` (.agent/sub-agents/templates/code-expert.md)`,
    ]);
  });

  it('reports a missing section once, in place of every definition it would name', () => {
    const issues = getAgentDefinitionListingIssues({
      definitions: withExcluded([
        { name: 'code-expert', variants: [] },
        { name: 'type-expert', variants: [] },
      ]),
      readme: `## Roster\n\n\`code-expert\`, \`type-expert\`, ${EXCLUDED_NAMES}\n`,
      catalogue: `\`code-expert\`, \`type-expert\``,
    });

    expect(issues).toStrictEqual([`${README_PATH}: has no "## Roles" section (the register)`]);
  });

  it('names a catalogue exclusion that is no longer an agent definition', () => {
    const [first, ...rest] = [...CATALOGUE_EXCLUSIONS];
    const issues = getAgentDefinitionListingIssues({
      definitions: rest.map((name) => ({ name, variants: [] })),
      readme: readme(
        rest.map((name) => `\`${name}\``).join(' '),
        rest.map((name) => `\`${name}\``).join(' '),
      ),
      catalogue: '',
    });

    expect(issues).toStrictEqual([
      `agent-definition-listings.ts: the catalogue exclusion \`${first}\` is not an agent definition under .agent/sub-agents/templates/`,
    ]);
  });
});
