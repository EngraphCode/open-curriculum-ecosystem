import { describe, expect, it } from 'vitest';

import type { TextFile } from '../../plans/file-system.js';

import { getAgentFileKindIssues } from './agent-file-kinds.js';

const TERMS_PATH = 'terms/agent-files.ttl';
const ROLES_PATH = 'terms/roles.ttl';
const REGISTER_PATH = 'agents/README.md';

const PREFIXES = `@prefix agent: <https://terms.example.org/agent-files#> .
@prefix usage: <https://terms.example.org/usage-events#> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
`;

/** Three kinds, the folder of one inside that of another, and a thing with a place and no label. */
const TERMS = `${PREFIXES}
agent:Template a owl:Class ; rdfs:label "template"@en ; agent:foundIn "agents/templates/" .
agent:Component a owl:Class ; rdfs:label "component"@en ; agent:foundIn "agents/components/" .
agent:Perspective a owl:Class ; rdfs:label "perspective"@en ;
  agent:foundIn "agents/components/perspectives/" .
usage:Role agent:foundIn "agents/roles.md" .
`;

const ROLES = `${PREFIXES}
usage:planner a usage:Role ; rdfs:label "planner"@en .
usage:reviewer a usage:Role ; rdfs:label "reviewer"@en .
`;

const REGISTER = `# Agents

## Roles

- **Planner**: \`alpha\`.
- **Reviewer**: \`cricket\` (the \`cricket-low\` variant).
`;

const file = (path: string, ...head: readonly string[]): TextFile => ({
  path,
  text: head.length === 0 ? '# A page\n' : `---\n${head.join('\n')}\n---\n\n# A page\n`,
});

const alpha = (...fields: readonly string[]): TextFile =>
  file('agents/templates/alpha.md', 'description: Alpha plans.', ...fields);

/** A definition that the register does not name. */
const beta = (...fields: readonly string[]): TextFile =>
  file('agents/templates/beta.md', 'description: Beta helps.', ...fields);

const cricket = (...fields: readonly string[]): TextFile =>
  file(
    'agents/templates/cricket.md',
    ...fields,
    'variants:',
    '  - name: cricket-low',
    '    platforms: [claude]',
    '    description: Low.',
  );

const persona = (...head: readonly string[]): TextFile =>
  file('agents/components/personas/barney.md', ...head);

const perspective = (...head: readonly string[]): TextFile =>
  file('agents/components/perspectives/goal.md', ...head);

interface Files {
  readonly templates?: readonly TextFile[];
  readonly components?: readonly TextFile[];
  readonly terms?: string;
  readonly roles?: string;
}

const issuesOf = (files: Files): string[] =>
  getAgentFileKindIssues({
    templates: files.templates ?? [],
    components: files.components ?? [],
    terms: { path: TERMS_PATH, text: files.terms ?? TERMS },
    forPrograms: { path: ROLES_PATH, text: files.roles ?? ROLES },
    register: { path: REGISTER_PATH, text: REGISTER },
  });

/** The refusal of a component whose front matter cannot be read, for what the match gives. */
const brokenComponent = (path: string, kind: string, why: string): unknown =>
  expect.stringMatching(
    new RegExp(
      `^${path}: its front matter holds \`node\` alone: write \`node: ${kind}\` \\(${why}`,
      'u',
    ),
  );

const wrongNode = (path: string, wrong: string, right: string): string =>
  `${path}: says \`node: ${wrong}\`, and a file in its folder is a ${right}: write \`node: ${right}\` (${TERMS_PATH})`;

const noNode = (path: string, right: string): string =>
  `${path}: says no \`node\`, and a file in its folder is a ${right}: write \`node: ${right}\`, in front matter that opens on line 1 with \`---\` alone (${TERMS_PATH})`;

