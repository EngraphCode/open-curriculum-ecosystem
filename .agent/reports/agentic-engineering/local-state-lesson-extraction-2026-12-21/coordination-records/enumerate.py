"""Enumerate the free-text units of the coordination records in two checkouts,
then draw a seeded random sample. Read-only on both checkouts."""
import json, glob, os, random, subprocess, sys, hashlib
HOME = os.path.expanduser('~')
CHECKOUTS = {
  'seat': HOME + '/code/personal/oce-project-coordination/operational/oak/oak-open-curriculum-ecosystem',
  'earlier': HOME + '/code/oak/oak-open-curriculum-ecosystem',
}
SEAT = CHECKOUTS['seat']
REL = '.agent/state/collaboration'
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 20261221

def on_origin_main(rel):
  return subprocess.run(['git', '-C', SEAT, 'cat-file', '-e', 'origin/main:' + rel],
                        capture_output=True).returncode == 0

units = []  # dict(checkout, kind, locator, text_or_path, observed_at)
seen = {}
def add(co, kind, locator, text, at):
  if not text or not str(text).strip(): return
  key = (co, kind, text.strip())
  if key in seen: return
  seen[key] = 1
  units.append(dict(checkout=co, kind=kind, locator=locator, text=text.strip(), observed_at=at))

for co, root in CHECKOUTS.items():
  base = os.path.join(root, REL)
  claim_files = [os.path.join(base, 'closed-claims.archive.json')] + sorted(glob.glob(os.path.join(base, 'archive', 'active-claims*.json')))
  for f in claim_files:
    if not os.path.exists(f): continue
    d = json.load(open(f))
    relf = os.path.relpath(f, root)
    for c in d.get('claims', []):
      cid = c.get('claim_id')
      add(co, 'claim_intent', f'{relf}#{cid}/intent', c.get('intent'), c.get('claimed_at'))
      add(co, 'claim_notes', f'{relf}#{cid}/notes', c.get('notes'), c.get('claimed_at'))
      cl = c.get('closure') or {}
      add(co, 'closure_summary', f'{relf}#{cid}/closure.summary', cl.get('summary'), cl.get('closed_at') or c.get('archived_at'))
    for q in d.get('commit_queue', []) if isinstance(d.get('commit_queue'), list) else []:
      add(co, 'commit_queue_notes', f'{relf}#{q.get("intent_id")}/notes', q.get('notes'), q.get('updated_at'))
  for f in sorted(glob.glob(os.path.join(base, 'archive', 'commit-queue*.json'))):
    d = json.load(open(f)); relf = os.path.relpath(f, root)
    for q in d.get('commit_queue', []):
      add(co, 'commit_queue_notes', f'{relf}#{q.get("intent_id")}/notes', q.get('notes'), q.get('updated_at'))
  for d in ('comms-archive', 'comms'):
    for f in sorted(glob.glob(os.path.join(base, d, '*.json'))):
      try: e = json.load(open(f))
      except Exception: continue
      if e.get('event_type') != 'heartbeat': continue
      txt = e.get('body') or e.get('title')
      add(co, 'heartbeat_body', f'{os.path.relpath(f, root)}#{e.get("event_id")}', txt, e.get('created_at'))
  for f in sorted(glob.glob(os.path.join(base, 'handoffs', '*.md')) + glob.glob(os.path.join(base, 'archive', 'handoffs', '*.md'))):
    rel = os.path.relpath(f, root)
    if on_origin_main(rel): continue
    units.append(dict(checkout=co, kind='handoff_file', locator=rel, text=None, observed_at=None))

from collections import Counter
pop = Counter((u['checkout'], u['kind']) for u in units)
json.dump({'population': {f'{a}/{b}': n for (a, b), n in sorted(pop.items())}, 'total': len(units)},
          open(os.path.join(os.path.dirname(__file__), 'population.json'), 'w'), indent=1)
rng = random.Random(SEED)
idx = list(range(len(units))); rng.shuffle(idx)
chosen = [dict(n=i + 1, **units[j]) for i, j in enumerate(idx[:40])]
json.dump({'seed': SEED, 'chosen': chosen}, open(os.path.join(os.path.dirname(__file__), 'sample.json'), 'w'), indent=1)
for (a, b), n in sorted(pop.items()): print(a, b, n)
print('total', len(units), 'seed', SEED)
