import { useState, type ReactElement } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, ScanLine } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useQrScanner } from '@/hooks/useQrScanner';
import { buildPaymentRequestUrl, buildMerchantPaymentTransaction, parsePaymentRequestUrl, type ParsedMerchantPaymentRequest } from '@/lib/solanaPay';
import { getConnection, verifyTransactionSignature, explorerUrl, getUsdcMint } from '@/lib/solana';

type Mode = 'scan' | 'receive';
type PayStatus = 'idle' | 'parsed' | 'awaiting-signature' | 'sending' | 'confirmed' | 'failed';

export default function ScanPay(): ReactElement {
  const { publicKey, sendTransaction } = useWallet();
  const [mode, setMode] = useState<Mode>('scan');

  // --- Scan to pay ---
  const [scanning, setScanning] = useState(true);
  const [parsed, setParsed] = useState<ParsedMerchantPaymentRequest | null>(null);
  const [payStatus, setPayStatus] = useState<PayStatus>('idle');
  const [payError, setPayError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  const { videoRef, canvasRef, cameraError } = useQrScanner(mode === 'scan' && scanning, (text) => {
    setScanning(false);
    try {
      setParsed(parsePaymentRequestUrl(text));
      setPayStatus('parsed');
      setPayError(null);
    } catch (e) {
      setPayError(e instanceof Error ? e.message : 'Invalid Solana Pay QR code.');
      setPayStatus('failed');
    }
  });

  const payNow = async () => {
    if (!parsed || !publicKey || !sendTransaction) return;
    setPayError(null);
    try {
      setPayStatus('awaiting-signature');
      const tx = await buildMerchantPaymentTransaction({ payerAddress: publicKey.toBase58(), request: parsed });
      setPayStatus('sending');
      const sig = await sendTransaction(tx, getConnection());
      setSignature(sig);

      for (let i = 0; i < 20; i++) {
        const result = await verifyTransactionSignature(sig);
        if (result === 'confirmed' || result === 'finalized') {
          setPayStatus('confirmed');
          return;
        }
        if (result === 'failed') {
          setPayStatus('failed');
          return;
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
      setPayStatus('failed');
      setPayError('Timed out waiting for confirmation.');
    } catch (e) {
      setPayStatus('failed');
      setPayError(e instanceof Error ? e.message : 'Payment failed.');
    }
  };

  const rescan = () => {
    setParsed(null);
    setPayStatus('idle');
    setPayError(null);
    setSignature(null);
    setScanning(true);
  };

  // --- Receive (merchant) ---
  const [requestAmount, setRequestAmount] = useState('');
  const [requestToken, setRequestToken] = useState(getUsdcMint());

  const paymentUrl =
    publicKey && requestAmount
      ? buildPaymentRequestUrl({
          recipient: publicKey.toBase58(),
          amount: requestAmount,
          splToken: requestToken === 'SOL' ? undefined : requestToken,
          label: 'SendrPay',
        }).toString()
      : null;

  return (
    <div className="flex flex-col gap-5 px-4 pt-6">
      <header>
        <h1 className="text-lg font-bold">Scan & Pay</h1>
      </header>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('scan')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-semibold ${mode === 'scan' ? 'bg-brand-primary text-white' : 'bg-surface text-white/50'}`}
        >
          <ScanLine className="h-4 w-4" /> Scan
        </button>
        <button
          onClick={() => setMode('receive')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-semibold ${mode === 'receive' ? 'bg-brand-primary text-white' : 'bg-surface text-white/50'}`}
        >
          <QrCode className="h-4 w-4" /> Receive
        </button>
      </div>

      {mode === 'scan' ? (
        <div className="flex flex-col gap-4">
          {scanning && (
            <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-black">
              <video ref={videoRef} className="w-full" muted playsInline />
              <canvas ref={canvasRef} className="hidden" />
              {cameraError && <p className="p-4 text-sm text-red-400">{cameraError}</p>}
            </div>
          )}

          {parsed && (
            <Card className="space-y-2 text-sm">
              <p className="font-semibold">{parsed.label ?? 'Payment request'}</p>
              <div className="flex justify-between">
                <span className="text-black/50">Pay to</span>
                <span className="font-mono text-xs">{parsed.recipient}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-black/50">Amount</span>
                <span className="font-semibold">
                  {parsed.amount ?? '—'} {parsed.splToken ? 'tokens' : 'SOL'}
                </span>
              </div>
            </Card>
          )}

          {payError && <p className="text-sm text-red-400">{payError}</p>}
          {signature && (
            <a href={explorerUrl(signature)} target="_blank" rel="noreferrer" className="text-sm text-brand-primary">
              View on Solana Explorer →
            </a>
          )}

          {parsed && payStatus !== 'confirmed' && (
            <Button onClick={payNow} disabled={!publicKey || payStatus === 'awaiting-signature' || payStatus === 'sending'}>
              {payStatus === 'sending' || payStatus === 'awaiting-signature' ? 'Processing…' : 'Approve payment'}
            </Button>
          )}
          {!scanning && (
            <Button variant="secondary" onClick={rescan}>
              Scan another code
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <Card className="w-full space-y-3">
            <label className="text-xs text-black/50">Amount to request</label>
            <input
              value={requestAmount}
              onChange={(e) => setRequestAmount(e.target.value)}
              inputMode="decimal"
              placeholder="0.00"
              className="w-full bg-transparent text-2xl font-bold outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRequestToken('SOL')}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold ${requestToken === 'SOL' ? 'bg-brand-primary text-white' : 'bg-black/5'}`}
              >
                SOL
              </button>
              <button
                onClick={() => setRequestToken(getUsdcMint())}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold ${requestToken !== 'SOL' ? 'bg-brand-primary text-white' : 'bg-black/5'}`}
              >
                USDC
              </button>
            </div>
          </Card>

          {!publicKey ? (
            <p className="text-sm text-white/40">Connect a wallet to generate a payment QR code.</p>
          ) : paymentUrl ? (
            <Card className="flex flex-col items-center gap-2">
              <QRCodeSVG value={paymentUrl} size={220} />
              <p className="text-xs text-black/50">Scan with any Solana Pay-compatible wallet</p>
            </Card>
          ) : (
            <p className="text-sm text-white/40">Enter an amount to generate a QR code.</p>
          )}
        </div>
      )}
    </div>
  );
}
