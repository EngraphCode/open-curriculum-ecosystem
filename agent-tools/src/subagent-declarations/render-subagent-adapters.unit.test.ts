import { unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CapabilityModels } from './capabilities.js';
import { renderSubagentAdapters } from './render-subagent-adapters.js';
import {
  AFTER_COMPACTION,
  PRE_POINTER,
  READ_WHOLE,
  SHELL_LINES,
  subagentLimit,
} from './standard-adapter-body.js';
import type { FanOutDeclaration, RoleDeclaration } from './subagent-declaration.js';

/**
 * The adapter generator (closure item 6, 2b-ii): every declaration renders its Claude and
 * Codex adapters byte for byte in the estate's one shape (`standard-adapter-body.ts`), a
 * role from the defaults it does not deviate from, a variant exactly as declared. The shapes
 * here are synthetic; the estate's own files are the live proof.
 */

/** The paragraph on its limit that an agent carries, or nothing. */
const limitParagraph = (name: string): string => subagentLimit(name) ?? '';

/** A synthetic capability map; the estate's own is `.agent/sub-agents/capabilities.json`. */
const CAPABILITIES: CapabilityModels = {
  frontier: { claude: 'fable', codex: 'gpt-frontier' },
  strong: { claude: 'opus', codex: 'gpt-strong' },
  medium: { claude: 'sonnet', codex: 'gpt-medium' },
  light: { claude: 'haiku', codex: 'gpt-light' },
};

const ALPHA: RoleDeclaration = {
  kind: 'role',
  name: 'alpha',
  description: "Alpha reviews a: it's thorough.",
};

const CLAUDE_ALPHA = [
  '---',
  'name: alpha',
  'description: "Alpha reviews a: it\'s thorough."',
  'tools: Read, Grep, Glob, Bash',
  'disallowedTools: Write, Edit',
  'permissionMode: plan',
  '---',
  '',
  '# Alpha',
  '',
  PRE_POINTER,
  '',
  `Your first action MUST be to read and internalise \`.agent/sub-agents/templates/alpha.md\`. ${READ_WHOLE.claude}`,
  '',
  AFTER_COMPACTION,
  '',
  'If another agent, and not a workflow, started you, you are a subagent: run for at most 15 minutes or 15 turns, whichever comes first, counted from your start with waiting included. Read the clock at the start if you have a tool for it; at the limit save what you may write, say what is unfinished and end (`.agent/sub-agents/roles.md` §The Governing Principle). A main session goes on.',
  '',
  'This file is a thin Claude Code adapter. The canonical reviewer instructions live in the',
  'template referenced above.',
  '',
  'Mode: Observe, analyse and report. Do not modify code.',
  '',
  SHELL_LINES,
  '',
].join('\n');

const CODEX_ALPHA = [
  'name = "alpha"',
  'description = "Alpha reviews a: it\'s thorough."',
  'model_reasoning_effort = "high"',
  'sandbox_mode = "read-only"',
  'approval_policy = "never"',
  '',
  'developer_instructions = """',
  PRE_POINTER,
  '',
  `Read and follow \`.agent/sub-agents/templates/alpha.md\`. ${READ_WHOLE.codex}`,
  '',
  AFTER_COMPACTION,
  '',
  limitParagraph('alpha'),
  '',
  'This file is a thin Codex adapter. The canonical reviewer instructions live in',
  'the template referenced above.',
  '',
  'Mode: Observe, analyse and report. Do not modify code.',
  '',
  SHELL_LINES,
  '"""',
  '',
].join('\n');

/** A role deviating on both of its platforms. */
const PROSE: RoleDeclaration = {
  kind: 'role',
  name: 'prose',
  description: 'Prose craft.',
  claude: {
    tools: 'inherit',
    disallowedTools: 'Write, Edit, NotebookEdit',
    color: 'purple',
    note: 'Review and report only. Do not modify files. The calling agent executes any\nrewrite you recommend.',
  },
  codex: {
    model: 'gpt-x',
    effort: 'low',
    pointerTail: ' Then stop.',
    note: 'Codex prose note.',
  },
};

const CLAUDE_PROSE = [
  '---',
  'name: prose',
  "description: 'Prose craft.'",
  'disallowedTools: Write, Edit, NotebookEdit',
  'color: purple',
  'permissionMode: plan',
  '---',
  '',
  '# Prose',
  '',
  PRE_POINTER,
  '',
  `Your first action MUST be to read and internalise \`.agent/sub-agents/templates/prose.md\`. ${READ_WHOLE.claude}`,
  '',
  AFTER_COMPACTION,
  '',
  limitParagraph('prose'),
  '',
  'Review and report only. Do not modify files. The calling agent executes any',
  'rewrite you recommend.',
  '',
  SHELL_LINES,
  '',
].join('\n');

