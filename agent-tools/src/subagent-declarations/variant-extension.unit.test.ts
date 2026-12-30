import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CapabilityModels } from './capabilities.js';
import { renderSubagentAdapters } from './render-subagent-adapters.js';
import { parseSubagentDeclaration } from './subagent-declaration.js';

/** A variant that declares everything itself, on both platforms. */
const pilot = {
  name: 'pilot',
  platforms: ['claude', 'codex'],
  description: 'Flies.',
  capability: 'strong',
  claude: {
    tools: 'Read, Bash(ls:*)',
    disallowedTools: 'Write',
    permissionMode: 'default',
    note: 'Fly.',
  },
  codex: { description: 'Flies on Codex.', effort: 'high', note: 'Fly on Codex.' },
};

/** A variant that says only what it adds to the pilot. */
const leadPilot = {
  name: 'lead-pilot',
  extends: 'pilot',
  platforms: ['claude'],
  description: 'Leads.',
  adds: { tools: 'mcp__radio__*', note: 'Lead the others.' },
};

const parsePilots = (...variants: readonly unknown[]) =>
  parseSubagentDeclaration('pilot', { variants });

const models: CapabilityModels = {
  frontier: { claude: 'c1', codex: 'x1' },
  strong: { claude: 'c2', codex: 'x2' },
  medium: { claude: 'c3', codex: 'x3' },
  light: { claude: 'c4', codex: 'x4' },
};

/** Every adapter the variants render, by path. */
const rendered = (...variants: readonly unknown[]) =>
  new Map(
    unwrap(renderSubagentAdapters([unwrap(parsePilots(...variants))], models)).map(
      ({ path, text }) => [path, text],
    ),
  );

const group = (command: string) => ({ hooks: [{ type: 'command', command }] });

describe('a variant that extends another', () => {
  it('renders the tools and the note of its base with its own after them, and its own name, title and description', () => {
    const adapters = rendered(pilot, leadPilot);
    const lead = adapters.get('.claude/agents/lead-pilot.md');

    expect(lead).toContain('name: lead-pilot\n');
    expect(lead).toContain("description: 'Leads.'\n");
    expect(lead).toContain('tools: Read, Bash(ls:*), mcp__radio__*\n');
    expect(lead).toContain('disallowedTools: Write\n');
    expect(lead).toContain('model: c2\n');
    expect(lead).toContain('# Lead Pilot\n');
    expect(lead).toContain('`.agent/sub-agents/templates/pilot.md`');
    expect(lead).toContain('Fly.\n\nLead the others.\n');
  });

  it('renders only on the platforms it names, and leaves the adapters of its base as they were', () => {
    const alone = rendered(pilot);
    const both = rendered(pilot, leadPilot);

    expect([...both.keys()].filter((path) => !alone.has(path))).toStrictEqual([
      '.claude/agents/lead-pilot.md',
    ]);
    for (const [path, text] of alone) {
      expect(both.get(path)).toBe(text);
    }
  });

  it('takes the note of its base on each platform it names, with its own after it, and shows its own description there', () => {
    const adapters = rendered(pilot, { ...leadPilot, platforms: ['claude', 'codex'] });

    const lead = adapters.get('.codex/agents/lead-pilot.toml');
    expect(lead).toContain('Fly on Codex.\n\nLead the others.\n');
    expect(lead).toContain('description = "Leads."\n');
  });

  it('renders the hooks that it adds after those of its base, as the last fields', () => {
    const watched = { ...pilot, claude: { ...pilot.claude, hooks: { Stop: [group('log')] } } };
    const check = { type: 'command', command: '"$ROOT/check" now', timeout: 9, asyncRewake: true };
    const lead = {
      ...leadPilot,
      adds: {
        hooks: { Stop: [group('count')], PostToolUse: [{ matcher: 'Bash', hooks: [check] }] },
      },
    };
    expect(rendered(watched, lead).get('.claude/agents/lead-pilot.md')).toContain(
      [
        'hooks:',
        '  Stop:',
        '    - hooks:',
        '        - type: command',
        '          command: log',
        '    - hooks:',
        '        - type: command',
        '          command: count',
        '  PostToolUse:',
        '    - matcher: Bash',
        '      hooks:',
        '        - type: command',
        `          command: '"$ROOT/check" now'`,
        '          timeout: 9',
        '          asyncRewake: true',
        '---',
      ].join('\n'),
    );
  });

  it('may stand before its base', () => {
    expect(rendered(leadPilot, pilot).get('.claude/agents/lead-pilot.md')).toBe(
      rendered(pilot, leadPilot).get('.claude/agents/lead-pilot.md'),
    );
  });

  it('is refused where its base is not a variant of the template', () => {
    expect(unwrapErr(parsePilots(pilot, { ...leadPilot, extends: 'captain' }))).toBe(
      'pilot: variants.1.extends: "captain" is not a variant this template declares',
    );
  });

  it('is refused where its base extends another, or is itself', () => {
    const chief = { ...leadPilot, name: 'chief-pilot', extends: 'lead-pilot' };
    expect(unwrapErr(parsePilots(pilot, leadPilot, chief))).toBe(
      'pilot: variants.2.extends: "lead-pilot" itself extends another; extend a variant that is written out in full',
    );
    expect(unwrapErr(parsePilots(pilot, { ...leadPilot, extends: 'lead-pilot' }))).toMatch(
      /^pilot: variants\.1\.extends: "lead-pilot" itself extends another/u,
    );
  });

  it('is refused on a platform that its base has no adapter for, also where it adds nothing', () => {
    const onClaude = { ...pilot, platforms: ['claude'], codex: undefined };
    const bare = { ...leadPilot, platforms: ['claude', 'codex'], adds: undefined };
    expect(unwrapErr(parsePilots(onClaude, bare))).toBe(
      'pilot: variants.1.platforms: "pilot" has no codex adapter to extend',
    );
  });

  it.each(['none', 'inherit', 'Read, none'])('is refused where it adds the tools `%s`', (tools) => {
    expect(unwrapErr(parsePilots(pilot, { ...leadPilot, adds: { tools } }))).toMatch(
      /^pilot: variants\.1\.adds\.tools: /u,
    );
  });

  it('is refused where it writes a field of its base, or where a variant adds to nothing', () => {
    expect(unwrapErr(parsePilots(pilot, { ...leadPilot, claude: { tools: 'Read' } }))).toMatch(
      /^pilot: variants\.1\.claude: /u,
    );
    expect(unwrapErr(parsePilots(pilot, { ...leadPilot, capability: 'light' }))).toMatch(
      /^pilot: variants\.1\.capability: /u,
    );
    expect(unwrapErr(parsePilots({ ...pilot, adds: { note: 'More.' } }))).toMatch(
      /^pilot: variants\.0\.adds: /u,
    );
  });

  it('is refused where its base has no list of tools, or no note, to add to', () => {
    const inherits = { ...pilot, claude: { ...pilot.claude, tools: 'inherit' } };
    expect(unwrapErr(parsePilots(inherits, leadPilot))).toMatch(
      /^pilot: variants\.1\.adds\.tools: /u,
    );
    const silent = { ...pilot, claude: { tools: 'Read' } };
    expect(unwrapErr(parsePilots(silent, leadPilot))).toMatch(/^pilot: variants\.1\.adds\.note: /u);
  });
});
