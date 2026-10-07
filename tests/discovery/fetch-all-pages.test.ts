import assert from "node:assert/strict";
import test from "node:test";

import { fetchAllPages } from "../../app/lib/discovery/fetch-all-pages";

function capped(total: number, maxRows: number) {
  const requests: Array<[number, number]> = [];
  const rows = Array.from({ length: total }, (_, index) => index);

  return {
    requests,
    fetchPage: async (from: number, to: number) => {
      requests.push([from, to]);

      return { data: rows.slice(from, Math.min(to + 1, from + maxRows)), error: null };
    },
  };
}

test("collects every row past the API row cap", async () => {
  const { fetchPage, requests } = capped(2500, 1000);
  const rows = await fetchAllPages(fetchPage);

  assert.equal(rows.length, 2500);
  assert.deepEqual(requests, [
    [0, 999],
    [1000, 1999],
    [2000, 2999],
  ]);
});

test("stops at the limit", async () => {
  const { fetchPage, requests } = capped(5000, 1000);
  const rows = await fetchAllPages(fetchPage, { limit: 2000 });

  assert.equal(rows.length, 2000);
  assert.deepEqual(requests, [
    [0, 999],
    [1000, 1999],
  ]);
});

test("handles an exact multiple of the page size and empty results", async () => {
  assert.equal((await fetchAllPages(capped(2000, 1000).fetchPage)).length, 2000);
  assert.deepEqual(await fetchAllPages(capped(0, 1000).fetchPage), []);
});

test("surfaces query errors", async () => {
  await assert.rejects(
    fetchAllPages(async () => ({ data: null, error: { message: "boom" } })),
    /boom/,
  );
});