describe('the kind that an agent file says it is', () => {
  it.each([
    ['a definition', { templates: [alpha('node: template', 'role: planner')] }],
    ['a definition with variants', { templates: [cricket('node: template', 'role: reviewer')] }],
    ['a component', { components: [persona('node: component')] }],
    ['a perspective', { components: [perspective('node: perspective')] }],
  ])('passes when %s says the right word', (_what, files) => {
    expect(issuesOf(files)).toStrictEqual([]);
  });

  it('is asked of every file, each refused with the word to write', () => {
    expect(
      issuesOf({
        templates: [alpha('role: planner'), cricket('role: reviewer')],
        components: [persona(), perspective()],
      }),
    ).toStrictEqual([
      noNode('agents/templates/alpha.md', 'template'),
      noNode('agents/templates/cricket.md', 'template'),
      noNode('agents/components/personas/barney.md', 'component'),
      noNode('agents/components/perspectives/goal.md', 'perspective'),
    ]);
  });

  it.each([
    ['is after an empty line', '\n---\nnode: component\n---\n\n# A\n'],
    ['has a space after it', '--- \nnode: component\n---\n\n# A\n'],
    ['has a Windows line ending', '---\r\nnode: component\r\n---\r\n\r\n# A\r\n'],
  ])('is not read when the opening line %s, and the refusal says how it opens', (_what, text) => {
    const path = 'agents/components/personas/barney.md';

    expect(issuesOf({ components: [{ path, text }] })).toStrictEqual([noNode(path, 'component')]);
  });

  it.each(['persona', 'component'])('refuses `%s` on a definition', (word) => {
    expect(issuesOf({ templates: [alpha(`node: ${word}`, 'role: planner')] })).toStrictEqual([
      wrongNode('agents/templates/alpha.md', word, 'template'),
    ]);
  });

  it.each(['persona', 'perspective'])('refuses `%s` on a component', (word) => {
    expect(issuesOf({ components: [persona(`node: ${word}`)] })).toStrictEqual([
      wrongNode('agents/components/personas/barney.md', word, 'component'),
    ]);
  });

  it.each(['view', 'component'])(
    'refuses `%s` on a perspective, whose own folder is inside that of the components',
    (word) => {
      expect(issuesOf({ components: [perspective(`node: ${word}`)] })).toStrictEqual([
        wrongNode('agents/components/perspectives/goal.md', word, 'perspective'),
      ]);
    },
  );

  it('refuses a kind in a file whose folder is that of no kind', () => {
    expect(issuesOf({ components: [file('elsewhere/a.md', 'node: component')] })).toStrictEqual([
      `elsewhere/a.md: says \`node: component\`, and no kind is found in its folder (${TERMS_PATH})`,
    ]);
  });

  it.each([
    ['says none', []],
    ['says a wrong one', ['node: template']],
  ])('is not checked in a README.md, which %s', (_what, head) => {
    const readme = file('agents/components/perspectives/README.md', ...head);

    expect(issuesOf({ components: [readme] })).toStrictEqual([]);
  });
});

