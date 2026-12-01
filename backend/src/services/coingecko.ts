import { config, hasCoingeckoKey } from '../config.js';

export class CoingeckoError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, searchParams?: Record<string, string>): Promise<T> {
  const url = new URL(`${config.coingeckoApiBaseUrl}${path}`);
  if (searchParams) {
    for (const [k, v] of Object.entries(searchParams)) url.searchParams.set(k, v);
  }

  const headers: Record<string, string> = { accept: 'application/json' };
  if (hasCoingeckoKey()) {
    headers[config.coingeckoApiKeyHeader] = config.coingeckoApiKey;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new CoingeckoError(
      `CoinGecko ${res.status} on ${path}: ${body.slice(0, 300)}`,
      res.status,
    );
  }
  return res.json() as Promise<T>;
}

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

/** Popular tokens in the Solana ecosystem, ranked by market cap. */
export function getSolanaEcosystemMarkets(perPage = 20): Promise<MarketToken[]> {
  return request<MarketToken[]>('/coins/markets', {
    vs_currency: 'usd',
    category: 'solana-ecosystem',
    order: 'market_cap_desc',
    per_page: String(perPage),
    price_change_percentage: '24h',
  });
}

export function searchTokens(query: string): Promise<{ coins: Array<{ id: string; symbol: string; name: string; large: string }> }> {
  return request('/search', { query });
}

export function getTokenDetail(id: string): Promise<Record<string, unknown>> {
  return request(`/coins/${id}`, {
    localization: 'false',
    tickers: 'false',
    community_data: 'false',
    developer_data: 'false',
  });
}

export function getTokenMarketChart(
  id: string,
  days: string,
  vsCurrency = 'usd',
): Promise<{ prices: [number, number][] }> {
  return request(`/coins/${id}/market_chart`, { vs_currency: vsCurrency, days });
}

export function getSimplePrice(
  ids: string[],
  vsCurrencies = 'usd',
): Promise<Record<string, Record<string, number>>> {
  return request('/simple/price', {
    ids: ids.join(','),
    vs_currencies: vsCurrencies,
    include_24hr_change: 'true',
  });
}

/**
 * CoinGecko's on-chain (GeckoTerminal-backed) endpoint, looked up by the raw
 * Solana SPL mint address rather than a CoinGecko coin id — used for tokens
 * a user holds that aren't in the curated ecosystem list above.
 * https://docs.coingecko.com/reference/onchain-simple-token-price
 */
export function getOnchainTokenByMint(mintAddress: string): Promise<Record<string, unknown>> {
  return request(`/onchain/networks/solana/tokens/${mintAddress}`);
}
