# Seeded shuffle of the whole population; the first 40 are the sample.
import json, random, sys
SEED = 20261221
pop = json.load(open(sys.argv[1]))
pop.sort(key=lambda o: (o['checkout'], o['event_id']))  # fixed order before shuffling
rng = random.Random(SEED)
rng.shuffle(pop)
sample = pop[:40]
json.dump({'seed': SEED, 'population': len(pop), 'sample': sample}, open(sys.argv[2], 'w'), indent=1)
for i, o in enumerate(sample, 1): print(i, o['checkout'], o['kind'], o['created_at'], o['event_id'])
