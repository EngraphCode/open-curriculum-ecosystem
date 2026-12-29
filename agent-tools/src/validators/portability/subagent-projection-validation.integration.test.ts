import { describe, expect, it } from 'vitest';

import type { ComponentRules } from './component-bindings.js';
import { validateSubagentProjections } from './subagent-projection-validation.js';
import {
  fakeProjectionRepo,
  type FakeProjectionRepo,
} from './test-helpers/fake-projection-repo.js';

/**
 * The sub-agent adapter leg of the portability validator (closure item 6, 2b-ii, slices A1
 * A2 and B): every template's declaration renders its adapters on the two adapter surfaces
 * and the Codex registry's blocks after its hand-kept head, the three are compared
 * byte for byte, `--fix` writes what is missing or drifted and removes what no declaration
 * renders, and the leg refuses, touching nothing, whenever it cannot vouch for its input.
 * Injected in-memory port, no real file system.
 */

const TEMPLATES = '.agent/sub-agents/templates';
const FIX = 'run `pnpm portability:fix`';
const REFUSING = 'refusing to regenerate the sub-agent adapters';

const ALPHA = '---\ndescription: Alpha reviews a.\n---\n\n## Delegation Triggers\n\nAlpha body.\n';
const CRICKET = [
  '---',
  'variants:',
  '  - name: cricket-judgement-high',
  '    platforms:',
  '      - claude',
  '    description: Fast high-effort check.',
  '    title: Cricket — High Effort',
  '---',
  '',
  '## Delegation Triggers',
  '',
].join('\n');

const EXPECTED_PATHS = [
  '.claude/agents/alpha.md',
  '.codex/agents/alpha.toml',
  '.claude/agents/cricket-judgement-high.md',
];

const REGISTRY = '.codex/config.toml';
const REGISTRY_HEAD = 'file_opener = "cursor"\n\n[features]\nmulti_agent = true\n\n';
const REGISTRY_BLOCKS =
  '[agents."alpha"]\ndescription = "Alpha reviews a."\nconfig_file = "agents/alpha.toml"\n';

const CAPABILITIES = '.agent/sub-agents/capabilities.json';
const CAPABILITY_MAP = JSON.stringify({
  frontier: { claude: 'fable', codex: 'gpt-frontier' },
  strong: { claude: 'opus', codex: 'gpt-strong' },
  medium: { claude: 'sonnet', codex: 'gpt-medium' },
  light: { claude: 'haiku', codex: 'gpt-light' },
});

function bareRepo(): ReturnType<typeof fakeProjectionRepo> {
  return fakeProjectionRepo(
    new Map([
      [CAPABILITIES, CAPABILITY_MAP],
      [`${TEMPLATES}/alpha.md`, ALPHA],
      [`${TEMPLATES}/cricket-judgement.md`, CRICKET],
      [REGISTRY, REGISTRY_HEAD],
    ]),
  );
}