describe('the front matter of a component', () => {
  it.each([
    ['holds another field', 'role: reviewer', '.*"role"'],
    ['has the field in capitals', 'Node: component', '.*"Node"'],
    ['has no space after the colon', 'node:component', '.'],
    ['is not YAML', 'node: [component', 'frontmatter is not YAML'],
  ])('is refused with what to write when it %s', (_what, head, why) => {
    expect(issuesOf({ components: [persona(head)] })).toStrictEqual([
      brokenComponent('agents/components/personas/barney.md', 'component', why),
    ]);
  });

  it('is refused with what to write when it does not close', () => {
    const open: TextFile = {
      path: 'agents/components/perspectives/goal.md',
      text: '---\nnode: perspective\n# A\n',
    };

    expect(issuesOf({ components: [open] })).toStrictEqual([
      brokenComponent(open.path, 'perspective', 'frontmatter block never closes'),
    ]);
  });

  it('is refused without a kind when the terms give none', () => {
    expect(issuesOf({ terms: PREFIXES, components: [persona('role: reviewer')] })).toStrictEqual([
      `${TERMS_PATH}: gives no kind of agent file a label and a place`,
      expect.stringMatching(/: its front matter holds `node` alone \(.*"role"/u),
    ]);
  });
});

describe('the terms that define the kinds', () => {
  it('are refused when they are not Turtle, by the name of the file', () => {
    expect(issuesOf({ terms: 'agent:Template a' })).toStrictEqual([
      expect.stringMatching(/^terms\/agent-files\.ttl: ./u),
    ]);
  });

  it('are refused when they give no kind a place, so that no word passes unread', () => {
    expect(
      issuesOf({ terms: PREFIXES, templates: [alpha('node: template', 'role: planner')] }),
    ).toStrictEqual([`${TERMS_PATH}: gives no kind of agent file a label and a place`]);
  });
});

describe('the role that a definition says it has', () => {
  it.each([
    ['on a definition', alpha('node: template', 'role: planner')],
    ['on a definition with variants', cricket('node: template', 'role: reviewer')],
  ])('passes when it is right, %s', (_where, template) => {
    expect(issuesOf({ templates: [template] })).toStrictEqual([]);
  });

  it.each([
    ['a definition', alpha('node: template'), 'agents/templates/alpha.md', 'planner'],
    [
      'a definition with variants',
      cricket('node: template'),
      'agents/templates/cricket.md',
      'reviewer',
    ],
  ])('is asked of %s, which is refused with the word to write', (_what, template, path, right) => {
    expect(issuesOf({ templates: [template] })).toStrictEqual([
      `${path}: says no \`role\`, and ${REGISTER_PATH} §Roles (the register) gives it the role ${right}: write \`role: ${right}\``,
    ]);
  });

  it('is asked with the words that are allowed when the register gives none', () => {
    expect(issuesOf({ templates: [beta('node: template')] })).toStrictEqual([
      `agents/templates/beta.md: says no \`role\`: the roles are planner, reviewer (${ROLES_PATH})`,
    ]);
  });

  it('is asked beside the kind, of a definition with no front matter', () => {
    expect(issuesOf({ templates: [file('agents/templates/alpha.md')] })).toStrictEqual([
      noNode('agents/templates/alpha.md', 'template'),
      expect.stringContaining('says no `role`, and'),
    ]);
  });

  it.each([
    [
      'another',
      alpha('node: template', 'role: reviewer'),
      'agents/templates/alpha.md',
      'reviewer',
      'planner',
    ],
    [
      'another',
      cricket('node: template', 'role: planner'),
      'agents/templates/cricket.md',
      'planner',
      'reviewer',
    ],
    [
      'one, and it is no role',
      alpha('node: template', 'role: alpha'),
      'agents/templates/alpha.md',
      'alpha',
      'planner',
    ],
    [
      'it in small letters',
      alpha('node: template', 'role: Planner'),
      'agents/templates/alpha.md',
      'Planner',
      'planner',
    ],
  ])(
    'is refused with the right one when the register gives %s',
    (_what, template, path, wrong, right) => {
      expect(issuesOf({ templates: [template] })).toStrictEqual([
        `${path}: says \`role: ${wrong}\`, and ${REGISTER_PATH} §Roles (the register) gives it the role ${right}: write \`role: ${right}\``,
      ]);
    },
  );

  it('is refused with the words that are allowed when it is no role and the register gives none', () => {
    expect(issuesOf({ templates: [beta('node: template', 'role: courier')] })).toStrictEqual([
      `agents/templates/beta.md: says \`role: courier\`, which is no role: the roles are planner, reviewer (${ROLES_PATH})`,
    ]);
  });

  it('passes when it is a role and the register gives none, which the check of the listings refuses', () => {
    expect(issuesOf({ templates: [beta('node: template', 'role: planner')] })).toStrictEqual([]);
  });

  it('is not read from a declaration that is refused, which the check of the declarations reports', () => {
    expect(issuesOf({ templates: [alpha('role: courier', 'unknown: field')] })).toStrictEqual([]);
  });

  it('is refused beside a wrong kind, both in one run', () => {
    expect(issuesOf({ templates: [alpha('node: component', 'role: courier')] })).toStrictEqual([
      wrongNode('agents/templates/alpha.md', 'component', 'template'),
      expect.stringContaining('says `role: courier`, and'),
    ]);
  });

  it('is held to the register when the list of roles cannot be read', () => {
    expect(
      issuesOf({ roles: '', templates: [alpha('node: template', 'role: reviewer')] }),
    ).toStrictEqual([expect.stringContaining('gives it the role planner')]);
  });

  it('is still checked when the terms of the kinds cannot be read', () => {
    expect(
      issuesOf({ terms: 'agent:Template a', templates: [alpha('role: reviewer')] }),
    ).toStrictEqual([
      expect.stringMatching(/^terms\/agent-files\.ttl: ./u),
      expect.stringContaining('gives it the role planner'),
    ]);
  });
});
