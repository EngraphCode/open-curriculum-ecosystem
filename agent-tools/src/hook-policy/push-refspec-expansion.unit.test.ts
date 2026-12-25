import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

const EMPTY_SOURCE = { pattern: '<an empty source>', match: 'push-empty-source' } as const;
const VARIABLE_DELETION = { pattern: '<a deletion>', match: 'push-variable-deletion' } as const;

describe('a push whose source is only an expansion, which may be empty', () => {
  it.each([
    'git push origin "$SRC:refs/heads/topic"',
    'git push origin $SRC:topic',
    'git push origin "${SRC}:topic"',
    'git push origin "$1:topic"',
    'git push origin "$SRC:$TOPIC"',
    'git push origin "$PREFIX$SRC:topic"',
    'git push origin "${SRC:-}:topic"',
    'git push origin "${SRC:-$OTHER}:topic"',
    'git push origin "${SRC?}:topic"',
    'git push origin "$(git rev-parse topic):refs/heads/topic"',
    'git push origin "$(git rev-parse "$(cat name)"):refs/heads/topic"',
    'git push origin `git rev-parse topic`:refs/heads/topic',
    'git push origin other "$SRC:topic"',
    'git push -u "$REMOTE" "$SRC:topic"',
    'SRC=$(git rev-parse topic) && git -C ../lane push -q origin "$SRC:topic"; git status',
    `bash -c 'git push origin "$SRC:topic"'`,
    'B="$SRC:topic"; git push origin "$B"',
    'B=$SRC:topic && git push -q origin ${B}',
    'export B="$(git rev-parse topic):refs/heads/topic"; git push origin other "$B"',
    `bash -c 'B="$SRC:topic"; git push origin "$B"'`,
  ])('is found in %s', (command) => {
    expect(findBlockedPattern(command, [EMPTY_SOURCE])).toBe(EMPTY_SOURCE);
  });

  it.each([
    'git push origin HEAD:refs/heads/topic',
    'git push origin "HEAD:refs/heads/$BRANCH"',
    'git push origin 0123456789abcdef0123456789abcdef01234567:refs/heads/topic',
    'git push origin "${SRC:?}:refs/heads/topic"',
    'git push origin "${SRC:?no commit}:refs/heads/topic"',
    'git push origin "${SRC:-HEAD}:refs/heads/topic"',
    'git push origin "refs/heads/$BRANCH:refs/heads/$BRANCH"',
    'git push origin "$SRC^{commit}:refs/heads/topic"',
    'git push origin "$BRANCH"',
    'git push origin "refs/tags/$TAG"',
    'git push origin $REFS',
    'B="${SRC:?}:topic"; git push origin "$B"',
    'B="HEAD:refs/heads/$NAME"; git push origin "$B"',
    'B=topic; git push origin "$B"',
    'B=$(git branch --show-current); git push origin "$B"',
    'B="$SRC:topic"; echo "$B"; git push origin topic',
    'B="$SRC:topic"; git push origin "$C"',
    'git push "$HOST:repo.git" topic',
    'git push --dry-run origin topic',
    'git push origin topic && echo "$SRC:topic"',
    'git fetch origin "$SRC:refs/heads/topic"',
    `git commit -m 'docs: git push origin "$SRC:topic"'`,
    `git grep -n 'git push origin "$SRC:topic"' docs`,
    "git commit -F- <<'EOT'\ndocs: name git push origin $SRC:topic\nEOT",
  ])('is not found in %s', (command) => {
    expect(findBlockedPattern(command, [EMPTY_SOURCE])).toBeNull();
  });
});

describe('a push of a variable that the same line gives a deletion', () => {
  it.each([
    'B=:topic; git push origin "$B"',
    'B=:refs/heads/topic && git push origin $B',
    'B=":$NAME"; git push origin "${B}"',
    'B=":$(git branch --show-current)"; git push origin "$B"',
    'export B=:topic; git push -q origin other "$B"',
    'B=:; git push origin "${B}topic"',
    'cd ../lane\nB=:topic\ngit push origin "$B"',
    `bash -c 'B=:topic; git push origin "$B"'`,
  ])('is found in %s', (command) => {
    expect(findBlockedPattern(command, [VARIABLE_DELETION])).toBe(VARIABLE_DELETION);
  });

  it.each([
    'git push origin "$B"',
    'B=topic; git push origin "$B"',
    'B=HEAD:topic; git push origin "$B"',
    'B=$(git branch --show-current); git push origin "$B"',
    'B=:; git push origin "$B"',
    `sh -c 'B=:; git push origin "$B"'`,
    'B=:topic; git push origin "$C"',
    'B=:topic; git push origin "HEAD:refs/heads/$C"',
    'B=:topic; echo "$B"; git push origin topic',
    'P=:/usr/bin; PATH="$PATH$P" git push origin topic',
    `git commit -m 'docs: B=:topic; git push origin "$B"'`,
  ])('is not found in %s', (command) => {
    expect(findBlockedPattern(command, [VARIABLE_DELETION])).toBeNull();
  });
});
