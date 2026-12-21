# Enumerate the population: narrative and directed comms events, heartbeat-tagged excluded.
import json, glob, os, sys
roots = {
  'seat': os.path.expanduser('~/code/personal/oce-project-coordination/operational/oak/oak-open-curriculum-ecosystem/.agent/state/collaboration'),
  'earlier': os.path.expanduser('~/code/oak/oak-open-curriculum-ecosystem/.agent/state/collaboration'),
}
out = []
for co, r in roots.items():
    for sub in ('comms', 'comms-archive'):
        for f in sorted(glob.glob(f'{r}/{sub}/*.json')):
            d = json.load(open(f))
            if d.get('kind') not in ('narrative', 'directed'): continue
            if 'heartbeat' in [t.lower() for t in d.get('tags') or []]: continue
            out.append({'checkout': co, 'event_id': d['event_id'], 'created_at': d['created_at'], 'kind': d['kind'], 'path': f})
json.dump(out, open(sys.argv[1], 'w'), indent=1)
from collections import Counter
print(Counter(o['checkout'] for o in out))
