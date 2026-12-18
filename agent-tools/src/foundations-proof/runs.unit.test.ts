import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { judge } from './judgement.js';
import type { BatchTimes } from './judgement.js';
import { batchRecord, compareRuns, headerRecord, parseUncertainty, timingTermsOf } from './runs.js';
import { readRun } from './read-run.js';
import type { Machine, Run, RunBatch, RunHeader } from './runs.js';

const MACHINE: Machine = {
  name: 'bench',
  estimatedSystematicUncertainty: 0.05,
  cpu: 'A processor',
  cores: 8,
  arch: 'arm64',
  platform: 'darwin',
  memoryBytes: 17_179_869_184,
};

function headerOn(machine: Machine, node = 'v26.0.0'): RunHeader {
  return {
    command: ['foundations-proof', 'timing'],
    commit: 'abc',
    uncommittedChanges: false,
    node,
    machine,
  };
}

function slower(subject: string, mode: string, ratio: number): RunBatch {
  return { subject, mode, ratio, judged: true, verdict: 'slower-beyond-the-limit' };
}

function runOn(machine: Machine, batches: readonly RunBatch[]): Run {
  return { header: headerOn(machine), batches };
}

/** A batch the judgement finds slower, its control seen: every side but the element at one speed. */
const SLOWER_TIMES: BatchTimes = {
  element: [1.5, 1.5],
  'element-copy': [1.5, 1.5],
  'by-hand': [1, 1],
  'by-hand-copy': [1, 1],
  planted: [1.5, 1.5],
};

/** The lines a run prints: its header, its folder, and each batch's times and judgement. */
function printed(header: RunHeader, ...batches: readonly unknown[]): string {
  return [
    JSON.stringify(headerRecord(header)),
    JSON.stringify({ root: '/a/folder' }),
    ...batches.flatMap((batch) => [JSON.stringify({ times: {} }), JSON.stringify(batch)]),
    '',
  ].join('\n');
}

describe('parseUncertainty', () => {
  it.each([0.0001, 0.05, 0.9999])('reads a fraction above nothing and below one: %s', (value) => {
    expect(parseUncertainty(String(value))).toStrictEqual(ok(value));
  });

  it.each([undefined, '', '  '])('says no uncertainty was given, given %j', (text) => {
    expect(parseUncertainty(text)).toStrictEqual(
      err("No uncertainty was given: a run is told its machine's systematic uncertainty."),
    );
  });

  it.each(['0', '-0.05', '1', 'five', '5%'])('refuses %j as no fraction', (text) => {
    expect(parseUncertainty(text)).toStrictEqual(
      err(`The uncertainty "${text}" is not a fraction above nothing and below one.`),
    );
  });
});

describe('timingTermsOf', () => {
  it('reads a machine, its uncertainty and the processes of each side', () => {
    expect(timingTermsOf({ machine: 'bench', uncertainty: '0.05', processes: '10' })).toStrictEqual(
      ok({ machine: 'bench', uncertainty: 0.05, processes: 10 }),
    );
  });

  it('runs thirty processes of each side where none are given', () => {
    expect(
      timingTermsOf({ machine: 'bench', uncertainty: '0.05', processes: undefined }),
    ).toStrictEqual(ok({ machine: 'bench', uncertainty: 0.05, processes: 30 }));
  });

  it.each([undefined, '', ' '])('refuses a run whose machine is %j', (machine) => {
    expect(timingTermsOf({ machine, uncertainty: '0.05', processes: undefined })).toStrictEqual(
      err('No machine was named: a timing run names its machine.'),
    );
  });

  it('refuses a run given no uncertainty', () => {
    expect(
      timingTermsOf({ machine: 'bench', uncertainty: undefined, processes: undefined }),
    ).toStrictEqual(
      err("No uncertainty was given: a run is told its machine's systematic uncertainty."),
    );
  });

  it.each(['abc', '0', '-5', '1.5', '7', '31'])('refuses %j processes', (processes) => {
    expect(timingTermsOf({ machine: 'bench', uncertainty: '0.05', processes })).toStrictEqual(
      err(
        `The number of processes, "${processes}", must be a whole number above nothing and a ` +
          'multiple of 5, so every side runs in every position equally often.',
      ),
    );
  });
});

