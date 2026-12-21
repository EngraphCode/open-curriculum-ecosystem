#!/bin/sh
# probe.sh PATTERN [N]: search the seat's origin/main for a home, outside reports, research and archives
git grep -n -i -E "$1" origin/main -- .agent docs agent-tools/src ':!*.jsonl' ':!.agent/plans-old-archive' 2>/dev/null | grep -v -E 'reports/|research/|/archive/|experience/|/logs/' | head -"${2:-8}" | cut -c1-300