const CODEX_PROSE = [
  'name = "prose"',
  'description = "Prose craft."',
  'model = "gpt-x"',
  'model_reasoning_effort = "low"',
  'sandbox_mode = "read-only"',
  'approval_policy = "never"',
  '',
  'developer_instructions = """',
  PRE_POINTER,
  '',
  `Read and follow \`.agent/sub-agents/templates/prose.md\` Then stop. ${READ_WHOLE.codex}`,
  '',
  AFTER_COMPACTION,
  '',
  limitParagraph('prose'),
  '',
  'Codex prose note.',
  '',
  SHELL_LINES,
  '"""',
  '',
].join('\n');

const CRICKET: FanOutDeclaration = {
  kind: 'fan-out',
  name: 'cricket',
  variants: [
    {
      name: 'cricket-high',
      platforms: ['claude'],
      description: 'Fast high-effort check.',
      title: 'Cricket — High Effort',
      claude: {
        tools: 'Read',
        disallowedTools: 'Write, Edit, Bash, Grep, Glob',
        color: 'green',
        model: 'sonnet',
        effort: 'high',
        note: 'Judge and report from the supplied context.',
      },
    },
  ],
};

const CLAUDE_CRICKET_HIGH = [
  '---',
  'name: cricket-high',
  "description: 'Fast high-effort check.'",
  'tools: Read',
  'disallowedTools: Write, Edit, Bash, Grep, Glob',
  'color: green',
  'model: sonnet',
  'effort: high',
  '---',
  '',
  '# Cricket — High Effort',
  '',
  PRE_POINTER,
  '',
  `Your first action MUST be to read and internalise \`.agent/sub-agents/templates/cricket.md\`. ${READ_WHOLE.claude}`,
  '',
  AFTER_COMPACTION,
  '',
  limitParagraph('cricket-high'),
  '',
  'Judge and report from the supplied context.',
  '',
].join('\n');

const VOTER_PROMPT = 'You are a voter. You have no tools —\njudge only from the supplied evidence.';

/** A zero-tool role whose Claude body names its template's System prompt block, turn-bounded. */
const VOTER_UNREAD: RoleDeclaration = {
  kind: 'role',
  name: 'voter',
  description: 'Voter judges one candidate.',
  platforms: ['claude', 'codex'],
  claude: { tools: 'none', maxTurns: 4, body: 'system-prompt' },
};

/** The same role with the block the reader carries from its template. */
const VOTER: RoleDeclaration = { ...VOTER_UNREAD, systemPrompt: VOTER_PROMPT };

function textsOf(declarations: readonly (RoleDeclaration | FanOutDeclaration)[]) {
  const rendered = renderSubagentAdapters(declarations, CAPABILITIES);
  expect(rendered.ok).toBe(true);
  return new Map(rendered.ok ? rendered.value.map((entry) => [entry.path, entry.text]) : []);
}

/** The description line of alpha's Claude adapter rendered with the given description. */
const claudeDescriptionLine = (description: string): string | undefined =>
  textsOf([{ ...ALPHA, platforms: ['claude'], description }])
    .get('.claude/agents/alpha.md')
    ?.split('\n')[2];

/** The front matter of alpha's Claude adapter rendered with the given Claude fields. */
const claudeFrontMatter = (claude: RoleDeclaration['claude']): string | undefined =>
  textsOf([{ ...ALPHA, platforms: ['claude'], claude }])
    .get('.claude/agents/alpha.md')
    ?.split('\n---\n')[0];

