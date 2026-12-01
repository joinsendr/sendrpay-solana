import { PublicKey } from '@solana/web3.js';
import { encodeURL, parseURL, createTransfer } from '@solana/pay';
import BigNumber from 'bignumber.js';
import { getConnection } from './solana';

export interface MerchantPaymentRequest {
  recipient: string;
  amount: string; // decimal string, e.g. "50"
  splToken?: string; // mint address; omitted means native SOL
  reference?: string;
  label?: string;
  message?: string;
}

/** Builds a `solana:` Solana Pay URL for a merchant to display as a QR code. */
export function buildPaymentRequestUrl(req: MerchantPaymentRequest): URL {
  return encodeURL({
    recipient: new PublicKey(req.recipient),
    amount: new BigNumber(req.amount),
    splToken: req.splToken ? new PublicKey(req.splToken) : undefined,
    reference: req.reference ? new PublicKey(req.reference) : undefined,
    label: req.label,
    message: req.message,
  });
}

export interface ParsedMerchantPaymentRequest {
  recipient: string;
  amount: string | null;
  splToken: string | null;
  reference: string | null;
  label: string | null;
  message: string | null;
}

/**
 * Parses a scanned Solana Pay QR payload. Throws if the payload isn't a
 * valid `solana:` transfer request — callers must show a clear "invalid QR"
 * error rather than silently falling through to some default payment.
 */
export function parsePaymentRequestUrl(raw: string): ParsedMerchantPaymentRequest {
  const parsed = parseURL(raw);
  if (!('recipient' in parsed)) {
    throw new Error('Transaction-request Solana Pay URLs are not supported yet — only direct transfer requests.');
  }
  return {
    recipient: parsed.recipient.toBase58(),
    amount: parsed.amount ? parsed.amount.toString() : null,
    splToken: parsed.splToken ? parsed.splToken.toBase58() : null,
    reference: parsed.reference?.[0] ? parsed.reference[0].toBase58() : null,
    label: parsed.label ?? null,
    message: parsed.message ?? null,
  };
}

/**
 * Builds (but does not sign or send) the transaction that pays a parsed
 * merchant request, paid for by `payerAddress`.
 */
export async function buildMerchantPaymentTransaction(params: {
  payerAddress: string;
  request: ParsedMerchantPaymentRequest;
}) {
  const { request } = params;
  if (!request.amount) {
    throw new Error('This payment request did not specify an amount.');
  }
  return createTransfer(getConnection(), new PublicKey(params.payerAddress), {
    recipient: new PublicKey(request.recipient),
    amount: new BigNumber(request.amount),
    splToken: request.splToken ? new PublicKey(request.splToken) : undefined,
    reference: request.reference ? new PublicKey(request.reference) : undefined,
  });
}
