// A small curated list of mainnet-liquidity tokens for the Swap screen.
// Jupiter aggregates mainnet DEX liquidity only — there is no meaningful
// liquidity on devnet, so quotes are always fetched against these mainnet
// mint addresses regardless of which network the connected wallet is on.
// See src/pages/Swap.tsx for how that's labelled to the user.
export interface SwapToken {
  symbol: string;
  name: string;
  mint: string;
  decimals: number;
  coingeckoId: string;
}

export const SWAP_TOKENS: SwapToken[] = [
  { symbol: 'SOL', name: 'Solana', mint: 'So11111111111111111111111111111111111111112', decimals: 9, coingeckoId: 'solana' },
  { symbol: 'USDC', name: 'USD Coin', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', decimals: 6, coingeckoId: 'usd-coin' },
  { symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', decimals: 6, coingeckoId: 'jupiter-exchange-solana' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', decimals: 5, coingeckoId: 'bonk' },
];

export function findSwapToken(mint: string): SwapToken | undefined {
  return SWAP_TOKENS.find((t) => t.mint === mint);
}