describe('renderSubagentAdapters', () => {
  it('renders a standard role on both surfaces from the defaults, an apostrophe putting the description in double quotes as the formatter keeps it', () => {
    const texts = textsOf([ALPHA]);
    expect([...texts.keys()]).toStrictEqual([
      '.claude/agents/alpha.md',
      '.codex/agents/alpha.toml',
    ]);
    expect(texts.get('.claude/agents/alpha.md')).toBe(CLAUDE_ALPHA);
    expect(texts.get('.codex/agents/alpha.toml')).toBe(CODEX_ALPHA);
  });

  it('renders a role with its deviations: inherited tools omitted, a colour before the permission mode, a Codex model, a pointer tail and a note in place of the closing', () => {
    const texts = textsOf([PROSE]);
    expect([...texts.keys()]).toStrictEqual([
      '.claude/agents/prose.md',
      '.codex/agents/prose.toml',
    ]);
    expect(texts.get('.claude/agents/prose.md')).toBe(CLAUDE_PROSE);
    expect(texts.get('.codex/agents/prose.toml')).toBe(CODEX_PROSE);
  });

  it('renders a fan-out as its variants, each exactly as declared: its own title, its fields in the measured order, no defaults filled', () => {
    const texts = textsOf([CRICKET]);
    expect([...texts.keys()]).toStrictEqual(['.claude/agents/cricket-high.md']);
    expect(texts.get('.claude/agents/cricket-high.md')).toBe(CLAUDE_CRICKET_HIGH);
  });

  it("renders a role's capability as each platform's model from the capability map, in the model's place, every other line as without it", () => {
    const texts = textsOf([{ ...ALPHA, capability: 'strong' }]);
    expect(texts.get('.claude/agents/alpha.md')).toBe(
      CLAUDE_ALPHA.replace('permissionMode: plan\n', 'permissionMode: plan\nmodel: opus\n'),
    );
    expect(texts.get('.codex/agents/alpha.toml')).toBe(
      CODEX_ALPHA.replace(
        'model_reasoning_effort = "high"\n',
        'model = "gpt-strong"\nmodel_reasoning_effort = "high"\n',
      ),
    );
  });

  it("renders a variant's capability as the model of each adapter it names, and a System prompt role's beside its declared fields", () => {
    const light: FanOutDeclaration = {
      kind: 'fan-out',
      name: 'cricket',
      variants: [
        {
          name: 'cricket-low',
          platforms: ['claude', 'codex'],
          description: 'Fast low-effort check.',
          capability: 'light',
          claude: { tools: 'Read', effort: 'low' },
        },
      ],
    };
    const variant = textsOf([light]);
    expect(variant.get('.claude/agents/cricket-low.md')).toContain(
      'tools: Read\nmodel: haiku\neffort: low\n',
    );
    expect(variant.get('.codex/agents/cricket-low.toml')).toContain('model = "gpt-light"\n');
    const voter = textsOf([{ ...VOTER, capability: 'frontier' }]);
    expect(voter.get('.claude/agents/voter.md')).toContain('tools:\nmodel: fable\nmaxTurns: 4\n');
    expect(voter.get('.codex/agents/voter.toml')).toContain('model = "gpt-frontier"\n');
  });

  it('refuses a spec naming a capability beside a platform model, which the schema refuses but a declaration built in code can carry, and renders nothing', () => {
    const both: RoleDeclaration = { ...ALPHA, capability: 'strong', codex: { model: 'gpt-x' } };
    expect(renderSubagentAdapters([both], CAPABILITIES)).toStrictEqual({
      ok: false,
      error:
        'alpha: codex.model: names a capability, which sets the model on every platform (.agent/sub-agents/capabilities.json), and a platform model; declare one or the other; refusing to render the sub-agent adapters',
    });
  });

  it('quotes a description as the formatter keeps it: single quotes with the apostrophe doubled when a double quote is present, else double quotes for an apostrophe, else single', () => {
    expect(claudeDescriptionLine('Plain.')).toBe("description: 'Plain.'");
    expect(claudeDescriptionLine('Says "hi".')).toBe(`description: 'Says "hi".'`);
    expect(claudeDescriptionLine(`It's`)).toBe(`description: "It's"`);
    expect(claudeDescriptionLine(`It's "so".`)).toBe(`description: 'It''s "so".'`);
    expect(claudeDescriptionLine(`It's 'so' "x".`)).toBe(`description: 'It''s ''so'' "x".'`);
    expect(claudeDescriptionLine(String.raw`C:\it's`)).toBe(String.raw`description: "C:\\it's"`);
  });

  it("renders a zero-tool role's Claude adapter with the null-value tools field, the turn bound, and the System prompt block inline in place of the pointer, no default filled; its Codex adapter still points to the template", () => {
    const texts = textsOf([VOTER]);
    const claude = texts.get('.claude/agents/voter.md');
    expect(claude).toContain(`tools:\nmaxTurns: 4\n---\n\n${VOTER_PROMPT}\n`);
    expect(claude).toContain('templates/voter.md');
    const codex = texts.get('.codex/agents/voter.toml');
    expect(codex).toContain('templates/voter.md');
    expect(codex).not.toContain(VOTER_PROMPT);
  });

  it('refuses a Claude body naming the System prompt block when the declaration carries no System prompt text', () => {
    expect(unwrapErr(renderSubagentAdapters([VOTER_UNREAD], CAPABILITIES))).toMatch(
      /^\.claude\/agents\/voter\.md: /u,
    );
  });

  it('renders a Codex description on the Codex adapter and nowhere else', () => {
    const texts = textsOf([{ ...ALPHA, codex: { description: 'Alpha on Codex.' } }]);
    const codex = texts.get('.codex/agents/alpha.toml');
    expect(codex).toContain('Alpha on Codex.');
    expect(codex).not.toContain(ALPHA.description);
    expect(texts.get('.claude/agents/alpha.md')).toContain(ALPHA.description);
    const unsafe: RoleDeclaration = { ...ALPHA, codex: { description: 'Says "hi".' } };
    expect(unwrapErr(renderSubagentAdapters([unsafe], CAPABILITIES))).toMatch(
      /^\.codex\/agents\/alpha\.toml: /u,
    );
  });

  it('renders a System prompt body with a declared tool list exactly as declared: its tools, its deny list and its turn bound, no permission mode filled', () => {
    const mapper: RoleDeclaration = {
      kind: 'role',
      name: 'mapper',
      description: 'Mapper reads one window.',
      platforms: ['claude'],
      claude: {
        tools: 'Read',
        disallowedTools: 'Bash, Write, Edit',
        maxTurns: 16,
        body: 'system-prompt',
      },
      systemPrompt: 'Read is your only tool.',
    };
    expect(textsOf([mapper]).get('.claude/agents/mapper.md')).toContain(
      'tools: Read\ndisallowedTools: Bash, Write, Edit\nmaxTurns: 16\n---',
    );
  });

  it('a variant inheriting tools carries no tools line', () => {
    const inheriting: FanOutDeclaration = {
      ...CRICKET,
      variants: [{ ...CRICKET.variants[0], claude: { tools: 'inherit', color: 'green' } }],
    };
    expect(textsOf([inheriting]).get('.claude/agents/cricket-high.md')).toContain(
      "description: 'Fast high-effort check.'\ncolor: green\n---",
    );
  });

  it("refuses a pointer tail carrying a backtick, which the reader takes for the path's delimiter, before any projection returns", () => {
    const ticked: RoleDeclaration = { ...ALPHA, claude: { pointerTail: ' see `x`.' } };
    expect(renderSubagentAdapters([ticked], CAPABILITIES)).toStrictEqual({
      ok: false,
      error:
        ".claude/agents/alpha.md: the pointer tail carries a backtick, which the reader takes for the path's delimiter; refusing to render it",
    });
  });

  it('refuses a Codex instructions block a TOML multi-line basic string cannot carry verbatim: a triple quote or a backslash in the note', () => {
    const tripled: RoleDeclaration = { ...ALPHA, codex: { note: 'Ends with """ here.' } };
    expect(renderSubagentAdapters([tripled], CAPABILITIES)).toStrictEqual({
      ok: false,
      error:
        '.codex/agents/alpha.toml: the instructions prose carries a backslash, a triple quote or a control character the TOML block cannot carry verbatim; refusing to render it',
    });
    const slashed: RoleDeclaration = { ...ALPHA, codex: { pointerTail: String.raw` \ then.` } };
    expect(renderSubagentAdapters([slashed], CAPABILITIES).ok).toBe(false);
  });

  it('serialises every Claude field value as a YAML scalar: plain where YAML reads it plain, else quoted by the measured rule (a comment marker, a mapping separator, a leading indicator)', () => {
    expect(
      claudeFrontMatter({ tools: 'foo # bar', color: 'a: b', model: '- x', effort: 'high' }),
    ).toBe(
      [
        '---',
        'name: alpha',
        'description: "Alpha reviews a: it\'s thorough."',
        "tools: 'foo # bar'",
        'disallowedTools: Write, Edit',
        "color: 'a: b'",
        'permissionMode: plan',
        "model: '- x'",
        'effort: high',
      ].join('\n'),
    );
  });

  it('refuses a name two declarations render (a role and a fan-out variant), so --fix never writes one path twice', () => {
    const clash: RoleDeclaration = { ...ALPHA, name: 'cricket-high' };
    expect(renderSubagentAdapters([CRICKET, clash], CAPABILITIES)).toStrictEqual({
      ok: false,
      error:
        'cricket-high: rendered by more than one declaration (a role and a fan-out variant, or two fan-outs); refusing to render the sub-agent adapters',
    });
  });

  it.each([
    { tools: 'Read, Bash(git log:*)', carried: true },
    { tools: 'inherit', carried: true },
    { tools: 'Read, Grep', carried: false },
  ])(
    'gives the shell lines to an agent whose Claude tools are $tools on both platforms: $carried',
    ({ tools, carried }) => {
      const texts = [...textsOf([{ ...ALPHA, claude: { tools } }]).values()];
      expect(texts.map((text) => text.includes(SHELL_LINES))).toStrictEqual([carried, carried]);
    },
  );

  it('renders a role only on the platforms it names', () => {
    const claudeOnly: RoleDeclaration = { ...ALPHA, platforms: ['claude'] };
    expect([...textsOf([claudeOnly]).keys()]).toStrictEqual(['.claude/agents/alpha.md']);
  });

  it('renders declarations in name order whatever order they arrive in', () => {
    const texts = textsOf([PROSE, ALPHA]);
    expect([...texts.keys()][0]).toBe('.claude/agents/alpha.md');
  });

  it('refuses a Codex description a TOML basic string cannot carry verbatim, naming the adapter, and renders nothing', () => {
    const quoted: RoleDeclaration = { ...ALPHA, description: 'Alpha says "hi".' };
    expect(renderSubagentAdapters([quoted], CAPABILITIES)).toStrictEqual({
      ok: false,
      error:
        '.codex/agents/alpha.toml: the description carries a character a TOML basic string cannot carry verbatim (a double quote, a backslash or a control character); refusing to render it',
    });
    const escaped: RoleDeclaration = { ...ALPHA, description: String.raw`Alpha \ slash.` };
    expect(renderSubagentAdapters([escaped], CAPABILITIES).ok).toBe(false);
  });
});