describe('validateSubagentProjections', () => {
  it('reports every adapter missing on a bare repository, and writes them all in fix mode', async () => {
    const repo = bareRepo();
    const check = await validateSubagentProjections(false, repo, {});
    expect(check.issues).toStrictEqual([
      ...EXPECTED_PATHS.map((file) => `${file}: missing sub-agent adapter (${FIX})`),
      `${REGISTRY}: drifted from the template's declaration; adapters are never hand-edited (${FIX})`,
    ]);
    expect(check.templateCount).toBe(2);

    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.issues).toEqual([]);
    expect(fix.written).toStrictEqual([...EXPECTED_PATHS, REGISTRY]);
    // The registry: the hand-kept head verbatim, then one block per Codex adapter.
    expect(repo.files.get(REGISTRY)).toBe(`${REGISTRY_HEAD}${REGISTRY_BLOCKS}`);
    expect(repo.files.get('.claude/agents/alpha.md')).toContain(
      "description: 'Alpha reviews a.'\ntools: Read, Grep, Glob, Bash\n",
    );
    expect(repo.files.get('.claude/agents/cricket-judgement-high.md')).toContain(
      '# Cricket — High Effort',
    );

    const again = await validateSubagentProjections(false, repo, {});
    expect(again.issues).toEqual([]);
  });

  it('reports a hand-edited adapter as drifted and restores it in fix mode', async () => {
    const repo = bareRepo();
    await validateSubagentProjections(true, repo, {});
    repo.files.set('.codex/agents/alpha.toml', 'edited by hand\n');
    const check = await validateSubagentProjections(false, repo, {});
    expect(check.issues).toEqual([
      `.codex/agents/alpha.toml: drifted from the template's declaration; adapters are never hand-edited (${FIX})`,
    ]);
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.written).toEqual(['.codex/agents/alpha.toml']);
    expect(repo.files.get('.codex/agents/alpha.toml')).toContain('name = "alpha"');
  });

  it('reports an adapter with no template behind it as stale and removes it in fix mode, on every surface', async () => {
    const repo = bareRepo();
    await validateSubagentProjections(true, repo, {});
    repo.files.set('.claude/agents/gone.md', 'hand-kept\n');
    repo.files.set('.codex/agents/gone.toml', 'hand-kept\n');
    const check = await validateSubagentProjections(false, repo, {});
    expect(check.issues).toEqual([
      `.claude/agents/gone.md: no template renders it (${FIX} to remove it)`,
      `.codex/agents/gone.toml: no template renders it (${FIX} to remove it)`,
    ]);
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.removed).toEqual(['.claude/agents/gone.md', '.codex/agents/gone.toml']);
    expect(repo.files.has('.codex/agents/gone.toml')).toBe(false);
  });

  it('refuses to render anything while one template carries no declaration, naming it, and writes nothing', async () => {
    const repo = bareRepo();
    repo.files.set(`${TEMPLATES}/gamma.md`, '## Delegation Triggers\n\nUndeclared.\n');
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.issues).toEqual([
      `${TEMPLATES}/gamma.md: no declaration in its frontmatter (write the block in the shape .agent/sub-agents/README.md §Declarations gives); ${REFUSING}`,
    ]);
    expect(fix.written).toEqual([]);
    expect(repo.files.has('.claude/agents/alpha.md')).toBe(false);
  });

  it('refuses a template whose declaration does not parse, or whose name a path cannot carry, naming each', async () => {
    const repo = bareRepo();
    repo.files.set(`${TEMPLATES}/delta.md`, '---\ndescription: 7\n---\n');
    repo.files.set(`${TEMPLATES}/Bad Name.md`, ALPHA);
    const check = await validateSubagentProjections(false, repo, {});
    expect(check.issues).toEqual([
      `${TEMPLATES}/Bad Name.md: "Bad Name": not a template basename (lowercase letters and digits in single-hyphen groups: one path segment, no dot segment, no suffix); ${REFUSING}`,
      `${TEMPLATES}/delta.md: delta: description: Invalid input: expected string, received number; ${REFUSING}`,
    ]);
  });

  it('refuses to act when the templates directory is absent, unreadable or empty, or holds a file that is not a template', async () => {
    const absent = await validateSubagentProjections(true, fakeProjectionRepo(new Map()), {});
    expect(absent.issues).toEqual([`${TEMPLATES}: no such directory; ${REFUSING}`]);

    const unreadable = await validateSubagentProjections(
      true,
      fakeProjectionRepo(
        new Map(),
        new Map([[TEMPLATES, { kind: 'unreadable', cause: 'EACCES' }]]),
      ),
      {},
    );
    expect(unreadable.issues).toEqual([`${TEMPLATES}: unreadable (EACCES); ${REFUSING}`]);

    const empty = await validateSubagentProjections(
      true,
      fakeProjectionRepo(
        new Map(),
        new Map([[TEMPLATES, { kind: 'files', files: [], stray: [] }]]),
      ),
      {},
    );
    expect(empty.issues).toEqual([`${TEMPLATES}: no templates; ${REFUSING} from an empty set`]);

    const stray = bareRepo();
    stray.files.set(`${TEMPLATES}/notes.txt`, 'stray');
    const check = await validateSubagentProjections(true, stray, {});
    expect(check.issues).toEqual([
      `${TEMPLATES}/notes.txt: not a template; the templates directory admits .md templates only`,
    ]);
    expect(check.written).toEqual([]);
  });

  it('refuses when a template or an existing adapter is unreadable, naming it, and writes nothing', async () => {
    const template = bareRepo();
    const brokenTemplate = fakeProjectionRepo(
      template.files,
      new Map(),
      new Map([[`${TEMPLATES}/alpha.md`, { kind: 'unreadable', cause: 'EIO' }]]),
    );
    expect((await validateSubagentProjections(true, brokenTemplate, {})).issues).toEqual([
      `${TEMPLATES}/alpha.md: unreadable (EIO); ${REFUSING}`,
    ]);

    const generated = bareRepo();
    await validateSubagentProjections(true, generated, {});
    const brokenAdapter = fakeProjectionRepo(
      generated.files,
      new Map(),
      new Map([['.claude/agents/alpha.md', { kind: 'foreign' }]]),
    );
    const check = await validateSubagentProjections(true, brokenAdapter, {});
    expect(check.issues).toEqual([
      '.claude/agents/alpha.md: not a regular file; the sub-agent surfaces admit regular files only',
    ]);
    expect(check.written).toEqual([]);
  });

  it('refuses through the leg a declaration the Codex adapter cannot carry verbatim, writing nothing', async () => {
    const repo = bareRepo();
    repo.files.set(`${TEMPLATES}/alpha.md`, '---\ndescription: Alpha says "hi".\n---\n');
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.issues).toHaveLength(1);
    expect(fix.issues[0]).toContain(
      '.codex/agents/alpha.toml: the description carries a character',
    );
    expect(fix.written).toEqual([]);
  });

  it('reads the registry as its own surface: reordered blocks drift and are rewritten after the head verbatim; a registry with no file refuses; a foreign line in its tail refuses', async () => {
    const repo = bareRepo();
    await validateSubagentProjections(true, repo, {});
    repo.files.set(
      REGISTRY,
      `${REGISTRY_HEAD}[agents."zeta"]\ndescription = "Gone."\nconfig_file = "agents/zeta.toml"\n\n${REGISTRY_BLOCKS}`,
    );
    const check = await validateSubagentProjections(false, repo, {});
    expect(check.issues).toEqual([
      `${REGISTRY}: drifted from the template's declaration; adapters are never hand-edited (${FIX})`,
    ]);
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.written).toEqual([REGISTRY]);
    expect(repo.files.get(REGISTRY)).toBe(`${REGISTRY_HEAD}${REGISTRY_BLOCKS}`);

    const noRegistry = bareRepo();
    noRegistry.files.delete(REGISTRY);
    const absent = await validateSubagentProjections(true, noRegistry, {});
    expect(absent.issues).toEqual([
      `${REGISTRY}: no Codex registry to keep the head of; ${REFUSING}`,
    ]);
    expect(absent.written).toEqual([]);

    const unreadable = fakeProjectionRepo(
      bareRepo().files,
      new Map(),
      new Map([[REGISTRY, { kind: 'unreadable', cause: 'EIO' }]]),
    );
    expect((await validateSubagentProjections(true, unreadable, {})).issues).toEqual([
      `${REGISTRY}: unreadable (EIO); ${REFUSING}`,
    ]);

    const foreign = bareRepo();
    foreign.files.set(
      REGISTRY,
      `${REGISTRY_HEAD}${REGISTRY_BLOCKS}\n[mcp_servers.docs]\nurl = "x"\n`,
    );
    const refused = await validateSubagentProjections(true, foreign, {});
    expect(refused.issues).toEqual([
      `${REGISTRY}: line "[mcp_servers.docs]" sits in the registry tail, which the declarations render whole; write a block line in the rendered shape with its block complete, or move a foreign section above the first agents block; ${REFUSING}`,
    ]);
    expect(refused.written).toEqual([]);
  });

  it('refuses a surface holding a subdirectory, naming it, and writes nothing: the fake port reports a nested descendant as production does (#81 round two)', async () => {
    const repo = bareRepo();
    await validateSubagentProjections(true, repo, {});
    repo.files.set('.claude/agents/nested/gone.md', 'hand-kept\n');
    const check = await validateSubagentProjections(true, repo, {});
    expect(check.issues).toEqual([
      '.claude/agents/nested: not a regular file; the sub-agent surfaces admit regular files only',
    ]);
    expect(check.written).toEqual([]);
  });

  it('renders a declaration on exactly the surfaces it names: the declarations are the one platform truth', async () => {
    const declaring = async (platforms: string): Promise<readonly string[]> => {
      const repo = bareRepo();
      repo.files.set(
        `${TEMPLATES}/beta.md`,
        `---\ndescription: Beta reviews b.\nplatforms:\n${platforms}---\n\n## Delegation Triggers\n`,
      );
      const fix = await validateSubagentProjections(true, repo, {});
      expect(fix.issues).toEqual([]);
      return fix.written.filter((written) => written.includes('/beta.'));
    };
    expect(await declaring('  - codex\n')).toEqual(['.codex/agents/beta.toml']);
    expect(await declaring('  - claude\n')).toEqual(['.claude/agents/beta.md']);
  });

  it("renders a declaration's capability as each adapter's model, read from the capability map", async () => {
    const repo = bareRepo();
    repo.files.set(
      `${TEMPLATES}/beta.md`,
      '---\ndescription: Beta reviews b.\ncapability: strong\n---\n\n## Delegation Triggers\n',
    );
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.issues).toEqual([]);
    expect(repo.files.get('.claude/agents/beta.md')).toContain(
      'permissionMode: plan\nmodel: opus\n',
    );
    expect(repo.files.get('.codex/agents/beta.toml')).toContain('model = "gpt-strong"\n');
  });

  it('refuses, writing nothing, when the capability map is absent, unreadable or does not parse', async () => {
    const absent = bareRepo();
    absent.files.delete(CAPABILITIES);
    const none = await validateSubagentProjections(true, absent, {});
    expect(none.issues).toEqual([
      `${CAPABILITIES}: no capability map, so no capability renders a model; ${REFUSING}`,
    ]);
    expect(none.written).toEqual([]);

    const unreadable = fakeProjectionRepo(
      bareRepo().files,
      new Map(),
      new Map([[CAPABILITIES, { kind: 'unreadable', cause: 'EIO' }]]),
    );
    const unread = await validateSubagentProjections(true, unreadable, {});
    expect(unread.issues).toEqual([`${CAPABILITIES}: unreadable (EIO); ${REFUSING}`]);
    expect(unread.written).toEqual([]);
    expect(unread.removed).toEqual([]);

    const foreign = fakeProjectionRepo(
      bareRepo().files,
      new Map(),
      new Map([[CAPABILITIES, { kind: 'foreign' }]]),
    );
    const notFile = await validateSubagentProjections(true, foreign, {});
    expect(notFile.issues).toEqual([
      `${CAPABILITIES}: not a regular file; the capability map is read only from a regular file; ${REFUSING}`,
    ]);
    expect(notFile.written).toEqual([]);
    expect(notFile.removed).toEqual([]);

    const broken = bareRepo();
    broken.files.set(CAPABILITIES, '{}');
    const refused = await validateSubagentProjections(true, broken, {});
    expect(refused.issues).toEqual([
      `${CAPABILITIES}: frontier: Invalid input: expected object, received undefined; ${REFUSING}`,
    ]);
    expect(refused.written).toEqual([]);
  });

  it('ends a fix run at a refused mutation, reporting it with what was written before it', async () => {
    const repo = fakeProjectionRepo(
      bareRepo().files,
      new Map(),
      new Map(),
      new Set(['.codex/agents/alpha.toml']),
    );
    const fix = await validateSubagentProjections(true, repo, {});
    expect(fix.issues).toEqual([
      '.codex/agents/alpha.toml: not a regular file at the moment of the write; refusing the projection write',
    ]);
    expect(fix.written).toEqual(['.claude/agents/alpha.md']);
  });
});

