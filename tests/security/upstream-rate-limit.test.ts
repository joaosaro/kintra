import assert from "node:assert/strict";
import { test } from "node:test";

import {
  resetUpstreamRateLimitForTests,
  waitForUpstreamRateLimit,
} from "../../app/lib/geocoding/upstream-rate-limit.server";

test("upstream rate limiter spaces provider requests by key", async () => {
  resetUpstreamRateLimitForTests("nominatim-test");
  let currentTime = 0;
  const waits: number[] = [];

  const options = {
    now: () => currentTime,
    sleep: async (ms: number) => {
      waits.push(ms);
      currentTime += ms;
    },
  };

  await waitForUpstreamRateLimit("nominatim-test", 1000, options);
  await waitForUpstreamRateLimit("nominatim-test", 1000, options);
  await waitForUpstreamRateLimit("nominatim-test", 1000, options);

  assert.deepEqual(waits, [1000, 1000]);
});

test("upstream rate limiter keeps independent provider buckets", async () => {
  resetUpstreamRateLimitForTests();
  const waits: number[] = [];
  const options = {
    now: () => 5000,
    sleep: async (ms: number) => {
      waits.push(ms);
    },
  };

  await waitForUpstreamRateLimit("provider-a", 1000, options);
  await waitForUpstreamRateLimit("provider-b", 1000, options);

  assert.deepEqual(waits, []);
});
