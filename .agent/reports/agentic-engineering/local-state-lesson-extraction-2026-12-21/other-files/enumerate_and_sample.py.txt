"""Enumerate the population (earlier checkout's other untracked/ignored authored text) and draw a seeded sample of 40."""
import os, re, random, sys, json, collections
ROOT = os.path.expanduser("~/code/oak/oak-open-curriculum-ecosystem")
SCR = "<scratchpad>"
SEED = 20261221
paths = set()
for fn in ("ign.z", "untr.z"):
    data = open(os.path.join(SCR, fn), "rb").read().decode()
    paths.update(p for p in data.split("\0") if p)

EXCL = [
    r"(^|/)node_modules/", r"^\.pnpm-store/", r"(^|/)\.turbo/", r"(^|/)dist/", r"\.DS_Store$", r"(^|/)\.next/",
    r"/coverage/", r"(^|/)\.logs/", r"/logs/", r"/evals/results/", r"^\.husky/_", r"^ds-bundle/", r"^\.ds-sync/",
    r"^packages/design/(design-import|oak-open-curriculum-design-system-tna)", r"public/oak-ds", r"apps/oak-search-cli/(docs/api|bulk-downloads)",
    r"test-cache", r"^\.vercel/", r"^visitors/", r"(^|/)\.env", r"mcpjam-credentials", r"settings\.local\.json$",
    # coordination records and comms events (other readers), except the analysis folder below
    r"^\.agent/state/(?!collaboration/comms-analysis-2026-09-25/)",
    # reference-local exclusions
    r"^\.agent/reference-local/repos/",
    r"^\.agent/reference-local/2026-08-12-upstream",  # three RFC docs, settled
    # private reference folders excluded by name (names withheld from this public copy)
    r"^\.agent/reference-local/juno-a693fb-consolidation-2026-09-06/(\.?git/|comms-window)",
    r"SHA256SUMS\.txt$",
    # tmp/ and worktree loose files: commit-message drafts, claims, machine outputs
    r"^(tmp|\.claude/worktrees)/[^/]*(msg|commit|claim|intent-id)[^/]*\.txt$",
    r"^\.claude/worktrees/[^/]*\.(paths\d*|status\d*|files\d*|inv\d*|[a-z-]*readers|names|changed|remaining|fitness|backlog|pathfiles|rulefiles|code|appdiff|appstat)\.txt$",
    r"^tmp/[^/]*\.server\.ts$",
]
ex = [re.compile(e) for e in EXCL]
EXT = re.compile(r"\.(md|txt)$")
pop = []
for p in sorted(paths):
    if p.endswith("/"): continue
    if any(e.search(p) for e in ex): continue
    if EXT.search(p) or p.startswith(".agent/reference-local/director-c5cc2c/") or p.startswith("tmp/smoke/"):
        if os.path.isfile(os.path.join(ROOT, p)):
            pop.append(p)
by = collections.Counter()
for p in pop:
    parts = p.split("/")
    key = "/".join(parts[:3]) if p.startswith(".agent/") else parts[0]
    by[key] += 1
rng = random.Random(SEED)
shuffled = pop[:]
rng.shuffle(shuffled)
sample = shuffled[:40]
json.dump({"seed": SEED, "population_size": len(pop), "by_folder": dict(by.most_common()), "population": pop, "sample": sample},
          open(os.path.join(SCR, "sample-files", "sample.json"), "w"), indent=1)
print(len(pop)); print(dict(by.most_common()))
for i, s in enumerate(sample, 1): print(i, s, os.path.getsize(os.path.join(ROOT, s)))
