import NodeCache from 'node-cache';

// Single shared cache for every upstream call this backend proxies. Each
// caller picks its own TTL per endpoint shape (prices move fast, token
// metadata barely moves) — see routes/coingecko.ts.
const cache = new NodeCache({ checkperiod: 60 });

export interface CachedFetchResult<T> {
  data: T;
  stale: boolean;
}

/**
 * Fetches `key` through `fetcher`, caching the result for `ttlSeconds`.
 * On fetcher failure (e.g. CoinGecko 429 or a network error), serves the
 * last-known-good value marked `stale: true` instead of throwing, so a
 * rate-limit blip never blanks out the UI — callers decide how to label
 * stale data to the end user.
 */
export async function cachedFetch<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<CachedFetchResult<T>> {
  const cached = cache.get<T>(key);
  if (cached !== undefined) {
    return { data: cached, stale: false };
  }

  try {
    const fresh = await fetcher();
    cache.set(key, fresh, ttlSeconds);
    cache.set(`${key}:last-good`, fresh, 0); // no expiry — pure fallback
    return { data: fresh, stale: false };
  } catch (err) {
    const stale = cache.get<T>(`${key}:last-good`);
    if (stale !== undefined) {
      return { data: stale, stale: true };
    }
    throw err;
  }
}

export default cache;
