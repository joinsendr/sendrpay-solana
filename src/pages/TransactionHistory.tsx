import type { ReactElement } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useTransactionHistory } from '@/hooks/useTransactionHistory';
import { explorerUrl, SOLANA_NETWORK } from '@/lib/solana';
import { truncateAddress } from '@/lib/utils';

export default function TransactionHistory(): ReactElement {
  const { data, isLoading } = useTransactionHistory();

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Transaction History</h1>
        {data?.isDemo && <DemoBadge />}
      </header>

      {isLoading && <p className="text-sm text-white/40">Loading…</p>}

      <div className="space-y-2">
        {data?.isDemo
          ? data.demoEntries.map((tx) => (
              <Card key={tx.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold capitalize">{tx.type.replace('_', ' ')}</p>
                  <p className="text-xs text-black/50">{tx.counterparty}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{tx.amountLabel}</p>
                  <p className="text-xs text-black/40">{new Date(tx.createdAt).toLocaleDateString()}</p>
                </div>
              </Card>
            ))
          : data?.onchainEntries.map((tx) => (
              <a
                key={tx.signature}
                href={explorerUrl(tx.signature)}
                target="_blank"
                rel="noreferrer"
              >
                <Card className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-mono text-sm">{truncateAddress(tx.signature, 6)}</p>
                    <p className={`text-xs ${tx.status === 'completed' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <p className="text-xs text-black/40">
                      {tx.blockTimeIso ? new Date(tx.blockTimeIso).toLocaleString() : 'pending'}
                    </p>
                    <ExternalLink className="h-4 w-4 text-black/40" />
                  </div>
                </Card>
              </a>
            ))}

        {!isLoading && !data?.isDemo && data?.onchainEntries.length === 0 && (
          <p className="text-sm text-white/40">No transactions yet on {SOLANA_NETWORK}.</p>
        )}
      </div>
    </div>
  );
}
