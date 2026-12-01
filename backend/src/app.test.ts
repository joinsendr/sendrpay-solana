import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from './app.js';

describe('GET /api/health', () => {
  it('returns ok:true and reports whether CoinGecko is configured', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(typeof res.body.coingeckoConfigured).toBe('boolean');
  });
});

describe('GET /api/coingecko/markets/solana', () => {
  it('serves labelled demo data when no API key is configured', async () => {
    const res = await request(app).get('/api/coingecko/markets/solana');
    expect(res.status).toBe(200);
    if (!process.env.COINGECKO_API_KEY) {
      expect(res.body.isDemo).toBe(true);
      expect(Array.isArray(res.body.tokens)).toBe(true);
      expect(res.body.tokens.length).toBeGreaterThan(0);
    }
  });
});

describe('GET /api/coingecko/search', () => {
  it('rejects a missing query with 400', async () => {
    const res = await request(app).get('/api/coingecko/search');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('unknown route', () => {
  it('returns a 404 error envelope', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
