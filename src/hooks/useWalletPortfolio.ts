import { useWallet } from '@solana/wallet-adapter-react';
import { useQuery } from '@tanstack/react-query';
import { getSolBalance, getSplTokenBalance, getUsdcMint } from '@/lib/solana';
import { getSimplePrices } from '@/lib/coingeckoApi';
import { DEMO_PORTFOLIO } from '@/lib/demoFixtures';

export interface PortfolioHolding {
  symbol: string;
  amount: number;
  valueUsd: number;
}

export interface Portfolio {
  isDemo: boolean;
  totalUsd: number;
  change24hPct: number;
  holdings: PortfolioHolding[];
}

export function useWalletPortfolio() {
  const { publicKey, connected } = useWallet();
  const address = publicKey?.toBase58() ?? null;

  return useQuery<Portfolio>({
    queryKey: ['wallet-portfolio', address],
    enabled: true,
    staleTime: 30_000,
    queryFn: async (): Promise<Portfolio> => {
      if (!connected || !address) {
        return { isDemo: true, ...DEMO_PORTFOLIO };
      }

      const [solBalance, usdcBalance, priceResult] = await Promise.all([
        getSolBalance(address),
        getSplTokenBalance(address, getUsdcMint()),
        getSimplePrices(['solana']).catch(() => null),
      ]);

      const solPrice = priceResult?.prices?.solana?.usd ?? 0;
      const solChange = priceResult?.prices?.solana?.usd_24h_change ?? 0;
      const solValueUsd = solBalance * solPrice;
      const usdcValueUsd = usdcBalance; // USDC is ~$1

      const totalUsd = solValueUsd + usdcValueUsd;
      // Weighted by each holding's share of total value, 0 when the wallet is empty.
      const change24hPct = totalUsd > 0 ? (solValueUsd / totalUsd) * solChange : 0;

      return {
        isDemo: false,
        totalUsd,
        change24hPct,
        holdings: [
          { symbol: 'SOL', amount: solBalance, valueUsd: solValueUsd },
          { symbol: 'USDC', amount: usdcBalance, valueUsd: usdcValueUsd },
        ],
      };
    },
  });
}
