import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { compareRuns, parseUncertainty, readRun } from './runs.js';
import type { Machine, Run } from './runs.js';

const MACHINE: Machine = {
  name: 'bench',
  estimatedSystematicUncertainty: 0.05,
  cpu: 'A processor',
  cores: 8,
  arch: 'arm64',
  platform: 'darwin',
  memoryBytes: 17_179_869_184,
};

function runOn(machine: Machine, ratio: number): Run {
  return {
    machine,
    batches: [
      { subject: 'parentOf', mode: 'node as it comes', ratio, verdict: 'slower-beyond-the-limit' },
    ],
  };
}

describe('parseUncertainty', () => {
  it('reads a fraction above nothing and below one', () => {
    expect(parseUncertainty('0.05')).toStrictEqual(ok(0.05));
  });

  it.each([
    ['given no value', undefined],
    ['given nothing', ''],
    ['given zero', '0'],
    ['given a negative fraction', '-0.05'],
    ['given one', '1'],
    ['given a word', 'five'],
    ['given a percentage', '5%'],
  ])('refuses, %s', (_case, text) => {
    expect(parseUncertainty(text).ok).toBe(false);
  });
});

describe('compareRuns', () => {
  it('sets the figures of two runs of one machine side by side', () => {
    expect(compareRuns(runOn(MACHINE, 1.5), runOn(MACHINE, 1))).toStrictEqual(
      ok([
        {
          subject: 'parentOf',
          mode: 'node as it comes',
          first: { ratio: 1.5, verdict: 'slower-beyond-the-limit' },
          second: { ratio: 1, verdict: 'slower-beyond-the-limit' },
        },
      ]),
    );
  });

  it.each([
    ['name', { ...MACHINE, name: 'other' }],
    ['estimatedSystematicUncertainty', { ...MACHINE, estimatedSystematicUncertainty: 0.02 }],
    ['cpu', { ...MACHINE, cpu: 'Another processor' }],
    ['cores', { ...MACHINE, cores: 4 }],
    ['arch', { ...MACHINE, arch: 'x64' }],
    ['platform', { ...MACHINE, platform: 'linux' }],
    ['memoryBytes', { ...MACHINE, memoryBytes: 8_589_934_592 }],
  ])('refuses two runs whose machines differ in %s', (field, other) => {
    expect(compareRuns(runOn(MACHINE, 1), runOn(other, 1))).toStrictEqual(
      err(
        `The two runs were made on different machines (they differ in ${field}), ` +
          'and figures from different machines are never set side by side.',
      ),
    );
  });

  it('leaves out a batch the other run does not hold', () => {
    const other: Run = {
      machine: MACHINE,
      batches: [
        {
          subject: 'firstLeafOf',
          mode: 'node as it comes',
          ratio: 1,
          verdict: 'no-difference-this-machine-can-show',
        },
      ],
    };

    expect(compareRuns(runOn(MACHINE, 1), other)).toStrictEqual(ok([]));
  });
});

describe('readRun', () => {
  const header = JSON.stringify({
    run: { command: ['foundations-proof', 'timing'], commit: 'abc', node: 'v26', machine: MACHINE },
  });
  const batch = JSON.stringify({
    subject: 'parentOf',
    mode: 'node as it comes',
    processes: 30,
    verdict: 'slower-beyond-the-limit',
    ratio: 1.5,
    limit: 0.05,
  });

  it('reads the machine and the batches of a run as the tool prints it', () => {
    const text = [header, JSON.stringify({ times: {} }), batch, ''].join('\n');

    expect(readRun(text)).toStrictEqual(ok(runOn(MACHINE, 1.5)));
  });

  it('reads a batch that judged nothing as one that judged nothing', () => {
    const unjudged = JSON.stringify({
      subject: 'parentOf',
      mode: 'node as it comes',
      judged: false,
      reason: 'the control was not seen',
      ratio: 1.5,
    });

    expect(readRun([header, unjudged].join('\n'))).toStrictEqual(
      ok({
        machine: MACHINE,
        batches: [
          { subject: 'parentOf', mode: 'node as it comes', ratio: 1.5, verdict: 'nothing-judged' },
        ],
      }),
    );
  });

  it('refuses a text that names no machine', () => {
    expect(readRun(batch).ok).toBe(false);
  });

  it('refuses a text with a line that is not JSON', () => {
    expect(readRun([header, 'not json'].join('\n')).ok).toBe(false);
  });
});
