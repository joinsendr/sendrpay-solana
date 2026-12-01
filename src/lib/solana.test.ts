import { describe, expect, it } from 'vitest';
import { isValidSolanaAddress, getUsdcMint, USDC_MINT_DEVNET } from './solana';

describe('isValidSolanaAddress', () => {
  it('accepts a well-formed base58 public key', () => {
    expect(isValidSolanaAddress('7xKXtg2CW3SmZ9bvz2U9yFN9k8uQ4y8sYm5qvQkqTmhX')).toBe(true);
  });

  it('rejects malformed input', () => {
    expect(isValidSolanaAddress('not-a-real-address')).toBe(false);
    expect(isValidSolanaAddress('')).toBe(false);
  });
});

describe('getUsdcMint', () => {
  it('returns the devnet USDC mint by default', () => {
    expect(getUsdcMint()).toBe(USDC_MINT_DEVNET);
  });
});
