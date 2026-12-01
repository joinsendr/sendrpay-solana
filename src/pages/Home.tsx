import { useState, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Send, QrCode, Repeat, Download, Bell } from 'lucide-react';
import { Card, SurfaceCard } from '@/components/ui/Card';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useWalletPortfolio } from '@/hooks/useWalletPortfolio';
import { formatUsd, formatPct } from '@/lib/utils';
import { BRAND_TAGLINE } from '@/lib/brand';

const ACTIONS = [
  { to: '/send', label: 'Send Money', icon: Send },
  { to: '/pay', label: 'Scan & Pay', icon: QrCode },
  { to: '/swap', label: 'Swap Tokens', icon: Repeat },
  { to: '/send?mode=request', label: 'Request Money', icon: Download },
];

export default function Home(): ReactElement {
  const { connected } = useWallet();
  const [tab, setTab] = useState<'money' | 'crypto'>('crypto');
  const { data: portfolio } = useWalletPortfolio();

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs text-white/50">{BRAND_TAGLINE}</p>
          <h1 className="text-lg font-bold">Good to see you</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="h-9 w-9 rounded-full bg-surface flex items-center justify-center" aria-label="Notifications">
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </header>

      {!connected && (
        <SurfaceCard className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Connect your wallet</p>
            <p className="text-xs text-white/50">Showing demo balances until you do</p>
          </div>
          <WalletMultiButton style={{ backgroundColor: '#5c8bd6', borderRadius: '1rem', height: '2.5rem' }} />
        </SurfaceCard>
      )}

      <div className="flex gap-2">
        {(['money', 'crypto'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-2xl py-2.5 text-sm font-semibold capitalize ${
              tab === t ? 'bg-brand-primary text-white' : 'bg-surface text-white/50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'crypto' ? (
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-black/50">Crypto portfolio</p>
            {portfolio?.isDemo && <DemoBadge />}
          </div>
          <p className="mt-1 text-3xl font-bold">{formatUsd(portfolio?.totalUsd ?? 0)}</p>
          <p className={`text-sm font-medium ${(portfolio?.change24hPct ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatPct(portfolio?.change24hPct ?? 0)} today
          </p>
          <div className="mt-4 space-y-2">
            {portfolio?.holdings.map((h) => (
              <div key={h.symbol} className="flex items-center justify-between text-sm">
                <span className="font-medium">{h.symbol}</span>
                <span className="text-black/60">
                  {h.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} · {formatUsd(h.valueUsd)}
                </span>
              </div>
            ))}
          </div>
          <Link to="/wallet" className="mt-4 inline-block text-sm font-semibold text-brand-primary">
            View all assets →
          </Link>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-black/50">Total account balance</p>
          <p className="mt-1 text-3xl font-bold">$0.00</p>
          <p className="text-xs text-black/40 mt-1">Fiat funding isn't connected in this build — see README.</p>
        </Card>
      )}

      <div className="grid grid-cols-4 gap-3">
        {ACTIONS.map(({ to, label, icon: Icon }) => (
          <Link key={label} to={to} className="flex flex-col items-center gap-2">
            <span className="h-14 w-14 rounded-2xl bg-surface flex items-center justify-center text-brand-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-[11px] text-center text-white/70 leading-tight">{label}</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Recent activity</h2>
        <Link to="/history" className="text-xs font-semibold text-brand-primary">
          See all
        </Link>
      </div>
    </div>
  );
}
