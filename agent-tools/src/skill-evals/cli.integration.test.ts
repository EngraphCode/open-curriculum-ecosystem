/**
 * Integration tests for the skill-evals CLI.
 *
 * @remarks
 * Each test describes one invocation's user-facing outcome: the exit code
 * (0 done, 1 a named refusal, 2 usage), what stdout and stderr carry, and
 * that help and usage errors touch no seam. Driven through the in-memory
 * seams and the unified agent-tools topic surface; no real IO.
 */

import { describe, expect, it } from 'vitest';

import { getJsonValue, isJsonObject, parseJsonText } from '../core/json.js';
import { runSkillEvalsTopic } from '../bin/agent-tools-cli-topics.js';
import { USAGE } from './args.js';
import { runSkillEvalsCli } from './cli.js';
import {
  capture,
  harness,
  REPO,
  refusingSeams,
  suiteText,
} from './test-helpers/in-memory-seams.js';

const SUITE = `${REPO}/.agent/skills/planning/user-value/evals/evals.json`;

const RUN = [
  'run',
  '--skill',
  '.agent/skills/planning/user-value',
  '--host-skill',
  'oak-user-value',
];

describe('runSkillEvalsCli', () => {
  it('prints usage and exits 0 on --help, touching no seam', () => {
    const stdout = capture();
    const stderr = capture();
    const code = runSkillEvalsCli({
      args: ['--help'],
      repoRoot: REPO,
      stdout,
      stderr,
      seams: refusingSeams(),
    });
    expect(code).toBe(0);
    expect(stdout.text()).toBe(`${USAGE}\n`);
    expect(stderr.text()).toBe('');
  });

  it('names a usage error on stderr, exits 2 and runs nothing', () => {
    const h = harness();
    const stdout = capture();
    const stderr = capture();
    const code = runSkillEvalsCli({
      args: ['run', '--skill', 'a'],
      repoRoot: REPO,
      stdout,
      stderr,
      seams: h.seams,
    });
    expect(code).toBe(2);
    expect(stderr.text()).toContain('--host-skill');
    expect(h.runs).toEqual([]);
  });

  it('reports each suite and the evidence directory, exit 0', () => {
    const h = harness();
    const stdout = capture();
    const stderr = capture();
    const code = runSkillEvalsCli({ args: RUN, repoRoot: REPO, stdout, stderr, seams: h.seams });
    expect(code).toBe(0);
    expect(stderr.text()).toBe('');
    expect(stdout.text()).toContain('cases: 1 cases, ablation with-without, USD 0.50');
    expect(stdout.text()).toContain('triggers: 1 cases, ablation none');
    expect(stdout.text()).toContain(
      `evidence: ${REPO}/.agent/skills/planning/user-value/evals/results/2026-09-27T11-05-00Z`,
    );
  });

  it.each([{ standing: 'placeholder' }, { standing: 'real' }] as const)(
    "prints a $standing suite's standing on the line of every suite",
    ({ standing }) => {
      const h = harness();
      h.files.set(SUITE, suiteText(standing));
      const stdout = capture();
      const stderr = capture();
      runSkillEvalsCli({ args: RUN, repoRoot: REPO, stdout, stderr, seams: h.seams });
      const [cases, triggers] = stdout.text().split('\n');
      expect(cases).toContain(`suite standing: ${standing}`);
      expect(triggers).toContain(`suite standing: ${standing}`);
    },
  );

  it('names each failed run under its suite, the failed assertion by number', () => {
    const h = harness(0, ['assertion-01']);
    const stdout = capture();
    const code = runSkillEvalsCli({
      args: RUN,
      repoRoot: REPO,
      stdout,
      stderr: capture(),
      seams: h.seams,
    });
    expect(code).toBe(0);
    expect(stdout.text().split('\n').slice(0, 4)).toEqual([
      'cases: 1 cases, ablation with-without, USD 0.50, failed runs 1, suite standing: placeholder (a pass does not show that the skill helps)',
      '  FAIL case-01 with run 1: assertion 1',
      'triggers: 1 cases, ablation none, USD 0.50, suite standing: placeholder (a pass does not show that the skill helps)',
      `evidence: ${REPO}/.agent/skills/planning/user-value/evals/results/2026-09-27T11-05-00Z`,
    ]);
  });

  it('notes a run that passed with an error under its suite, and counts no failed run', () => {
    const h = harness(0, [], 'exit 1: Reached maximum number of turns (4)');
    const stdout = capture();
    const code = runSkillEvalsCli({
      args: [...RUN, '--suite', 'triggers'],
      repoRoot: REPO,
      stdout,
      stderr: capture(),
      seams: h.seams,
    });
    expect(code).toBe(0);
    expect(stdout.text().split('\n').slice(0, 2)).toEqual([
      'triggers: 1 cases, ablation none, USD 0.50, suite standing: placeholder (a pass does not show that the skill helps)',
      '  NOTE trigger-01-fires with run 1: passed, with error: exit 1: Reached maximum number of turns (4)',
    ]);
  });

  it('with --json, writes the run summary as JSON on stdout', () => {
    const h = harness();
    const stdout = capture();
    const code = runSkillEvalsCli({
      args: [...RUN, '--json'],
      repoRoot: REPO,
      stdout,
      stderr: capture(),
      seams: h.seams,
    });
    expect(code).toBe(0);
    const summary = parseJsonText(stdout.text(), 'summary');
    expect(isJsonObject(summary)).toBe(true);
    if (isJsonObject(summary)) {
      expect(getJsonValue(summary, 'outDir')).toBe(
        `${REPO}/.agent/skills/planning/user-value/evals/results/2026-09-27T11-05-00Z`,
      );
    }
  });

  it.each([{ standing: 'placeholder' }, { standing: 'real' }] as const)(
    "with --json, carries a $standing suite's standing in the summary",
    ({ standing }) => {
      const h = harness();
      h.files.set(SUITE, suiteText(standing));
      const stdout = capture();
      const stderr = capture();
      const args = [...RUN, '--json'];
      runSkillEvalsCli({ args, repoRoot: REPO, stdout, stderr, seams: h.seams });
      expect(parseJsonText(stdout.text(), 'summary')).toMatchObject({ standing });
    },
  );

  it('names an operational refusal on stderr and exits 1', () => {
    const h = harness(1);
    const stderr = capture();
    const code = runSkillEvalsCli({
      args: RUN,
      repoRoot: REPO,
      stdout: capture(),
      stderr,
      seams: h.seams,
    });
    expect(code).toBe(1);
    expect(stderr.text()).toContain('claude exited 1');
  });

  it('refuses to run when the agent-tools package version cannot be read, before any runner invocation', () => {
    const h = harness();
    h.files.delete(`${REPO}/agent-tools/package.json`);
    const stderr = capture();
    const code = runSkillEvalsCli({
      args: RUN,
      repoRoot: REPO,
      stdout: capture(),
      stderr,
      seams: h.seams,
    });
    expect(code).toBe(1);
    expect(stderr.text()).toContain('agent-tools/package.json');
    expect(h.runs).toEqual([]);
  });

  it('projects to --out and reports the count, exit 0', () => {
    const h = harness();
    const stdout = capture();
    const code = runSkillEvalsCli({
      args: [
        'project',
        '--skill',
        '.agent/skills/planning/user-value',
        '--host-skill',
        'oak-user-value',
        '--out',
        '/scratch/x',
      ],
      repoRoot: REPO,
      stdout,
      stderr: capture(),
      seams: h.seams,
    });
    expect(code).toBe(0);
    expect(stdout.text()).toMatch(/^projected \d+ files to \/scratch\/x\n$/u);
    expect(h.runs).toEqual([]);
  });
});

describe('the unified topic surface', () => {
  it('registers skill-evals and answers help through it', () => {
    const result = runSkillEvalsTopic({ argv: [], env: {}, cwd: '/x', repoRoot: REPO }, ['--help']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe(`${USAGE}\n`);
  });
});
