type RateLimitState = {
  chain: Promise<void>;
  nextAvailableAt: number;
};

type RateLimitOptions = {
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

const states = new Map<string, RateLimitState>();

function defaultSleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function waitForUpstreamRateLimit(
  key: string,
  minIntervalMs: number,
  { now = Date.now, sleep = defaultSleep }: RateLimitOptions = {},
) {
  const state = states.get(key) ?? { chain: Promise.resolve(), nextAvailableAt: 0 };

  const run = state.chain
    .catch(() => undefined)
    .then(async () => {
      const current = now();
      const waitMs = Math.max(0, state.nextAvailableAt - current);

      if (waitMs > 0) {
        await sleep(waitMs);
      }

      state.nextAvailableAt = Math.max(state.nextAvailableAt, now()) + minIntervalMs;
    });

  state.chain = run;
  states.set(key, state);

  await run;
}

export function resetUpstreamRateLimitForTests(key?: string) {
  if (key) {
    states.delete(key);

    return;
  }

  states.clear();
}
