import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton, WalletDisconnectButton } from '@solana/wallet-adapter-react-ui';
import { QrCode, Repeat, Search, History, Settings } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SOLANA_NETWORK } from '@/lib/solana';

const LINKS = [
  { to: '/pay', label: 'Scan & Pay', icon: QrCode },
  { to: '/swap', label: 'Swap Tokens', icon: Repeat },
  { to: '/discover', label: 'Discover Tokens', icon: Search },
  { to: '/history', label: 'Transaction History', icon: History },
];

export default function More(): ReactElement {
  const { connected } = useWallet();

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header>
        <h1 className="text-lg font-bold">More</h1>
      </header>

      <div className="space-y-2">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <Card className="flex items-center gap-3 py-4">
              <Icon className="h-5 w-5 text-brand-primary" />
              <span className="font-semibold">{label}</span>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="flex items-center gap-2 text-sm">
        <Settings className="h-4 w-4 text-black/50" />
        <span>
          Network: <strong className="uppercase">{SOLANA_NETWORK}</strong>
        </span>
      </Card>

      <div className="pb-4">{connected ? <WalletDisconnectButton /> : <WalletMultiButton />}</div>
    </div>
  );
}
