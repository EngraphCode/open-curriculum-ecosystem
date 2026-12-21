#!/bin/sh
# usage: probe.sh <regex>  -- git grep on seat origin/main over .agent and docs, minus buffers/archives/state/experience/reports/research
S=~/code/personal/oce-project-coordination/operational/oak/oak-open-curriculum-ecosystem
git -C "$S" grep -n -i -E "$1" origin/main -- .agent docs ':!.agent/memory/active/napkin.md' ':!.agent/memory/active/field-notes*' ':!.agent/memory/active/distilled.md' ':!**/archive/**' ':!.agent/state/**' ':!.agent/experience/**' ':!.agent/reports/**' ':!.agent/research/**' ':!.agent/plans-old-archive/**' | cut -c1-260 | head -${2:-6}
