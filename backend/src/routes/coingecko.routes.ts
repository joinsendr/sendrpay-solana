import { Router } from 'express';
import { hasCoingeckoKey } from '../config.js';
import { cachedFetch } from '../services/cache.js';
import * as coingecko from '../services/coingecko.js';
import { DEMO_SOLANA_ECOSYSTEM_TOKENS } from '../services/demoFixtures.js';

const router = Router();

function sendUpstreamError(res: import('express').Response, err: unknown) {
  if (err instanceof coingecko.CoingeckoError) {
    const status = err.status === 429 ? 429 : 502;
    res.status(status).json({
      error: {
        code: err.status === 429 ? 'RATE_LIMITED' : 'UPSTREAM_ERROR',
        message: err.status === 429
          ? 'CoinGecko rate limit reached. Try again shortly.'
          : 'CoinGecko is temporarily unavailable.',
      },
    });
    return;
  }
  res.status(502).json({ error: { code: 'UPSTREAM_ERROR', message: 'Unexpected upstream error.' } });
}

// Popular Solana ecosystem tokens for the Token Discovery screen.
router.get('/markets/solana', async (req, res) => {
  if (!hasCoingeckoKey()) {
    res.json({ isDemo: true, tokens: DEMO_SOLANA_ECOSYSTEM_TOKENS });
    return;
  }
  try {
    const perPage = Number(req.query.perPage ?? 20);
    const { data, stale } = await cachedFetch(
      `markets:solana:${perPage}`,
      60,
      () => coingecko.getSolanaEcosystemMarkets(perPage),
    );
    res.json({ isDemo: false, stale, tokens: data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

router.get('/search', async (req, res) => {
  const query = String(req.query.query ?? '').trim();
  if (!query) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'query is required' } });
    return;
  }
  if (!hasCoingeckoKey()) {
    res.json({
      isDemo: true,
      coins: DEMO_SOLANA_ECOSYSTEM_TOKENS.filter(
        (t) => t.name.toLowerCase().includes(query.toLowerCase()) || t.symbol.toLowerCase().includes(query.toLowerCase()),
      ).map((t) => ({ id: t.id, symbol: t.symbol, name: t.name, large: t.image })),
    });
    return;
  }
  try {
    const { data, stale } = await cachedFetch(`search:${query}`, 120, () => coingecko.searchTokens(query));
    res.json({ isDemo: false, stale, ...data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

router.get('/token/:id', async (req, res) => {
  const { id } = req.params;
  if (!hasCoingeckoKey()) {
    const demo = DEMO_SOLANA_ECOSYSTEM_TOKENS.find((t) => t.id === id);
    if (!demo) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Unknown demo token id.' } });
      return;
    }
    res.json({ isDemo: true, token: demo });
    return;
  }
  try {
    const { data, stale } = await cachedFetch(`token:${id}`, 120, () => coingecko.getTokenDetail(id));
    res.json({ isDemo: false, stale, token: data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

router.get('/token/:id/chart', async (req, res) => {
  const { id } = req.params;
  const days = String(req.query.days ?? '7');
  if (!hasCoingeckoKey()) {
    // Deterministic, clearly-demo sine-ish series — not a real price history.
    const now = Date.now();
    const points: [number, number][] = Array.from({ length: 24 }, (_, i) => [
      now - (23 - i) * 60 * 60 * 1000,
      100 + Math.sin(i / 3) * 5,
    ]);
    res.json({ isDemo: true, prices: points });
    return;
  }
  try {
    const { data, stale } = await cachedFetch(
      `chart:${id}:${days}`,
      300,
      () => coingecko.getTokenMarketChart(id, days),
    );
    res.json({ isDemo: false, stale, ...data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

router.get('/price', async (req, res) => {
  const ids = String(req.query.ids ?? '').split(',').filter(Boolean);
  if (ids.length === 0) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'ids is required' } });
    return;
  }
  if (!hasCoingeckoKey()) {
    const prices: Record<string, { usd: number; usd_24h_change: number }> = {};
    for (const t of DEMO_SOLANA_ECOSYSTEM_TOKENS) {
      if (ids.includes(t.id)) {
        prices[t.id] = { usd: t.current_price, usd_24h_change: t.price_change_percentage_24h };
      }
    }
    res.json({ isDemo: true, prices });
    return;
  }
  try {
    const { data, stale } = await cachedFetch(`price:${ids.join(',')}`, 30, () => coingecko.getSimplePrice(ids));
    res.json({ isDemo: false, stale, prices: data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

// On-chain lookup by raw SPL mint address (for tokens outside the curated list).
router.get('/onchain/solana/:mintAddress', async (req, res) => {
  const { mintAddress } = req.params;
  if (!hasCoingeckoKey()) {
    res.status(503).json({
      error: {
        code: 'DEMO_MODE_UNSUPPORTED',
        message: 'On-chain token lookup requires a CoinGecko API key; unavailable in Demo Mode.',
      },
    });
    return;
  }
  try {
    const { data, stale } = await cachedFetch(
      `onchain:${mintAddress}`,
      120,
      () => coingecko.getOnchainTokenByMint(mintAddress),
    );
    res.json({ isDemo: false, stale, data });
  } catch (err) {
    sendUpstreamError(res, err);
  }
});

export default router;
