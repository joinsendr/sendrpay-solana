import { useQuery } from '@tanstack/react-query';
import { getSolanaEcosystemMarkets, type MarketToken } from '@/lib/coingeckoApi';

export function useTokenMarkets(perPage = 20) {
  return useQuery<{ isDemo: boolean; tokens: MarketToken[] }>({
    queryKey: ['token-markets', perPage],
    staleTime: 60_000,
    queryFn: () => getSolanaEcosystemMarkets(perPage),
  });
}
