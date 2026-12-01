const BACKEND_URL = import.meta.env.VITE_BACKEND_API_URL ?? 'http://localhost:4100';

export interface MarketToken {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
}

interface DemoEnvelope {
  isDemo: boolean;
  stale?: boolean;
}

export class CoingeckoApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BACKEND_URL}/api/coingecko${path}`);
  const body = await res.json();
  if (!res.ok) {
    throw new CoingeckoApiError(body?.error?.message ?? 'Request failed', res.status, body?.error?.code);
  }
  return body as T;
}

export function getSolanaEcosystemMarkets(perPage = 20): Promise<DemoEnvelope & { tokens: MarketToken[] }> {
  return get(`/markets/solana?perPage=${perPage}`);
}

export function searchTokens(
  query: string,
): Promise<DemoEnvelope & { coins: Array<{ id: string; symbol: string; name: string; large: string }> }> {
  return get(`/search?query=${encodeURIComponent(query)}`);
}

export function getTokenDetail(id: string): Promise<DemoEnvelope & { token: Record<string, unknown> }> {
  return get(`/token/${id}`);
}

export function getTokenChart(
  id: string,
  days: string | number = 7,
): Promise<DemoEnvelope & { prices: [number, number][] }> {
  return get(`/token/${id}/chart?days=${days}`);
}

export function getSimplePrices(
  ids: string[],
): Promise<DemoEnvelope & { prices: Record<string, { usd: number; usd_24h_change: number }> }> {
  return get(`/price?ids=${ids.join(',')}`);
}