describe('the kind and the role that a declaration may say', () => {
  it('change no adapter, plain or with variants', () => {
    const said = { node: 'template', role: 'reviewer' };

    expect(
      textsOf([
        { ...ALPHA, ...said },
        { ...CRICKET, ...said },
      ]),
    ).toStrictEqual(textsOf([ALPHA, CRICKET]));
  });
});

describe('renderSubagentAdapters, omitClaudeMd', () => {
  it('renders a declared omitClaudeMd as the last Claude field, a role or a variant, and no line where none is declared', () => {
    expect(claudeFrontMatter({ omitClaudeMd: true })).toMatch(
      /\npermissionMode: plan\nomitClaudeMd: true$/u,
    );
    expect(claudeFrontMatter({ omitClaudeMd: false })).toMatch(/\nomitClaudeMd: false$/u);
    const light: FanOutDeclaration = {
      ...CRICKET,
      variants: [{ ...CRICKET.variants[0], claude: { tools: 'Read', omitClaudeMd: true } }],
    };
    expect(textsOf([light]).get('.claude/agents/cricket-high.md')).toContain(
      'tools: Read\nomitClaudeMd: true\n---',
    );
    expect(claudeFrontMatter({})).not.toContain('omitClaudeMd');
  });
});

describe('renderSubagentAdapters, shellLines', () => {
  it('gives no shell lines, on either platform, to an agent with a shell whose template holds its own, and shows the choice in no adapter', () => {
    const own: RoleDeclaration = {
      ...ALPHA,
      claude: { tools: 'Read, Bash', shellLines: 'template' },
    };
    const texts = [...textsOf([own]).values()];
    expect(texts.map((text) => text.includes(SHELL_LINES))).toStrictEqual([false, false]);
    expect(texts.map((text) => text.includes('shellLines'))).toStrictEqual([false, false]);
  });
});

