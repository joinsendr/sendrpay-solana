import { useState, type ReactElement } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ArrowDown, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SWAP_TOKENS, findSwapToken } from '@/lib/tokens';
import { getQuote, getSwapTransaction, type JupiterQuoteResponse } from '@/lib/jupiter';
import { getConnection, verifyTransactionSignature, explorerUrl, SOLANA_NETWORK } from '@/lib/solana';
import { VersionedTransaction } from '@solana/web3.js';

type SwapStatus = 'idle' | 'quoting' | 'quoted' | 'building' | 'awaiting-signature' | 'sending' | 'confirmed' | 'failed';

export default function Swap(): ReactElement {
  const { publicKey, signTransaction } = useWallet();
  const [inputMint, setInputMint] = useState(SWAP_TOKENS[0].mint);
  const [outputMint, setOutputMint] = useState(SWAP_TOKENS[1].mint);
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<JupiterQuoteResponse | null>(null);
  const [status, setStatus] = useState<SwapStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  const inputToken = findSwapToken(inputMint)!;
  const outputToken = findSwapToken(outputMint)!;
  const isMainnet = SOLANA_NETWORK === 'mainnet-beta';

  const getQuoteNow = async () => {
    setError(null);
    setQuote(null);
    const parsed = Number(amount);
    if (!parsed || parsed <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    setStatus('quoting');
    try {
      const rawAmount = Math.round(parsed * 10 ** inputToken.decimals);
      const q = await getQuote({ inputMint, outputMint, amount: rawAmount });
      setQuote(q);
      setStatus('quoted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get a quote.');
      setStatus('idle');
    }
  };

  const executeSwap = async () => {
    if (!quote || !publicKey || !signTransaction) return;
    setError(null);
    setStatus('building');
    try {
      const { swapTransaction } = await getSwapTransaction({
        quoteResponse: quote,
        userPublicKey: publicKey.toBase58(),
      });
      const tx = VersionedTransaction.deserialize(Buffer.from(swapTransaction, 'base64'));

      setStatus('awaiting-signature');
      const signed = await signTransaction(tx);

      setStatus('sending');
      const sig = await getConnection().sendRawTransaction(signed.serialize(), { skipPreflight: false });
      setSignature(sig);

      // Poll until the chain confirms it — never show "done" before this.
      for (let i = 0; i < 20; i++) {
        const result = await verifyTransactionSignature(sig);
        if (result === 'confirmed' || result === 'finalized') {
          setStatus('confirmed');
          return;
        }
        if (result === 'failed') {
          setStatus('failed');
          setError('The swap transaction failed on-chain.');
          return;
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
      setStatus('failed');
      setError('Timed out waiting for confirmation — check the explorer link.');
    } catch (e) {
      setStatus('failed');
      setError(e instanceof Error ? e.message : 'Swap failed.');
    }
  };

  const outAmountDisplay = quote
    ? (Number(quote.outAmount) / 10 ** outputToken.decimals).toLocaleString(undefined, { maximumFractionDigits: 6 })
    : null;

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header>
        <h1 className="text-lg font-bold">Swap</h1>
        <p className="text-xs text-white/50">Powered by Jupiter — mainnet liquidity</p>
      </header>

      {!isMainnet && (
        <Card className="flex items-start gap-2 bg-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
          <p className="text-xs text-black/70">
            You're connected to <strong className="uppercase">{SOLANA_NETWORK}</strong>. Quotes below are real
            (Jupiter only has liquidity on mainnet), but executing the swap needs a mainnet wallet and real funds —
            the Execute button is disabled here to avoid a signed transaction that can never land.
          </p>
        </Card>
      )}

      <Card className="space-y-3">
        <div>
          <label className="text-xs text-black/50">You pay</label>
          <div className="mt-1 flex items-center gap-2">
            <select
              value={inputMint}
              onChange={(e) => {
                setInputMint(e.target.value);
                setQuote(null);
              }}
              className="rounded-xl bg-black/5 px-3 py-2 text-sm font-semibold"
            >
              {SWAP_TOKENS.map((t) => (
                <option key={t.mint} value={t.mint}>
                  {t.symbol}
                </option>
              ))}
            </select>
            <input
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setQuote(null);
              }}
              inputMode="decimal"
              placeholder="0.0"
              className="flex-1 bg-transparent text-right text-2xl font-bold outline-none"
            />
          </div>
        </div>

        <div className="flex justify-center">
          <span className="rounded-full bg-black/5 p-2">
            <ArrowDown className="h-4 w-4" />
          </span>
        </div>

        <div>
          <label className="text-xs text-black/50">You receive (estimated)</label>
          <div className="mt-1 flex items-center gap-2">
            <select
              value={outputMint}
              onChange={(e) => {
                setOutputMint(e.target.value);
                setQuote(null);
              }}
              className="rounded-xl bg-black/5 px-3 py-2 text-sm font-semibold"
            >
              {SWAP_TOKENS.map((t) => (
                <option key={t.mint} value={t.mint}>
                  {t.symbol}
                </option>
              ))}
            </select>
            <p className="flex-1 text-right text-2xl font-bold">{outAmountDisplay ?? '—'}</p>
          </div>
        </div>
      </Card>

      {quote && (
        <Card className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-black/50">Price impact</span>
            <span>{(Number(quote.priceImpactPct) * 100).toFixed(3)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-black/50">Route hops</span>
            <span>{quote.routePlan.length}</span>
          </div>
        </Card>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      {signature && (
        <a href={explorerUrl(signature)} target="_blank" rel="noreferrer" className="text-sm text-brand-primary">
          View transaction →
        </a>
      )}

      {!quote ? (
        <Button onClick={getQuoteNow} disabled={status === 'quoting'}>
          {status === 'quoting' ? 'Getting quote…' : 'Get quote'}
        </Button>
      ) : (
        <Button
          onClick={executeSwap}
          disabled={!isMainnet || !publicKey || status === 'building' || status === 'sending'}
        >
          {status === 'building' || status === 'awaiting-signature' || status === 'sending'
            ? 'Processing…'
            : status === 'confirmed'
              ? 'Swapped!'
              : 'Execute swap'}
        </Button>
      )}
    </div>
  );
}
