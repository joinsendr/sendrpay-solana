import { useState, type ReactElement } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CORRIDORS, type Corridor } from '@/lib/corridors';
import { getSimplePrices } from '@/lib/coingeckoApi';
import {
  buildSolTransferTransaction,
  buildSplTransferTransaction,
  verifyTransactionSignature,
  explorerUrl,
  isValidSolanaAddress,
  getUsdcMint,
} from '@/lib/solana';
import { getConnection } from '@/lib/solana';

type Asset = 'USDC' | 'SOL';
type Step = 'country' | 'amount' | 'recipient' | 'review' | 'status';
type TransferStatus = 'initiated' | 'submitted' | 'confirmed' | 'failed';

function StepHeader({ title, onBack }: { title: string; onBack: () => void }): ReactElement {
  return (
    <header className="flex items-center gap-3">
      <button onClick={onBack} className="h-8 w-8 rounded-full bg-surface flex items-center justify-center" aria-label="Back">
        <ArrowLeft className="h-4 w-4" />
      </button>
      <h1 className="text-lg font-bold">{title}</h1>
    </header>
  );
}

export default function SendMoney(): ReactElement {
  const { publicKey, sendTransaction } = useWallet();
  const [step, setStep] = useState<Step>('country');
  const [corridor, setCorridor] = useState<Corridor | null>(null);
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState<Asset>('USDC');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [solUsdPrice, setSolUsdPrice] = useState<number | null>(null);
  const [status, setStatus] = useState<TransferStatus>('initiated');
  const [signature, setSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsedAmount = Number(amount) || 0;
  const networkFeeSol = 0.000005; // typical Solana base fee, informational only
  const sendrFeePct = 0; // not modeled in this build — shown explicitly, not hidden

  const goToAmount = async () => {
    setStep('amount');
    if (solUsdPrice === null) {
      try {
        const res = await getSimplePrices(['solana']);
        setSolUsdPrice(res.prices.solana?.usd ?? null);
      } catch {
        setSolUsdPrice(null);
      }
    }
  };

  const recipientGets = (): number => {
    if (!corridor) return 0;
    const usdValue = asset === 'USDC' ? parsedAmount : parsedAmount * (solUsdPrice ?? 0);
    const afterFee = usdValue * (1 - sendrFeePct);
    return afterFee * corridor.illustrativeRate;
  };

  const submitTransfer = async () => {
    if (!publicKey || !sendTransaction) {
      setError('Connect a wallet first.');
      return;
    }
    if (!isValidSolanaAddress(recipientAddress)) {
      setError('Enter a valid Solana address for the recipient.');
      return;
    }
    setError(null);
    setStep('status');
    setStatus('initiated');
    try {
      const tx =
        asset === 'SOL'
          ? await buildSolTransferTransaction({
              fromAddress: publicKey.toBase58(),
              toAddress: recipientAddress,
              amountSol: parsedAmount,
            })
          : await buildSplTransferTransaction({
              fromAddress: publicKey.toBase58(),
              toAddress: recipientAddress,
              mintAddress: getUsdcMint(),
              amount: parsedAmount,
              decimals: 6,
            });

      const sig = await sendTransaction(tx, getConnection());
      setSignature(sig);
      setStatus('submitted');

      for (let i = 0; i < 20; i++) {
        const result = await verifyTransactionSignature(sig);
        if (result === 'confirmed' || result === 'finalized') {
          setStatus('confirmed');
          return;
        }
        if (result === 'failed') {
          setStatus('failed');
          return;
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
      setStatus('failed');
      setError('Timed out waiting for on-chain confirmation.');
    } catch (e) {
      setStatus('failed');
      setError(e instanceof Error ? e.message : 'Transfer failed.');
    }
  };

  const goBack = () =>
    setStep((s) => (s === 'amount' ? 'country' : s === 'recipient' ? 'amount' : s === 'review' ? 'recipient' : s));

  if (step === 'country') {
    return (
      <div className="flex flex-col gap-5 px-4 pt-6">
        <h1 className="text-lg font-bold">Send Money</h1>
        <p className="text-sm text-white/50">Select destination country</p>
        <div className="space-y-2">
          {CORRIDORS.map((c) => (
            <button
              key={c.countryCode}
              onClick={() => {
                setCorridor(c);
                goToAmount();
              }}
              className="w-full"
            >
              <Card className="flex items-center gap-3 py-4">
                <span className="text-2xl">{c.flag}</span>
                <div className="text-left">
                  <p className="font-semibold">{c.countryName}</p>
                  <p className="text-xs text-black/50">{c.currency}</p>
                </div>
              </Card>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'amount' && corridor) {
    return (
      <div className="flex flex-col gap-5 px-4 pt-6">
        <StepHeader title={`Send to ${corridor.countryName}`} onBack={goBack} />
        <Card className="space-y-3">
          <label className="text-xs text-black/50">Amount to send</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="0.00"
            className="w-full bg-transparent text-3xl font-bold outline-none"
          />
          <div className="flex gap-2">
            {(['USDC', 'SOL'] as const).map((a) => (
              <button
                key={a}
                onClick={() => setAsset(a)}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold ${
                  asset === a ? 'bg-brand-primary text-white' : 'bg-black/5'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </Card>

        {parsedAmount > 0 && (
          <Card className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-black/50">Exchange rate (illustrative)</span>
              <span>
                1 USD ≈ {corridor.illustrativeRate} {corridor.currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/50">Network fee</span>
              <span>{networkFeeSol} SOL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/50">Sendr fee</span>
              <span>None in this build</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Recipient gets (estimated)</span>
              <span>
                {recipientGets().toLocaleString(undefined, { maximumFractionDigits: 2 })} {corridor.currency}
              </span>
            </div>
          </Card>
        )}

        <Button onClick={() => setStep('recipient')} disabled={parsedAmount <= 0}>
          Continue
        </Button>
      </div>
    );
  }

  if (step === 'recipient') {
    return (
      <div className="flex flex-col gap-5 px-4 pt-6">
        <StepHeader title="Recipient" onBack={goBack} />
        <Card className="space-y-3">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <p className="text-xs text-black/60">
            This build sends real {asset} on Solana to a wallet address. Converting that into a local bank/UPI payout
            is a demo placeholder — no real {corridor?.currency} payout happens. See README &quot;What's real vs.
            simulated&quot;.
          </p>
          <div>
            <label className="text-xs text-black/50">Recipient name</label>
            <input
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Jane Doe"
              className="mt-1 w-full rounded-xl bg-black/5 px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-black/50">Recipient Solana address</label>
            <input
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              placeholder="Solana wallet address"
              className="mt-1 w-full rounded-xl bg-black/5 px-3 py-2 font-mono text-sm outline-none"
            />
          </div>
        </Card>
        <Button onClick={() => setStep('review')} disabled={!recipientAddress || !recipientName}>
          Continue
        </Button>
      </div>
    );
  }

  if (step === 'review' && corridor) {
    return (
      <div className="flex flex-col gap-5 px-4 pt-6">
        <StepHeader title="Review & approve" onBack={goBack} />
        <Card className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-black/50">Sending</span>
            <span className="font-semibold">
              {parsedAmount} {asset}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-black/50">To</span>
            <span className="font-semibold">{recipientName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-black/50">Destination</span>
            <span className="font-semibold">
              {corridor.countryName} ({corridor.currency})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-black/50">Estimated delivery</span>
            <span className="font-semibold">Instant on-chain; fiat payout not connected (demo)</span>
          </div>
        </Card>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button onClick={submitTransfer}>Approve & send</Button>
      </div>
    );
  }

  // status
  const STATUS_LABEL: Record<TransferStatus, string> = {
    initiated: 'Initiated',
    submitted: 'Submitted on Solana',
    confirmed: 'Confirmed on-chain',
    failed: 'Failed',
  };

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <h1 className="text-lg font-bold">Transfer status</h1>
      <Card className="space-y-3">
        <p className="text-sm font-semibold">{STATUS_LABEL[status]}</p>
        {signature && (
          <a href={explorerUrl(signature)} target="_blank" rel="noreferrer" className="text-sm text-brand-primary">
            View on Solana Explorer →
          </a>
        )}
        {status === 'confirmed' && (
          <p className="text-xs text-black/60">
            The on-chain transfer is confirmed. Local {corridor?.currency} payout to the recipient's bank/UPI is a
            demo placeholder in this build — no licensed payout provider is connected yet.
          </p>
        )}
        {error && <p className="text-xs text-red-500">{error}</p>}
      </Card>
    </div>
  );
}