describe('renderSubagentAdapters, how long a subagent runs', () => {
  it.each([
    { name: 'reviewer', limit: '15 minutes or 15 turns' },
    { name: 'implementer', limit: '30 minutes or 25 turns' },
    { name: 'builder', limit: '30 minutes or 25 turns' },
    { name: 'coordinator', limit: '50 minutes or 50 turns' },
  ])('tells $name on both platforms that it has at most $limit', ({ name, limit }) => {
    const texts = [...textsOf([{ ...ALPHA, name }]).values()];
    expect(texts.map((text) => text.includes(`run for at most ${limit},`))).toStrictEqual([
      true,
      true,
    ]);
  });

  it('takes the limit of a variant from its own name and not from its template', () => {
    const builder: FanOutDeclaration = {
      ...CRICKET,
      variants: [{ ...CRICKET.variants[0], name: 'builder' }],
    };
    expect(textsOf([builder]).get('.claude/agents/builder.md')).toContain(
      'run for at most 30 minutes or 25 turns,',
    );
  });

  it('gives the Lead Coordinator, which is only ever a main session, no limit and no gap in its place', () => {
    const text = textsOf([{ ...ALPHA, name: 'lead-coordinator' }]).get(
      '.claude/agents/lead-coordinator.md',
    );
    expect(text).not.toContain('run for at most');
    expect(text).toContain(`${AFTER_COMPACTION}\n\nThis file is a thin Claude Code adapter.`);
  });
});
