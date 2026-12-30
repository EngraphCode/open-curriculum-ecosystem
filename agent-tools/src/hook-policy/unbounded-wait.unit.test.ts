import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

const UNBOUNDED_WAIT = { pattern: '<wait without an end>', match: 'unbounded-wait' } as const;

describe('a command that would wait with no end', () => {
  it.each([
    'until grep -q DONE run.log; do sleep 5; done',
    'while true; do sleep 30; done',
    'while :; do gh pr view 1 && break; sleep 10; done',
    'while sleep 5; do date; done',
    'while ! curl -sf localhost:3000\ndo\n  sleep 1\ndone',
    'while kill -0 4242; do sleep 1; done; echo finished',
    'for ((;;)); do sleep 5; done',
    'for f in a b; do until test -f "$f"; do sleep 2; done; done',
    'while true; do for i in 1 2 3; do sleep 1; done; done',
    'until [ "$(ls out | wc -l)" -ge 3 ]; do sleep 5; done',
    'while true; do n=$((n+1)); check && break; sleep 5; done',
    'if ready; then echo yes; else until ready; do sleep 5; done; fi',
    "bash -c 'until ready; do sleep 5; done'",
    'out=$(until ready; do sleep 5; done; cat result)',
    '(until ready; do sleep 5; done) &',
  ])('is found in the loop %s', (command) => {
    expect(findBlockedPattern(command, [UNBOUNDED_WAIT])).toBe(UNBOUNDED_WAIT);
  });

  it.each([
    'watch df -h',
    'cd x && watch -n 5 ls',
    'timeout 0 watch ls',
    'tail -f run.log',
    'tail -F run.log | grep DONE',
    'tail -n 5 -f run.log',
    'tail -5f run.log',
    'tail --follow=name run.log | while read -r line; do echo "$line"; done',
    'nohup tail -f run.log &',
  ])('is found in %s, which follows for ever', (command) => {
    expect(findBlockedPattern(command, [UNBOUNDED_WAIT])).toBe(UNBOUNDED_WAIT);
  });

  it.each([
    'for i in $(seq 1 50); do ready && break; sleep 10; done',
    'for i in {1..50}; do sleep 10; done',
    'for ((i=0; i<30; i++)); do sleep 10; done',
    'while [ $SECONDS -lt 540 ]; do ready && break; sleep 10; done',
    'until ready || [ "$SECONDS" -ge 540 ]; do sleep 10; done',
    'while (( SECONDS < 540 )); do sleep 10; done',
    'end=$(($(date +%s)+500)); while [ "$(date +%s)" -lt "$end" ]; do sleep 10; done',
    'until ready; do now=$(date +%s); [ "$now" -ge "$end" ] && exit 1; sleep 10; done',
    'i=0; while [ $i -lt 30 ]; do i=$((i+1)); sleep 10; done',
    'n=0; until ready; do n=$((n+1)); if [ "$n" -gt 30 ]; then break; fi; sleep 5; done',
    'until ready || (( n++ >= 30 )); do sleep 5; done',
    "timeout 540 bash -c 'until ready; do sleep 5; done'",
    'timeout 60 tail -f run.log',
    'gtimeout -k 5 60 watch ls',
  ])('is not found in %s, which has an end', (command) => {
    expect(findBlockedPattern(command, [UNBOUNDED_WAIT])).toBeNull();
  });

  it.each([
    'sleep 60',
    'while read -r line; do echo "$line"; sleep 1; done < list.txt',
    'while IFS= read -r line; do sleep 1; done < list.txt',
    'while pop; do work; done',
    'tail -n 20 run.log',
    'tail -20 file-f.log',
    'gh pr checks 12 --watch',
    'which watch',
    'grep -rn "until ready; do sleep 5; done" docs',
    "git commit -m 'docs: why while true; do sleep 5; done is refused'",
    "cat > notes.md <<'EOT'\nwhile true; do sleep 5; done\ntail -f x\nEOT",
  ])('is not found in %s, which does not wait so', (command) => {
    expect(findBlockedPattern(command, [UNBOUNDED_WAIT])).toBeNull();
  });
});