const ALPHA_FILE = `${TEMPLATES}/alpha.md`;
const CARE_FILE = '.agent/sub-agents/components/rules/care.md';

/** The alpha template with a copy in it, and text of its own on each side of the copy. */
function carrying(copy: string): string {
  return `${ALPHA}\n${copy}\n\n## After\n\nKept.\n`;
}

/** The bare repository with the component in it, and this text as the alpha template. */
function repoWith(alpha: string, refusals?: ReadonlySet<string>): FakeProjectionRepo {
  const files = new Map(bareRepo().files);
  files.set(CARE_FILE, 'Take care.\n');
  files.set(ALPHA_FILE, alpha);
  return fakeProjectionRepo(files, new Map(), new Map(), refusals);
}

/** Alpha with the given lines in its Claude block. */
function declaring(...claude: readonly string[]): string {
  const block = claude.length === 0 ? [] : ['claude:', ...claude.map((field) => `  ${field}`)];
  return ALPHA.replace('---\n\n', () => [...block, '---', '', ''].join('\n'));
}

/**
 * The copies of shared rules the definitions carry, through the same leg: the check names a
 * copy that differs from its component, the repair writes it and then the adapters, and any
 * refusal leaves every file as it was.
 */
describe('validateSubagentProjections, over copied components', () => {
  const CRICKET_FILE = `${TEMPLATES}/cricket-judgement.md`;
  const BINDINGS = 'agent-tools/src/validators/portability/component-bindings.ts';
  const OPEN = '<!-- component: rules/care -->';
  const CLOSE = '<!-- /component -->';
  const RULES: ComponentRules = { 'rules/care': { carriedBy: 'only', definitions: ['alpha'] } };
  const RIGHT = carrying(`${OPEN}\n\nTake care.\n\n${CLOSE}`);
  const STALE = carrying(`${OPEN}\n\nTake less care.\n\n${CLOSE}`);

  it('names a changed copy, its component and the cure; the repair writes it right and the check then finds nothing', async () => {
    const repo = repoWith(RIGHT);
    await validateSubagentProjections(true, repo, RULES);
    const right = new Map(repo.files);
    repo.files.set(ALPHA_FILE, STALE);

    const check = await validateSubagentProjections(false, repo, RULES);
    expect(check.issues).toEqual([
      `${ALPHA_FILE}: its copy of the component rules/care differs from ${CARE_FILE} (${FIX}, which replaces everything between the two marker lines)`,
    ]);
    expect(repo.files.get(ALPHA_FILE)).toBe(STALE);

    const fix = await validateSubagentProjections(true, repo, RULES);
    expect(fix).toStrictEqual({
      issues: [],
      templateCount: 2,
      written: [ALPHA_FILE],
      removed: [],
    });
    expect(repo.files).toStrictEqual(right);
    expect((await validateSubagentProjections(false, repo, RULES)).issues).toEqual([]);
  });

  it('writes the definitions and then the adapters, naming each, and removes no definition', async () => {
    const repo = repoWith(carrying(`${OPEN}\n${CLOSE}`));
    const fix = await validateSubagentProjections(true, repo, RULES);
    expect(fix.issues).toEqual([]);
    expect(fix.written).toEqual([ALPHA_FILE, ...EXPECTED_PATHS, REGISTRY]);
    expect(fix.removed).toEqual([]);
    expect(repo.files.get(ALPHA_FILE)).toBe(RIGHT);
    expect(repo.files.get(CRICKET_FILE)).toBe(CRICKET);
  });

  it("leaves a component's front matter out of its copies, and the empty line after it", async () => {
    const repo = repoWith(carrying(`${OPEN}\n${CLOSE}`));
    repo.files.set(CARE_FILE, '---\nnode: component\n---\n\nTake care.\n');

    expect((await validateSubagentProjections(true, repo, RULES)).issues).toEqual([]);
    expect(repo.files.get(ALPHA_FILE)).toBe(RIGHT);
    expect((await validateSubagentProjections(false, repo, RULES)).issues).toEqual([]);
  });

  it('refuses a component that is front matter alone as empty', async () => {
    const repo = repoWith(RIGHT);
    repo.files.set(CARE_FILE, '---\nnode: component\n---\n');

    expect((await validateSubagentProjections(true, repo, RULES)).issues).toEqual([
      `${CARE_FILE}: cannot be copied, because it is empty`,
    ]);
    expect(repo.files.get(ALPHA_FILE)).toBe(RIGHT);
  });

  it.each([
    {
      fault: 'an unknown component',
      text: `${OPEN}\n${CLOSE}\n<!-- component: rules/none -->\n${CLOSE}`,
      issue: `line 11: the component rules/none has no rule; write its rule, or take the copy and its two marker lines out (${BINDINGS})`,
    },
    {
      fault: 'an opening line met before the last one was closed',
      text: `${OPEN}\nText of its own.\n${OPEN}\n${CLOSE}`,
      issue: `line 11: the component rules/care opens before rules/care, opened at line 9, is closed; write ${CLOSE} where that copy ends`,
    },
    {
      fault: 'an opening line never closed',
      text: `${OPEN}\nText of its own.`,
      issue: `line 9: the component rules/care, opened here, is never closed; write ${CLOSE} where its copy ends`,
    },
    {
      fault: 'a close with no opening',
      text: `${OPEN}\n${CLOSE}\n${CLOSE}`,
      issue:
        'line 11: closes a component that no line opens; take the line out, or write the opening line above the copy',
    },
    {
      fault: 'a marker line in a code fence that a copy leaves open',
      text: `${OPEN}\n\n~~~\nTake care.\n\n${CLOSE}\n\nText of its own.\n\n~~~\n${CLOSE}\n~~~`,
      issue: `line 14: a marker line sits in a code fence inside the copy of rules/care opened at line 9; close the fence, or write ${CLOSE} where that copy ends, or take the line out`,
    },
    {
      fault: 'one component twice in a definition',
      text: `${OPEN}\n${CLOSE}\n${OPEN}\n${CLOSE}`,
      issue: 'line 11: a second copy of the component rules/care; a definition carries it once',
    },
  ])('refuses $fault, naming it, and leaves every file as it was', async ({ text, issue }) => {
    const repo = repoWith(carrying(text));
    const before = new Map(repo.files);
    const fix = await validateSubagentProjections(true, repo, RULES);
    expect(fix.issues).toEqual([`${ALPHA_FILE}: ${issue}`]);
    expect(fix.written).toEqual([]);
    expect(repo.files).toStrictEqual(before);
  });

  /** Alpha is bound to nothing here, so what decides is whether its declared tools let it edit. */
  const EDITORS: ComponentRules = {
    'rules/care': { carriedBy: 'only', definitions: [], everyEditorBut: ['cricket-judgement'] },
  };

  it.each([
    {
      tools: 'a list that names Edit',
      alpha: declaring('tools: Read, Edit', 'disallowedTools: Workflow'),
    },
    {
      tools: 'a list that names Write',
      alpha: declaring('tools: Read, Write', 'disallowedTools: Workflow'),
    },
    {
      tools: 'every tool, less one that edits',
      alpha: declaring('tools: inherit', 'disallowedTools: Edit'),
    },
  ])(
    'refuses a definition given $tools that the rule on editors does not bind, and writes nothing',
    async ({ alpha }) => {
      const repo = repoWith(alpha);
      const before = new Map(repo.files);
      const fix = await validateSubagentProjections(true, repo, EDITORS);
      expect(fix.issues).toEqual([
        `${ALPHA_FILE}: can edit files, by the tools it declares, and the rule for rules/care does not bind it; name alpha in the rule's definitions, or in its everyEditorBut where it may go without (${BINDINGS})`,
      ]);
      expect(repo.files).toStrictEqual(before);
    },
  );

  it.each([
    { tools: 'the default tools', alpha: ALPHA, rules: EDITORS },
    {
      tools: 'every tool, less both that edit',
      alpha: declaring('tools: inherit', 'disallowedTools: Write, Edit, NotebookEdit'),
      rules: EDITORS,
    },
    {
      tools: 'an editing tool, and named as going without',
      alpha: declaring('tools: Edit', 'disallowedTools: Workflow'),
      rules: {
        'rules/care': {
          carriedBy: 'only',
          definitions: [],
          everyEditorBut: ['alpha', 'cricket-judgement'],
        },
      } satisfies ComponentRules,
    },
  ])('accepts a definition given $tools', async ({ alpha, rules }) => {
    const fix = await validateSubagentProjections(true, repoWith(alpha), rules);
    expect(fix.issues).toEqual([]);
  });

  it('refuses a rule whose component has no file, and one it cannot read, and leaves every file as it was', async () => {
    const absent = repoWith(STALE);
    absent.files.delete(CARE_FILE);
    const before = new Map(absent.files);
    expect((await validateSubagentProjections(true, absent, RULES)).issues).toEqual([
      `${CARE_FILE}: no such component, and a rule names it (${BINDINGS})`,
    ]);
    expect(absent.files).toStrictEqual(before);

    const unreadable = fakeProjectionRepo(
      repoWith(STALE).files,
      new Map(),
      new Map([[CARE_FILE, { kind: 'unreadable', cause: 'EIO' }]]),
    );
    expect((await validateSubagentProjections(true, unreadable, RULES)).issues).toEqual([
      `${CARE_FILE}: unreadable (EIO); ${REFUSING}`,
    ]);
    expect(unreadable.files.get(ALPHA_FILE)).toBe(STALE);
  });

  it('writes nothing for a stale copy in one definition beside a broken declaration in another', async () => {
    const repo = repoWith(STALE);
    repo.files.set(CRICKET_FILE, '---\ndescription: 7\n---\n');
    const before = new Map(repo.files);
    const fix = await validateSubagentProjections(true, repo, RULES);
    expect(fix.issues).toEqual([
      `${CRICKET_FILE}: cricket-judgement: description: Invalid input: expected string, received number; ${REFUSING}`,
    ]);
    expect(repo.files).toStrictEqual(before);
  });

  it("stops before any adapter when a definition's write fails, and still names the definitions written when an adapter's does", async () => {
    const definition = repoWith(STALE, new Set([ALPHA_FILE]));
    const before = new Map(definition.files);
    const stopped = await validateSubagentProjections(true, definition, RULES);
    expect(stopped.issues).toEqual([
      `${ALPHA_FILE}: not a regular file at the moment of the write; refusing the projection write`,
    ]);
    expect(stopped.written).toEqual([]);
    expect(definition.files).toStrictEqual(before);

    const adapter = repoWith(STALE, new Set(['.claude/agents/alpha.md']));
    const partial = await validateSubagentProjections(true, adapter, RULES);
    expect(partial.issues).toHaveLength(1);
    expect(partial.written).toEqual([ALPHA_FILE]);
  });
});

