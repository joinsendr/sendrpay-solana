// Jupiter v6 quote + swap. Called directly from the browser — Jupiter's
// quote/swap endpoints are public and don't require a secret key, so there's
// no need to proxy them through our own backend (unlike CoinGecko, where the
// API key must stay server-side). https://developers.jup.ag/docs
const JUPITER_BASE_URL = import.meta.env.VITE_JUPITER_API_BASE_URL ?? 'https://quote-api.jup.ag/v6';

export interface JupiterRoutePlanStep {
  swapInfo: {
    ammKey: string;
    label?: string;
    inputMint: string;
    outputMint: string;
    inAmount: string;
    outAmount: string;
    feeAmount: string;
    feeMint: string;
  };
  percent: number;
}

export interface JupiterQuoteResponse {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: 'ExactIn' | 'ExactOut';
  slippageBps: number;
  priceImpactPct: string;
  routePlan: JupiterRoutePlanStep[];
  contextSlot?: number;
  timeTaken?: number;
}

export class JupiterApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * amount is in the input token's smallest unit (lamports for SOL,
 * micro-units for SPL tokens per their decimals) — never a human-readable
 * float. Callers must convert using the token's `decimals` first.
 */
export async function getQuote(params: {
  inputMint: string;
  outputMint: string;
  amount: string | number;
  slippageBps?: number;
}): Promise<JupiterQuoteResponse> {
  const url = new URL(`${JUPITER_BASE_URL}/quote`);
  url.searchParams.set('inputMint', params.inputMint);
  url.searchParams.set('outputMint', params.outputMint);
  url.searchParams.set('amount', String(params.amount));
  url.searchParams.set('slippageBps', String(params.slippageBps ?? 50));

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new JupiterApiError(`Jupiter quote failed (${res.status}): ${body.slice(0, 300)}`, res.status);
  }
  return res.json();
}

export interface JupiterSwapResponse {
  swapTransaction: string; // base64-encoded VersionedTransaction, unsigned
}

/**
 * Builds the swap transaction for the wallet to sign — this does NOT submit
 * anything on-chain. The caller must still have the connected wallet sign
 * and send it, then verify the resulting signature (see solanaConnection.ts).
 */
export async function getSwapTransaction(params: {
  quoteResponse: JupiterQuoteResponse;
  userPublicKey: string;
}): Promise<JupiterSwapResponse> {
  const res = await fetch(`${JUPITER_BASE_URL}/swap`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      quoteResponse: params.quoteResponse,
      userPublicKey: params.userPublicKey,
      wrapAndUnwrapSol: true,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new JupiterApiError(`Jupiter swap build failed (${res.status}): ${body.slice(0, 300)}`, res.status);
  }
  return res.json();
}
