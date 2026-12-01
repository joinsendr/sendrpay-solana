import { describe, expect, it, vi } from 'vitest';
import { cachedFetch } from './cache.js';

describe('cachedFetch', () => {
  it('returns the fetcher result on a cold cache and caches it', async () => {
    const fetcher = vi.fn().mockResolvedValue({ value: 42 });
    const result = await cachedFetch('test:cold-key', 60, fetcher);
    expect(result).toEqual({ data: { value: 42 }, stale: false });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('serves the cached value without calling the fetcher again', async () => {
    const fetcher = vi.fn().mockResolvedValue({ value: 'first' });
    await cachedFetch('test:warm-key', 60, fetcher);
    const second = await cachedFetch('test:warm-key', 60, fetcher);
    expect(second.data).toEqual({ value: 'first' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('falls back to the last-known-good value, marked stale, when the fetcher throws', async () => {
    let shouldFail = false;
    const fetcher = vi.fn().mockImplementation(async () => {
      if (shouldFail) throw new Error('upstream down');
      return { value: 'good' };
    });

    await cachedFetch('test:stale-key', 0.05, fetcher); // short TTL so it expires
    await new Promise((r) => setTimeout(r, 80));

    shouldFail = true;
    const result = await cachedFetch('test:stale-key', 60, fetcher);
    expect(result).toEqual({ data: { value: 'good' }, stale: true });
  });

  it('rethrows when the fetcher fails and there is no last-known-good value', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('no data yet'));
    await expect(cachedFetch('test:no-fallback-key', 60, fetcher)).rejects.toThrow('no data yet');
  });
});
