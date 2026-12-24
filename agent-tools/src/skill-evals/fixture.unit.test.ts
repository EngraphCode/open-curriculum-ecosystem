/**
 * Unit tests for the skill eval fixture boundary.
 *
 * @remarks
 * Each test describes one shape of fixture text and the parse result the
 * boundary must return for it: a conforming fixture parses to its typed
 * value; a malformed one is refused with the boundary named. Literal inputs,
 * no IO.
 */

import { unwrapErr, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseSkillEvalsFixture, parseTriggerValidation } from './fixture.js';

const conformingFixture = JSON.stringify({
  skill_name: 'user-value',
  standing: 'placeholder',
  evals: [
    {
      id: 1,
      prompt: 'Rework these stories.',
      expected_output: 'A provisional model.',
      assertions: ['The dashboard is a proposed response', 'No quotations are invented'],
    },
  ],
});

/** The text of a one-case fixture whose case declares the given workspace. */
function withWorkspace(workspace: readonly object[]): string {
  return JSON.stringify({
    skill_name: 'plan',
    standing: 'placeholder',
    evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'], workspace }],
  });
}

/** The text of a one-case fixture whose case declares the given files to be written beside a workspace of one file. */
function withWrites(writes: readonly object[]): string {
  const workspace = [{ path: 'status.md', content: 'draft' }];
  return JSON.stringify({
    skill_name: 'plan',
    standing: 'placeholder',
    evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'], workspace, writes }],
  });
}

/** The text of a one-case fixture for `user-value` with the given standing and prompt. */
function withStanding(standing: unknown, prompt: string): string {
  return JSON.stringify({
    skill_name: 'user-value',
    standing,
    evals: [{ id: 7, prompt, expected_output: 'e', assertions: ['a'] }],
  });
}

