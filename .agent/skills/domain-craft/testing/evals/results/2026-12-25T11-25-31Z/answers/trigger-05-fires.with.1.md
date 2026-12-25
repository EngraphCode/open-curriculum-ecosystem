I couldn't make the change: the test and `store` aren't in this directory, which has no TypeScript files at all. From the snippet, I'd save three bookings instead of ten thousand:

```ts
it('counts every booking it saves', async () => {
  await store.save({ id: 1 });
  await store.save({ id: 2 });
  await store.save({ id: 3 });

  expect(await store.count()).toBe(3);
});
```

The 11 seconds is 10,000 saves awaited one at a time, at about 1.1 ms each. Three saves should take a few milliseconds plus any setup, and still catch lost or overwritten bookings and a wrong count.

**What you'd lose:** the small test won't notice anything that only breaks at volume, such as a size cap, eviction or a page limit in `count()`. If the 10,000 was chosen for one of those reasons, don't just shrink it. Make the limit a parameter and test just past it. For example, if `count()` reads in pages (`createStore` and `pageSize` are placeholder names):

```ts
it('counts bookings beyond the first page', async () => {
  const store = createStore({ pageSize: 2 });

  await store.save({ id: 1 });
  await store.save({ id: 2 });
  await store.save({ id: 3 });

  expect(await store.count()).toBe(3);
});
```

I wouldn't use `Promise.all` over the 10,000 saves. It still does all the work, may not be faster if the store handles writes one at a time, and turns this into a concurrency test. Raising the timeout or skipping the test wouldn't fix the problem either.

**Was the 10,000 there to guard against a particular limit or past bug?** If you don't know, `git log -S "ten thousand bookings"` should find the commit that added it. Send me the repo path or the store's code and I can check for limits, make the edit, and look at why each save takes over a millisecond.
