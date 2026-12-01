import { useWallet } from '@solana/wallet-adapter-react';
import { useQuery } from '@tanstack/react-query';
import { PublicKey } from '@solana/web3.js';
import { getConnection } from '@/lib/solana';
import { DEMO_TRANSACTIONS, type DemoTransaction } from '@/lib/demoFixtures';

export interface OnchainHistoryEntry {
  signature: string;
  status: 'completed' | 'failed';
  blockTimeIso: string | null;
}

export interface TransactionHistoryResult {
  isDemo: boolean;
  demoEntries: DemoTransaction[];
  onchainEntries: OnchainHistoryEntry[];
}

export function useTransactionHistory() {
  const { publicKey, connected } = useWallet();
  const address = publicKey?.toBase58() ?? null;

  return useQuery<TransactionHistoryResult>({
    queryKey: ['transaction-history', address],
    staleTime: 15_000,
    queryFn: async (): Promise<TransactionHistoryResult> => {
      if (!connected || !address) {
        return { isDemo: true, demoEntries: DEMO_TRANSACTIONS, onchainEntries: [] };
      }

      const signatures = await getConnection().getSignaturesForAddress(new PublicKey(address), {
        limit: 20,
      });

      return {
        isDemo: false,
        demoEntries: [],
        onchainEntries: signatures.map((s) => ({
          signature: s.signature,
          status: s.err ? 'failed' : 'completed',
          blockTimeIso: s.blockTime ? new Date(s.blockTime * 1000).toISOString() : null,
        })),
      };
    },
  });
}
