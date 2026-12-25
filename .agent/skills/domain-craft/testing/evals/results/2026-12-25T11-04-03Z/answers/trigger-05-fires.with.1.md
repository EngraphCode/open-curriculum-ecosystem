I couldn't make the change: the working directory is empty, so neither this test nor `store` is here. I'd replace the test with this:

```ts
it('keeps every booking it is given', async () => {
  await store.save({ id: 1 });
  await store.save({ id: 2 });
  await store.save({ id: 3 });

  expect(await store.count()).toBe(3);
});
```

The time goes on 10,000 sequential saves at about 1.1 ms each. Three saves should take a few milliseconds plus setup. This still catches a store that drops or overwrites bookings, provided the store starts empty for each test.

**Check first:** was 10,000 chosen because of a real limit, such as a page size, batch flush, eviction cap or past bug? The small version would no longer cover that. If there is one, make the limit a parameter and test just past it. For example, if the store flushes in batches:

```ts
it('keeps bookings that spill past one batch', async () => {
  const store = createStore({ batchSize: 2 }); // adapt to your constructor
  await store.save({ id: 1 });
  await store.save({ id: 2 });
  await store.save({ id: 3 });

  expect(await store.count()).toBe(3);
});
```

If the number was there to check performance or capacity, move that to a benchmark that doesn't block pushes.

I wouldn't use `Promise.all` over the 10,000 saves. It tests concurrent writes instead of sequential ones, and still does all the work.

At about 1 ms per save, the store may also be hitting a disk or database. If so, other tests using it are probably slow too, and an in-memory version for unit tests would help them all.

If you point me to the repo or paste the `store` code, I can check for a hidden limit and what each save is doing.
