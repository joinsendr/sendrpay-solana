// Fallback data used ONLY when COINGECKO_API_KEY is unset, so the UI stays
// usable without credentials — see AGENTS.md-equivalent rule in this repo's
// own README ("Demo Mode"). Every value returned from here must be paired
// with `isDemo: true` by the route handler; never merge this with live data.

export interface DemoMarketToken {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
}

export const DEMO_SOLANA_ECOSYSTEM_TOKENS: DemoMarketToken[] = [
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 198.42,
    price_change_percentage_24h: 2.31,
    market_cap: 95_000_000_000,
    total_volume: 3_200_000_000,
  },
  {
    id: 'usd-coin',
    symbol: 'usdc',
    name: 'USD Coin',
    image: 'https://assets.coingecko.com/coins/images/6319/large/usdc.png',
    current_price: 1.0,
    price_change_percentage_24h: 0.01,
    market_cap: 34_000_000_000,
    total_volume: 5_100_000_000,
  },
  {
    id: 'jupiter-exchange-solana',
    symbol: 'jup',
    name: 'Jupiter',
    image: 'https://assets.coingecko.com/coins/images/34188/large/jup.png',
    current_price: 0.86,
    price_change_percentage_24h: -1.42,
    market_cap: 1_200_000_000,
    total_volume: 95_000_000,
  },
  {
    id: 'bonk',
    symbol: 'bonk',
    name: 'Bonk',
    image: 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
    current_price: 0.0000189,
    price_change_percentage_24h: 4.87,
    market_cap: 1_350_000_000,
    total_volume: 210_000_000,
  },
  {
    id: 'raydium',
    symbol: 'ray',
    name: 'Raydium',
    image: 'https://assets.coingecko.com/coins/images/13928/large/PSigc4ie_400x400.jpg',
    current_price: 3.12,
    price_change_percentage_24h: 0.64,
    market_cap: 820_000_000,
    total_volume: 48_000_000,
  },
];

export const DEMO_PORTFOLIO = {
  totalUsd: 4218.57,
  change24hPct: 1.84,
  holdings: [
    { symbol: 'SOL', amount: 12.5, valueUsd: 2480.25 },
    { symbol: 'USDC', amount: 1500, valueUsd: 1500 },
    { symbol: 'JUP', amount: 275, valueUsd: 238.32 },
  ],
};

export const DEMO_TRANSACTIONS = [
  {
    id: 'demo-tx-1',
    type: 'send',
    token: 'USDC',
    amount: 120,
    counterparty: 'Amara O.',
    status: 'completed',
    createdAt: '2026-11-28T14:02:00Z',
  },
  {
    id: 'demo-tx-2',
    type: 'swap',
    token: 'SOL -> USDC',
    amount: 2.5,
    counterparty: 'Jupiter',
    status: 'completed',
    createdAt: '2026-11-27T09:40:00Z',
  },
  {
    id: 'demo-tx-3',
    type: 'merchant_payment',
    token: 'USDC',
    amount: 18.5,
    counterparty: 'Blue Bottle Coffee',
    status: 'completed',
    createdAt: '2026-11-26T18:15:00Z',
  },
];