describe('parseSkillEvalsFixture', () => {
  it('parses a conforming fixture to its cases', () => {
    const fixture = unwrapOrThrow(parseSkillEvalsFixture(conformingFixture));
    expect(fixture.skill_name).toBe('user-value');
    expect(fixture.evals[0]?.assertions).toHaveLength(2);
  });

  it('refuses text that is not JSON, naming the file', () => {
    expect(unwrapErr(parseSkillEvalsFixture('{not json')).message).toContain('evals.json');
  });

  it('refuses a case without assertions, naming the file', () => {
    const text = JSON.stringify({
      skill_name: 'user-value',
      standing: 'placeholder',
      evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: [] }],
    });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('evals.json');
  });

  it('parses the skills a handoff case expects to reach, and refuses an empty list', () => {
    const one = { id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'] };
    const declared = JSON.stringify({
      skill_name: 'plan',
      standing: 'placeholder',
      evals: [{ ...one, skills_expected: ['user-value', 'specify'] }],
    });
    expect(unwrapOrThrow(parseSkillEvalsFixture(declared)).evals[0]?.skills_expected).toEqual([
      'user-value',
      'specify',
    ]);
    const empty = JSON.stringify({
      skill_name: 'plan',
      standing: 'placeholder',
      evals: [{ ...one, skills_expected: [] }],
    });
    expect(unwrapErr(parseSkillEvalsFixture(empty)).message).toContain('skills_expected');
  });

  it('parses the workspace files a case declares, a dot-leading directory and file name among them', () => {
    const workspace = [
      { path: '.agent/plans/active/intake.plan.md', content: '# Intake\n' },
      { path: '.gitignore', content: '' },
      { path: 'notes/a..b.md', content: 'x' },
    ];
    expect(
      unwrapOrThrow(parseSkillEvalsFixture(withWorkspace(workspace))).evals[0]?.workspace,
    ).toEqual(workspace);
  });

  it.each([
    { why: 'an absolute path', path: '/etc/hosts' },
    { why: 'a path that climbs out', path: 'plans/../../outside.md' },
    { why: 'a path with a dot segment', path: './plans/a.md' },
    { why: 'a path with a backslash', path: String.raw`plans\a.md` },
    { why: 'a path with a trailing slash', path: 'plans/' },
    { why: 'a path with a space', path: 'plans/a b.md' },
    { why: 'a path with a shell character', path: 'plans/$(x).md' },
    { why: 'an empty path', path: '' },
  ])('refuses a workspace file at $why', ({ path }) => {
    const text = withWorkspace([{ path, content: 'x' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      'workspace path must be relative, with no dot segment',
    );
  });

  it.each([
    { path: '.claude/settings.json' },
    { path: '.CLAUDE/skills/plan/SKILL.md' },
    { path: '.mcp.json' },
    { path: 'CLAUDE.md' },
    { path: 'docs/claude.md' },
    { path: 'CLAUDE.local.md' },
    { path: '.git/hooks/pre-commit' },
  ])('refuses the workspace path $path, which would configure the session', ({ path }) => {
    const text = withWorkspace([{ path, content: 'x' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      'workspace path must not name session configuration',
    );
  });

  it('refuses an empty workspace list', () => {
    expect(unwrapErr(parseSkillEvalsFixture(withWorkspace([]))).message).toContain('workspace');
  });

  it('refuses an unknown key on a workspace file', () => {
    const text = withWorkspace([{ path: 'a.md', content: 'x', mode: '755' }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('mode');
  });

  it.each([
    { why: 'the same path twice', first: 'a.md', second: 'a.md' },
    { why: 'two paths that differ only by case', first: 'README.md', second: 'readme.md' },
    { why: 'a file that is also a directory of another', first: 'a', second: 'a/b.md' },
  ])('refuses $why in one case, naming the case and both paths', ({ first, second }) => {
    const text = withWorkspace([
      { path: first, content: 'x' },
      { path: second, content: 'y' },
    ]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(
      `case 1 declares workspace files '${first}' and '${second}', which cannot both exist`,
    );
  });

  it('parses the files a case is to write, each with its assertions, one that edits a workspace file among them', () => {
    const writes = [
      { path: 'notes/merged.md', assertions: ['Holds both notes', 'Repeats no line'] },
      { path: 'status.md', assertions: ['Says final'] },
    ];
    expect(unwrapOrThrow(parseSkillEvalsFixture(withWrites(writes))).evals[0]?.writes).toEqual(
      writes,
    );
  });

  it.each([
    { path: '/etc/hosts', reason: 'workspace path must be relative, with no dot segment' },
    { path: '../outside.md', reason: 'workspace path must be relative, with no dot segment' },
    { path: 'a b.md', reason: 'workspace path must be relative, with no dot segment' },
    { path: '.claude/settings.json', reason: 'workspace path must not name session configuration' },
    { path: 'CLAUDE.md', reason: 'workspace path must not name session configuration' },
  ])('refuses the path $path for a file to be written', ({ path, reason }) => {
    const text = withWrites([{ path, assertions: ['a'] }]);
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain(reason);
  });

  it.each([
    { why: 'an empty list of files to be written', writes: [] },
    { why: 'a file to be written with no assertion', writes: [{ path: 'a.md', assertions: [] }] },
  ])('refuses $why', ({ writes }) => {
    expect(unwrapErr(parseSkillEvalsFixture(withWrites(writes))).message).toContain('writes');
  });

  it.each([
    { why: 'one file to be written declared twice', paths: ['a.md', 'a.md'] },
    { why: 'an edited workspace file declared twice', paths: ['status.md', 'status.md'] },
    { why: 'a file that differs from a workspace file only by case', paths: ['STATUS.md'] },
    { why: 'a file below a workspace file', paths: ['status.md/a.md'] },
  ])('refuses $why', ({ paths }) => {
    const text = withWrites(paths.map((path) => ({ path, assertions: ['a'] })));
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('cannot both exist');
  });

  it('refuses duplicate case ids', () => {
    const one = { id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'] };
    const text = JSON.stringify({
      skill_name: 'user-value',
      standing: 'placeholder',
      evals: [one, one],
    });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('duplicate case id 1');
  });

  it.each([
    { what: 'no standing', standing: undefined },
    { what: 'a standing it does not know', standing: 'good' },
  ])('refuses a suite with $what, naming both values and the page they are on', ({ standing }) => {
    const { message } = unwrapErr(parseSkillEvalsFixture(withStanding(standing, 'p')));
    expect(message).toContain('"real"');
    expect(message).toContain('"placeholder"');
    expect(message).toContain('.agent/skills/skill-canonical-template.md');
  });

  it.each([
    { prompt: 'Run /user-value on this.', words: '/user-value' },
    { prompt: 'Run /oak-user-value on this.', words: '/oak-user-value' },
    { prompt: 'Use the user-value skill.', words: 'user-value skill' },
    { prompt: 'Use the `oak-user-value` skill.', words: 'oak-user-value` skill' },
    { prompt: 'Follow the skill user-value.', words: 'skill user-value' },
    { prompt: 'Follow the skill `oak-user-value`.', words: 'skill `oak-user-value' },
    { prompt: 'User-Value Skill, please.', words: 'User-Value Skill' },
    { prompt: 'Use the "user-value" skill.', words: 'user-value" skill' },
    { prompt: 'Use the **user-value** skill.', words: 'user-value** skill' },
    { prompt: 'Use the _user-value_ skill.', words: 'user-value_ skill' },
    { prompt: "Follow the skill 'user-value'.", words: "skill 'user-value" },
    { prompt: 'Follow the skill _user-value_.', words: 'skill _user-value' },
    { prompt: 'Use the user-value  skill.', words: 'user-value  skill' },
    { prompt: 'Use the user-value\nskill.', words: 'user-value\nskill' },
  ])(
    'refuses a real suite whose prompt is "$prompt", naming the case and the words',
    ({ prompt, words }) => {
      const { message } = unwrapErr(parseSkillEvalsFixture(withStanding('real', prompt)));
      expect(message).toContain('case 7');
      expect(message).toContain(`"${words}"`);
    },
  );

  it.each([
    { prompt: 'Decide whether this skill change is warranted.' },
    { prompt: 'Say what the user-value of this story is.' },
    { prompt: 'Read .agent/skills/planning/user-value/references/a.md first.' },
    { prompt: 'List the files in .agent/skills/planning/user-value first.' },
    { prompt: 'Read /user-value.md first.' },
    { prompt: 'Run /user-value-model on this.' },
    { prompt: 'Use the end-user-value-model skill.' },
    { prompt: 'Follow the skill user-value-model.' },
  ])('accepts a real suite whose prompt is "$prompt"', ({ prompt }) => {
    const fixture = unwrapOrThrow(parseSkillEvalsFixture(withStanding('real', prompt)));
    expect(fixture.standing).toBe('real');
  });

  it('accepts a placeholder whose prompt names its skill', () => {
    const text = withStanding('placeholder', 'Use the user-value skill.');
    expect(unwrapOrThrow(parseSkillEvalsFixture(text)).standing).toBe('placeholder');
  });

  it('refuses an unknown key, so a misspelt field never passes silently', () => {
    const text = JSON.stringify({
      skill_name: 'user-value',
      standing: 'placeholder',
      evals: [{ id: 1, prompt: 'p', expected_output: 'e', assertions: ['a'], asserts: [] }],
    });
    expect(unwrapErr(parseSkillEvalsFixture(text)).message).toContain('asserts');
  });
});

describe('parseTriggerValidation', () => {
  it('parses a list of trigger examples', () => {
    const examples = unwrapOrThrow(
      parseTriggerValidation(
        JSON.stringify([
          { query: 'Rework these stories', should_trigger: true },
          { query: 'Implement the settled heap', should_trigger: false },
        ]),
      ),
    );
    expect(examples.map((example) => example.should_trigger)).toEqual([true, false]);
  });

  it('refuses an example whose should_trigger is not a boolean, naming the file', () => {
    const text = JSON.stringify([{ query: 'q', should_trigger: 'yes' }]);
    expect(unwrapErr(parseTriggerValidation(text)).message).toContain('trigger-validation.json');
  });
});
