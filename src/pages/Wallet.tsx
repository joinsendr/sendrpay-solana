import { useState, type ReactElement } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Copy, Check } from 'lucide-react';
import { Card, SurfaceCard } from '@/components/ui/Card';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useWalletPortfolio } from '@/hooks/useWalletPortfolio';
import { formatUsd, truncateAddress } from '@/lib/utils';

export default function WalletPage(): ReactElement {
  const { publicKey, connected } = useWallet();
  const { data: portfolio, isLoading } = useWalletPortfolio();
  const [copied, setCopied] = useState(false);

  const address = publicKey?.toBase58();

  const copyAddress = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header>
        <h1 className="text-lg font-bold">Wallet</h1>
      </header>

      <SurfaceCard>
        {connected && address ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/50">Connected address</p>
              <p className="font-mono text-sm">{truncateAddress(address, 6)}</p>
            </div>
            <button
              onClick={copyAddress}
              className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center"
              aria-label="Copy address"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">No wallet connected</p>
              <p className="text-xs text-white/50">Showing demo balances</p>
            </div>
            <WalletMultiButton style={{ backgroundColor: '#5c8bd6', borderRadius: '1rem', height: '2.5rem' }} />
          </div>
        )}
      </SurfaceCard>

      <Card>
        <div className="flex items-center justify-between">
          <p className="text-sm text-black/50">Total balance</p>
          {portfolio?.isDemo && <DemoBadge />}
        </div>
        <p className="mt-1 text-3xl font-bold">
          {isLoading ? '—' : formatUsd(portfolio?.totalUsd ?? 0)}
        </p>
      </Card>

      <div>
        <h2 className="mb-2 text-sm font-semibold">Assets</h2>
        <div className="space-y-2">
          {portfolio?.holdings.map((h) => (
            <Card key={h.symbol} className="flex items-center justify-between py-4">
              <div>
                <p className="font-semibold">{h.symbol}</p>
                <p className="text-xs text-black/50">
                  {h.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {h.symbol}
                </p>
              </div>
              <p className="font-semibold">{formatUsd(h.valueUsd)}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
