import { useState, type ReactElement } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useTokenMarkets } from '@/hooks/useTokenMarkets';
import { searchTokens } from '@/lib/coingeckoApi';
import { formatPct, formatUsd } from '@/lib/utils';
import { COINGECKO_ATTRIBUTION } from '@/lib/brand';

export default function Discover(): ReactElement {
  const [query, setQuery] = useState('');
  const { data: markets, isLoading: marketsLoading } = useTokenMarkets();

  const { data: searchResults, isFetching: searching } = useQuery({
    queryKey: ['token-search', query],
    queryFn: () => searchTokens(query),
    enabled: query.trim().length > 1,
  });

  const showingSearch = query.trim().length > 1;

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Discover</h1>
        {markets?.isDemo && <DemoBadge />}
      </header>

      <div className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3">
        <Search className="h-4 w-4 text-white/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tokens"
          aria-label="Search tokens"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
        />
      </div>

      {showingSearch ? (
        <div className="space-y-2">
          {searching && <p className="text-sm text-white/40">Searching…</p>}
          {searchResults?.coins.map((coin) => (
            <Card key={coin.id} className="flex items-center gap-3">
              <img src={coin.large} alt="" className="h-8 w-8 rounded-full" />
              <div>
                <p className="font-semibold">{coin.name}</p>
                <p className="text-xs text-black/50 uppercase">{coin.symbol}</p>
              </div>
            </Card>
          ))}
          {searchResults && searchResults.coins.length === 0 && (
            <p className="text-sm text-white/40">No tokens found.</p>
          )}
        </div>
      ) : (
        <div>
          <h2 className="mb-2 text-sm font-semibold">Popular on Solana</h2>
          <div className="space-y-2">
            {marketsLoading && <p className="text-sm text-white/40">Loading…</p>}
            {markets?.tokens.map((t) => (
              <Card key={t.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={t.image} alt="" className="h-8 w-8 rounded-full" />
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-black/50 uppercase">{t.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatUsd(t.current_price)}</p>
                  <p className={`text-xs ${t.price_change_percentage_24h >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatPct(t.price_change_percentage_24h)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <p className="pb-4 text-center text-[11px] text-white/30">{COINGECKO_ATTRIBUTION}</p>
    </div>
  );
}
