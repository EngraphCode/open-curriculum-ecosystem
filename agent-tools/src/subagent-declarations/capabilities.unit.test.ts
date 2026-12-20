import { unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseCapabilities } from './capabilities.js';

/**
 * The capability map (`.agent/sub-agents/capabilities.json`): each of the four tiers a
 * declaration may name, mapped to the model each platform's adapter carries for it. Every
 * tier and every platform is present, and nothing else is.
 */

const MAP = {
  frontier: { claude: 'fable', codex: 'gpt-frontier' },
  strong: { claude: 'opus', codex: 'gpt-strong' },
  medium: { claude: 'sonnet', codex: 'gpt-medium' },
  light: { claude: 'haiku', codex: 'gpt-light' },
};

const MODEL_NAME = 'a model name: letters, digits and the characters . _ : - only';

const refusalFor = (value: unknown): string => unwrapErr(parseCapabilities(JSON.stringify(value)));

describe('parseCapabilities', () => {
  it('reads every tier with a model for every platform', () => {
    expect(parseCapabilities(JSON.stringify(MAP))).toStrictEqual({ ok: true, value: MAP });
  });

  it('refuses text that is not JSON, naming the file', () => {
    expect(unwrapErr(parseCapabilities('{ frontier'))).toMatch(
      /^\.agent\/sub-agents\/capabilities\.json: not JSON \(/u,
    );
  });

  it('refuses a tier missing, naming it', () => {
    expect(refusalFor({ frontier: MAP.frontier, strong: MAP.strong, medium: MAP.medium })).toBe(
      '.agent/sub-agents/capabilities.json: light: Invalid input: expected object, received undefined',
    );
  });

  it('refuses a tier outside the four, naming it', () => {
    expect(refusalFor({ ...MAP, extreme: MAP.frontier })).toBe(
      '.agent/sub-agents/capabilities.json: Unrecognized key: "extreme"',
    );
  });

  it('refuses a platform missing from a tier, or one the estate renders no adapter for', () => {
    expect(refusalFor({ ...MAP, strong: { claude: 'opus' } })).toBe(
      '.agent/sub-agents/capabilities.json: strong.codex: Invalid input: expected string, received undefined',
    );
    expect(refusalFor({ ...MAP, strong: { ...MAP.strong, gemini: 'pro' } })).toBe(
      '.agent/sub-agents/capabilities.json: strong: Unrecognized key: "gemini"',
    );
  });

  it('refuses a model that is empty or not one line', () => {
    expect(refusalFor({ ...MAP, medium: { ...MAP.medium, claude: '' } })).toMatch(
      /^\.agent\/sub-agents\/capabilities\.json: medium\.claude: /u,
    );
    expect(refusalFor({ ...MAP, medium: { ...MAP.medium, codex: 'a\nb' } })).toBe(
      `.agent/sub-agents/capabilities.json: medium.codex: ${MODEL_NAME}`,
    );
  });

  it('refuses a model carrying a character outside a model name, naming the tier and platform', () => {
    expect(refusalFor({ ...MAP, strong: { ...MAP.strong, claude: 'opus 4' } })).toBe(
      `.agent/sub-agents/capabilities.json: strong.claude: ${MODEL_NAME}`,
    );
    expect(refusalFor({ ...MAP, light: { ...MAP.light, codex: 'gpt"x' } })).toBe(
      `.agent/sub-agents/capabilities.json: light.codex: ${MODEL_NAME}`,
    );
    expect(
      parseCapabilities(
        JSON.stringify({ ...MAP, light: { claude: 'claude-haiku-4.5', codex: 'org:gpt_6' } }),
      ).ok,
    ).toBe(true);
  });
});