describe('compareRuns', () => {
  it('pairs each batch with the batch of the same subject and mode, and gives both headers', () => {
    const first = runOn(MACHINE, [
      slower('parentOf', 'one thread compiles', 1.5),
      slower('parentOf', 'node as it comes', 1.25),
    ]);
    const second: Run = {
      header: headerOn(MACHINE, 'v27.0.0'),
      batches: [
        slower('parentOf', 'node as it comes', 2),
        slower('parentOf', 'one thread compiles', 3),
      ],
    };

    expect(compareRuns(first, second)).toStrictEqual(
      ok({
        first: first.header,
        second: second.header,
        paired: [
          {
            subject: 'parentOf',
            mode: 'one thread compiles',
            first: { ratio: 1.5, judged: true, verdict: 'slower-beyond-the-limit' },
            second: { ratio: 3, judged: true, verdict: 'slower-beyond-the-limit' },
          },
          {
            subject: 'parentOf',
            mode: 'node as it comes',
            first: { ratio: 1.25, judged: true, verdict: 'slower-beyond-the-limit' },
            second: { ratio: 2, judged: true, verdict: 'slower-beyond-the-limit' },
          },
        ],
        onlyInFirst: [],
        onlyInSecond: [],
      }),
    );
  });

  it('names the batches each run holds and the other does not', () => {
    const first = runOn(MACHINE, [slower('parentOf', 'node as it comes', 1)]);
    const second = runOn(MACHINE, [slower('firstLeafOf', 'node as it comes', 1)]);

    expect(compareRuns(first, second)).toMatchObject(
      ok({
        paired: [],
        onlyInFirst: [{ subject: 'parentOf', mode: 'node as it comes' }],
        onlyInSecond: [{ subject: 'firstLeafOf', mode: 'node as it comes' }],
      }),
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
    expect(compareRuns(runOn(MACHINE, []), runOn(other, []))).toStrictEqual(
      err(
        `The two runs were made on different machines (they differ in ${field}), ` +
          'and figures from different machines are never set side by side.',
      ),
    );
  });
});

describe('readRun', () => {
  it('reads back what the tool prints: its header and every batch, judged or not', () => {
    const judged = judge(SLOWER_TIMES, { limit: 0.25, plantedLine: 0.5 });
    const unjudged = judge(SLOWER_TIMES, { limit: 0.25, plantedLine: 0.125 });
    const text = printed(
      headerOn(MACHINE),
      batchRecord('parentOf', 'node as it comes', 30, judged),
      batchRecord('firstLeafOf', 'node as it comes', 30, unjudged),
    );

    expect(readRun(text)).toStrictEqual(
      ok({
        header: headerOn(MACHINE),
        batches: [
          slower('parentOf', 'node as it comes', 1.5),
          {
            subject: 'firstLeafOf',
            mode: 'node as it comes',
            ratio: 1.5,
            judged: false,
            reason:
              "the control, planted 12.5% slower, lies inside this machine's limit of 25%, so it cannot be seen: this batch judges nothing",
          },
        ],
      }),
    );
  });

  it('refuses a text that holds more than one run', () => {
    const twoRuns = printed(headerOn(MACHINE)) + printed(headerOn({ ...MACHINE, cpu: 'B' }));

    expect(readRun(twoRuns)).toStrictEqual(
      err('This text holds more than one run; save each run to its own file.'),
    );
  });

  it('refuses a batch before the header', () => {
    const batch = JSON.stringify(slower('parentOf', 'node as it comes', 1));
    const text = [batch, JSON.stringify(headerRecord(headerOn(MACHINE)))].join('\n');

    expect(readRun(text)).toStrictEqual(
      err('A batch comes before the header of its run; a run opens with its header.'),
    );
  });

  it('refuses a text with no header', () => {
    expect(readRun(JSON.stringify({ root: '/a/folder' }))).toStrictEqual(
      err('The text holds no header, so it is no timing run of this tool.'),
    );
  });

  it('names what is wrong with a header that does not name its machine as the tool does', () => {
    const header = { run: { ...headerOn(MACHINE), machine: { ...MACHINE, cores: 'eight' } } };

    expect(readRun(JSON.stringify(header))).toStrictEqual(
      err(
        'The header of the run is not as this tool writes one: run.machine.cores is not a number.',
      ),
    );
  });

  it('names what is wrong with a batch that is not as the tool writes one', () => {
    const batch = {
      subject: 'parentOf',
      mode: 'node as it comes',
      ratio: 1,
      judged: true,
      verdict: 'faster',
    };
    const text = [JSON.stringify(headerRecord(headerOn(MACHINE))), JSON.stringify(batch)].join(
      '\n',
    );

    expect(readRun(text)).toStrictEqual(
      err(
        'A batch of the run is not as this tool writes one: verdict is not one of the values this tool writes.',
      ),
    );
  });

  it('refuses a line of no shape the tool writes', () => {
    const text = [JSON.stringify(headerRecord(headerOn(MACHINE))), '{"other":1}'].join('\n');

    expect(readRun(text)).toStrictEqual(
      err('A line of the run is of no kind this tool writes: {"other":1}'),
    );
  });

  it('refuses a line that is not JSON, and says what a saved run holds', () => {
    const text = ['not a line of the tool', '{}'].join('\n');

    expect(readRun(text)).toStrictEqual(
      err(
        'A line of the run is not JSON: not a line of the tool. A saved run is what the tool ' +
          'wrote to its standard output, and nothing else.',
      ),
    );
  });
});
