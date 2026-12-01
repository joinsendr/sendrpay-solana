import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  clusterApiUrl,
} from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  createTransferInstruction,
  getAssociatedTokenAddress,
  getAccount,
} from '@solana/spl-token';

export type SolanaNetwork = 'devnet' | 'mainnet-beta';

export const SOLANA_NETWORK: SolanaNetwork =
  (import.meta.env.VITE_SOLANA_NETWORK as SolanaNetwork) ?? 'devnet';

export const SOLANA_RPC_URL: string =
  import.meta.env.VITE_SOLANA_RPC_URL ?? clusterApiUrl(SOLANA_NETWORK);

// Circle's official devnet USDC mint. Mainnet USDC has a different mint —
// swap this when VITE_SOLANA_NETWORK=mainnet-beta, and never assume the two
// are interchangeable.
export const USDC_MINT_DEVNET =
  import.meta.env.VITE_USDC_MINT_DEVNET ?? '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
export const USDC_MINT_MAINNET = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export function getUsdcMint(): string {
  return SOLANA_NETWORK === 'mainnet-beta' ? USDC_MINT_MAINNET : USDC_MINT_DEVNET;
}

let connection: Connection | null = null;

export function getConnection(): Connection {
  if (!connection) {
    connection = new Connection(SOLANA_RPC_URL, 'confirmed');
  }
  return connection;
}

export async function getSolBalance(address: string): Promise<number> {
  const lamports = await getConnection().getBalance(new PublicKey(address));
  return lamports / LAMPORTS_PER_SOL;
}

export async function getSplTokenBalance(ownerAddress: string, mintAddress: string): Promise<number> {
  const owner = new PublicKey(ownerAddress);
  const mint = new PublicKey(mintAddress);
  const ata = await getAssociatedTokenAddress(mint, owner);
  try {
    const account = await getAccount(getConnection(), ata);
    const mintInfo = await getConnection().getParsedAccountInfo(mint);
    const decimals =
      mintInfo.value && 'parsed' in mintInfo.value.data ? mintInfo.value.data.parsed.info.decimals : 6;
    return Number(account.amount) / 10 ** decimals;
  } catch {
    // No associated token account yet means a zero balance, not an error.
    return 0;
  }
}

/** Builds (but does not sign or send) a native SOL transfer transaction. */
export async function buildSolTransferTransaction(params: {
  fromAddress: string;
  toAddress: string;
  amountSol: number;
}): Promise<Transaction> {
  const from = new PublicKey(params.fromAddress);
  const to = new PublicKey(params.toAddress);
  const { blockhash } = await getConnection().getLatestBlockhash();

  return new Transaction({ feePayer: from, recentBlockhash: blockhash }).add(
    SystemProgram.transfer({
      fromPubkey: from,
      toPubkey: to,
      lamports: Math.round(params.amountSol * LAMPORTS_PER_SOL),
    }),
  );
}

/** Builds (but does not sign or send) an SPL token transfer transaction. */
export async function buildSplTransferTransaction(params: {
  fromAddress: string;
  toAddress: string;
  mintAddress: string;
  amount: number;
  decimals: number;
}): Promise<Transaction> {
  const from = new PublicKey(params.fromAddress);
  const to = new PublicKey(params.toAddress);
  const mint = new PublicKey(params.mintAddress);

  const fromAta = await getAssociatedTokenAddress(mint, from);
  const toAta = await getAssociatedTokenAddress(mint, to);
  const { blockhash } = await getConnection().getLatestBlockhash();

  return new Transaction({ feePayer: from, recentBlockhash: blockhash }).add(
    createTransferInstruction(
      fromAta,
      toAta,
      from,
      Math.round(params.amount * 10 ** params.decimals),
      [],
      TOKEN_PROGRAM_ID,
    ),
  );
}

export type VerifiedTransactionStatus = 'confirmed' | 'finalized' | 'failed' | 'not_found' | 'pending';

/**
 * The only source of truth for "did this payment actually happen." Never
 * mark a transfer or payment as completed in the UI before this returns
 * confirmed/finalized — see AGENTS.md-equivalent rule in README under
 * Security.
 */
export async function verifyTransactionSignature(signature: string): Promise<VerifiedTransactionStatus> {
  const conn = getConnection();
  const status = await conn.getSignatureStatus(signature, { searchTransactionHistory: true });
  if (!status.value) return 'not_found';
  if (status.value.err) return 'failed';
  const confirmation = status.value.confirmationStatus;
  if (confirmation === 'finalized') return 'finalized';
  if (confirmation === 'confirmed') return 'confirmed';
  return 'pending';
}

export function explorerUrl(signature: string): string {
  const clusterParam = SOLANA_NETWORK === 'mainnet-beta' ? '' : `?cluster=${SOLANA_NETWORK}`;
  return `https://explorer.solana.com/tx/${signature}${clusterParam}`;
}

export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}
