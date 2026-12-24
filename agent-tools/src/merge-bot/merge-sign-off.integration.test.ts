import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { ReadingUnavailableError } from './merge-reading.js';
import { runMergeExecution } from './merge.js';
import { requestLines, scriptedGithub } from './test-helpers/github-fetch-double.js';
import { makeInput } from './test-helpers/merge-execution-input.js';
import { SETTLED_HEAD_OID, settledReading } from './test-helpers/pr-state-reading.js';
import { SIGN_OFF_URL, signOffAnswer } from './test-helpers/sign-off-answer.js';

/**
 * The merge door and the sign-off class, over injected ports (no process, no
 * network). Every pull request here is settled, so that its class alone
 * decides. What is proven: a description with no class, and a class C or D
 * with no go-ahead, are refused before the pull request's state is read and
 * with nothing written; the rest merge.
 */

const REPO = 'https://api.github.com/repos/acme/widgets';
const MERGE = `PUT ${REPO}/pulls/42/merge`;
const CLASS_C = 'Sign-off class C: the OAuth proxy changes.';
const RECORD = 'https://github.com/acme/widgets/pull/42#issuecomment-9100';
const EARLIER_COMMIT = '1111111111111111111111111111111111111111';

/** One merge of settled pull request 42, with GitHub answering the class reading as given. */
async function mergeWith(
  answer: Parameters<typeof signOffAnswer>[0],
  { status = 200, headAfter = SETTLED_HEAD_OID } = {},
) {
  const github = scriptedGithub(({ method, url }) => {
    if (url === SIGN_OFF_URL) {
      return { status, body: signOffAnswer(answer) };
    }
    if (`${method} ${url}` === MERGE) {
      return { status: 200, body: { merged: true, sha: 'mergesha1' } };
    }
    return url === REPO ? { status: 200, body: { allow_merge_commit: true } } : undefined;
  });
  const reading = settledReading({
    state: answer?.state ?? 'OPEN',
    headRefOid: headAfter,
  });
  let stateReads = 0;
  const base = makeInput(reading, github.fetchImpl);
  const outcome = await runMergeExecution({
    ...base,
    seams: {
      ...base.seams,
      readReading: () => {
        stateReads += 1;
        return ok(reading);
      },
    },
  });
  return { outcome, stateReads, requests: requestLines(github.requests) };
}

/** What a refusal on the class did: its words, and that it came before everything else. */
async function refusalOf(answer: Parameters<typeof signOffAnswer>[0]): Promise<string> {
  const { outcome, stateReads, requests } = await mergeWith(answer);
  expect(outcome).toMatchObject({
    ok: true,
    value: { kind: 'refused', verdictState: null, awaitsSettlement: false },
  });
  expect(stateReads).toBe(0);
  expect(requests).toStrictEqual([`POST ${SIGN_OFF_URL}`]);
  return outcome.ok && outcome.value.kind === 'refused' ? outcome.value.reason : '';
}

describe('runMergeExecution, the sign-off class', () => {
  it.each(['A', 'B'])('merges a pull request of class %s', async (name) => {
    const { outcome } = await mergeWith({ body: `Sign-off class ${name}: for a reason.` });

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
  });

  it('refuses a description that states no class, with a line that can be copied', async () => {
    const reason = await refusalOf({ body: 'It mends a link.' });

    expect(reason).toContain('states no sign-off class');
    const example = /"([^"]+)"/u.exec(reason)?.[1];
    expect((await mergeWith({ body: example })).outcome).toMatchObject({
      ok: true,
      value: { kind: 'merged' },
    });
  });

  it.each(['C', 'D'])(
    'refuses class %s with no go-ahead: says what is missing and where it goes',
    async (name) => {
      const reason = await refusalOf({ body: `Sign-off class ${name}: the proxy.` });

      expect(reason).toContain(`sign-off class ${name} needs the owner's go-ahead`);
      expect(reason).toContain('"Owner\'s go-ahead: <link>"');
      expect(reason).toContain('description');
    },
  );

  it.each(['C', 'D'])('says how to go on where class %s was too high', async (name) => {
    expect(await refusalOf({ body: `Sign-off class ${name}: the proxy.` })).toContain(
      'If the class is lower, correct that line.',
    );
  });

  it('refuses a class with another beside it: names the letter, and says what to write', async () => {
    const reason = await refusalOf({ body: 'Sign-off class A for the scripts, C for the proxy.' });

    expect(reason).toContain('unclear');
    expect(reason).toContain('class A, and then the letter C');
    expect(reason).toContain('State one class, the highest, on a line of its own');
  });

  it("refuses the template's placeholder for the reason, and asks for the reason", async () => {
    const reason = await refusalOf({ body: 'Sign-off class: A, because REASON' });

    expect(reason).toContain('gives no reason for sign-off class A');
  });

  it('merges class C on a linked go-ahead, and says that the link was not read', async () => {
    const { outcome } = await mergeWith({ body: `${CLASS_C}\n\nOwner's go-ahead: ${RECORD}` });

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
    const evidence = outcome.ok ? outcome.value.evidence.join('\n') : '';
    expect(evidence).toContain(RECORD);
    expect(evidence).toContain('not read');
  });

  it("merges class C on the owner's approval of the present head", async () => {
    const { outcome } = await mergeWith({
      body: CLASS_C,
      reviews: [{ login: 'The-Owner', state: 'APPROVED', commit: SETTLED_HEAD_OID }],
    });

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
  });

  it.each([
    [
      'an approval of an earlier commit',
      { login: 'the-owner', state: 'APPROVED', commit: EARLIER_COMMIT },
    ],
    [
      'an approval by an owner of some paths only',
      { login: 'a-colleague', state: 'APPROVED', commit: SETTLED_HEAD_OID },
    ],
    [
      'an approval since dismissed',
      { login: 'the-owner', state: 'DISMISSED', commit: SETTLED_HEAD_OID },
    ],
  ])('refuses class C on %s', async (_name, review) => {
    expect(await refusalOf({ body: CLASS_C, reviews: [review] })).toContain('go-ahead');
  });

  it('takes no approval as the owner’s where no file names the owner', async () => {
    const review = { login: 'the-owner', state: 'APPROVED', commit: SETTLED_HEAD_OID };

    expect(await refusalOf({ body: CLASS_C, codeOwners: null, reviews: [review] })).toContain(
      'go-ahead',
    );
  });

  it('does not merge when the head moved after the class was read: the approval was of another', async () => {
    const { outcome, requests } = await mergeWith(
      {
        body: CLASS_C,
        reviews: [{ login: 'the-owner', state: 'APPROVED', commit: SETTLED_HEAD_OID }],
      },
      { headAfter: EARLIER_COMMIT },
    );

    expect(outcome.ok ? undefined : outcome.error).toBeInstanceOf(ReadingUnavailableError);
    expect(requests).not.toContain(MERGE);
  });

  it('leaves a merged pull request to the verdict, whatever its description says', async () => {
    const { outcome } = await mergeWith({ state: 'MERGED', body: '' });

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'refused', verdictState: 'MERGED' } });
  });

  it('does not merge when the class cannot be read, as a failed reading', async () => {
    const { outcome, stateReads } = await mergeWith({}, { status: 502 });

    expect(outcome.ok).toBe(false);
    expect(outcome.ok ? undefined : outcome.error).toBeInstanceOf(ReadingUnavailableError);
    expect(stateReads).toBe(0);
  });
});
