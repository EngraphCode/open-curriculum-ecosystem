#!/usr/bin/env sh
# The secret scan of the commits that CI is given, with git and gitleaks alone.
#
#   sh scan-new-commits.sh <gitleaks> <base>
#
# It scans the commits of HEAD that <base> does not have, each two-parent
# merge's own changes included. It refuses whatever would leave a commit unread:
# a shallow clone, a base that git cannot resolve, a range with no commit, and a
# merge of three or more parents, of which git's --remerge-diff shows nothing.
#
# The push hook makes the same scan (run-push-secret-scan.ts). The call of
# gitleaks below is that scan's, word for word: validate-check-ci-parity compares
# the two, and prints the lines that belong here when they differ.
set -eu

gitleaks="$1"
here="$(cd "$(dirname "$0")" && pwd)"

refuse() {
  echo "::error::$1"
  exit 1
}

[ "$(git rev-parse --is-shallow-repository)" = false ] ||
  refuse 'The secret scan needs the full history to tell which commits are new.'
base="$(git rev-parse --verify --quiet "$2^{commit}")" ||
  refuse 'The secret scan cannot tell which commits are new.'
head="$(git rev-parse --verify HEAD)"
range="$base..$head"

count="$(git rev-list --count "$range")"
[ "$count" -gt 0 ] || refuse 'The secret scan was given no commit to read.'
wide="$(git rev-list --min-parents=3 --abbrev-commit --abbrev=9 "$range")"
[ -z "$wide" ] ||
  refuse "The secret scan cannot read a merge of three or more parents: $(echo "$wide" | tr '\n' ' ')"

echo "Scanning $count new commits."
log="$(mktemp)"
trap 'rm -f "$log"' EXIT
status=0
env \
  -u GIT_CONFIG_PARAMETERS \
  GIT_CONFIG_COUNT=3 \
  GIT_CONFIG_KEY_0=diff.renameLimit \
  GIT_CONFIG_VALUE_0=3000 \
  GIT_CONFIG_KEY_1=color.diff \
  GIT_CONFIG_VALUE_1=never \
  GIT_CONFIG_KEY_2=core.attributesFile \
  GIT_CONFIG_VALUE_2="$here/every-file-as-text.gitattributes" \
  GIT_ATTR_SOURCE=4b825dc642cb6eb9a060e54bf8d69288fbee4904 \
  "$gitleaks" \
  detect \
  --redact=100 \
  --log-level=debug \
  --ignore-gitleaks-allow \
  --config=./.gitleaks.toml \
  --source \
  . \
  "--log-opts=--remerge-diff --text --no-color $range" 2> "$log" > /dev/null || status=$?

# The debug level also logs text decoded from the files, so only the lines that
# report on the run are shown. gitleaks's exit code speaks of leaks alone: an
# error of git shows only in the log.
error='^[^[:space:]]+ [^[:space:]]*(ERR\b|DBG[^[:space:]]* [^[:space:]]*command aborted)'
grep -aE '^[^[:space:]]+ [^[:space:]]*((INF|WRN|ERR|FTL)\b|DBG[^[:space:]]* [^[:space:]]*command aborted)' "$log" || true
[ "$status" -eq 0 ] || refuse 'The secret scan found a secret, or did not run: the lines above say which.'
if grep -qaE "$error" "$log"; then
  refuse 'The secret scan met an error, so it did not read every commit.'
fi
