// Shown ONLY when no wallet is connected, so the app stays visually usable
// without one. Every value here is paired with `isDemo: true` by the
// component that renders it, and is never merged with a real connected
// wallet's balances — see docs/architecture.md "Demo Mode".

export const DEMO_PORTFOLIO = {
  totalUsd: 4218.57,
  change24hPct: 1.84,
  holdings: [
    { symbol: 'SOL', amount: 12.5, valueUsd: 2480.25 },
    { symbol: 'USDC', amount: 1500, valueUsd: 1500 },
    { symbol: 'JUP', amount: 275, valueUsd: 238.32 },
  ],
};

export interface DemoTransaction {
  id: string;
  type: 'send' | 'receive' | 'swap' | 'merchant_payment' | 'deposit' | 'withdrawal';
  token: string;
  amountLabel: string;
  counterparty: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export const DEMO_TRANSACTIONS: DemoTransaction[] = [
  {
    id: 'demo-tx-1',
    type: 'send',
    token: 'USDC',
    amountLabel: '-120.00 USDC',
    counterparty: 'Amara O.',
    status: 'completed',
    createdAt: '2026-11-28T14:02:00Z',
  },
  {
    id: 'demo-tx-2',
    type: 'swap',
    token: 'SOL -> USDC',
    amountLabel: '-2.5 SOL',
    counterparty: 'Jupiter',
    status: 'completed',
    createdAt: '2026-11-27T09:40:00Z',
  },
  {
    id: 'demo-tx-3',
    type: 'merchant_payment',
    token: 'USDC',
    amountLabel: '-18.50 USDC',
    counterparty: 'Blue Bottle Coffee',
    status: 'completed',
    createdAt: '2026-11-26T18:15:00Z',
  },
];