describe('validateSubagentProjections, over a rule on the signed-in browser', () => {
  /** Nothing is bound, so what decides is whether the declared tools give the browser. */
  const RULES: ComponentRules = {
    'rules/care': { carriedBy: 'only', definitions: [], everyBrowserHolder: true },
  };
  const issuesOfAlpha = async (alpha: string, rules: ComponentRules = RULES) =>
    (await validateSubagentProjections(true, repoWith(alpha), rules)).issues.filter((issue) =>
      issue.startsWith(ALPHA_FILE),
    );

  it.each([
    { given: 'a tool of the browser', tools: 'Read, mcp__claude-in-chrome__find' },
    { given: 'the pattern for all of them', tools: 'mcp__claude-in-chrome__*' },
    { given: 'the server of the browser by its name', tools: 'Read, mcp__claude-in-chrome' },
    { given: 'the pattern for every server', tools: 'Read, mcp__*' },
    { given: 'the pattern for every tool', tools: 'Read, *' },
    { given: 'every tool', tools: 'inherit' },
  ])('refuses a definition given $given that the rule does not bind', async ({ tools }) => {
    expect(await issuesOfAlpha(declaring(`tools: ${tools}`))).toEqual([
      expect.stringContaining('is given the signed-in browser, by the tools it declares'),
    ]);
  });

  it('accepts a definition whose tools leave the browser out', async () => {
    expect(await issuesOfAlpha(declaring('tools: Read, mcp__sonarqube__show_rule'))).toEqual([]);
  });

  it('accepts a variant on Codex alone, which has none of the tools of Claude', async () => {
    const alpha = [
      '---',
      'variants:',
      '  - name: alpha',
      '    platforms: [codex]',
      '    description: Alpha on Codex.',
      '---',
      '',
      'Alpha body.',
      '',
    ].join('\n');
    expect(await issuesOfAlpha(alpha)).toEqual([]);
  });

  it('accepts a definition with the browser that the rule binds and that carries the text', async () => {
    const alpha = `${declaring('tools: inherit')}\n<!-- component: rules/care -->\n<!-- /component -->\n`;
    const bound: ComponentRules = {
      'rules/care': { carriedBy: 'only', definitions: ['alpha'], everyBrowserHolder: true },
    };
    expect(await issuesOfAlpha(alpha, bound)).toEqual([]);
  });
});
