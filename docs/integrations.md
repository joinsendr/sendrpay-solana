# Integrations

> Purpose: Document how each external API is used, and what's real vs. simulated.
> Scope: CoinGecko, Solana, Jupiter, Solana Pay.
> Status: Hackathon build-in-progress.
> Last Updated: 2026-12-01

## CoinGecko — docs.coingecko.com

Core data provider for token discovery, prices, and market data. Used for:

- Popular Solana ecosystem tokens: `GET /coins/markets?category=solana-ecosystem`
- Search: `GET /search`
- Token detail + historical chart: `GET /coins/{id}`, `GET /coins/{id}/market_chart`
- Live prices for wallet valuation: `GET /simple/price`
- On-chain lookup by raw SPL mint address (for tokens outside the curated
  ecosystem list, e.g. something a user holds that isn't a top token):
  `GET /onchain/networks/solana/tokens/{address}`

All of the above are proxied through `backend/src/routes/coingecko.routes.ts`
(see `docs/architecture.md` for why). **CoinGecko data is market data only —
it is never used as proof of swap liquidity or an executable quote.** Swap
quotes always come from Jupiter, separately.

CoinGecko attribution is shown wherever its data is displayed (`COINGECKO_ATTRIBUTION` in `src/lib/brand.ts`).

## Solana — solana.docs.com

- **Wallet connection**: `@solana/wallet-adapter-react` + `-react-ui`, Phantom
  and Solflare adapters. The app never requests, stores, or has access to a
  private key or seed phrase — the wallet adapter only ever asks the
  extension to sign.
- **Balances**: `getSolBalance` / `getSplTokenBalance` in `src/lib/solana.ts`
  read directly from RPC — never a client-trusted value.
- **Transfers**: `buildSolTransferTransaction` / `buildSplTransferTransaction`
  build an unsigned `Transaction`; the connected wallet signs it, the app
  sends it, and `verifyTransactionSignature` polls `getSignatureStatus`
  before anything is shown as completed in the UI.
- **Network**: Devnet by default (`VITE_SOLANA_NETWORK=devnet`). Devnet and
  Mainnet are never silently interchangeable — the USDC mint address differs
  per network (`getUsdcMint()` in `src/lib/solana.ts`), and the UI must show
  which network it's on.

## Jupiter — developers.jup.ag/docs

Used for the "pay with any supported token" flow and the standalone Swap
screen. `src/lib/jupiter.ts`:

1. `getQuote()` — `GET /v6/quote`, public, no key required for standard use.
2. `getSwapTransaction()` — `POST /v6/swap`, returns an unsigned, base64
   `VersionedTransaction` for the wallet to sign.

**A swap and a merchant payment are two separate transactions**, each
requiring its own wallet approval — the swap settles first, then the
merchant payment is built and sent. This is deliberate: Solana Pay doesn't
support atomically combining an arbitrary swap with a transfer to a third
party in one signature, so the UI must say "step 1 of 2: swap" / "step 2 of
2: pay merchant" rather than implying one approval does both.

## Solana Pay — docs.solanapay.com

`src/lib/solanaPay.ts` wraps `@solana/pay`:

- `buildPaymentRequestUrl()` — merchant side, builds the `solana:` URL encoded
  into a QR code (`qrcode.react`).
- `parsePaymentRequestUrl()` — customer side, parses a scanned QR string.
  Only direct transfer-request URLs are supported in this build (not the
  transaction-request variant) — an unsupported or malformed QR throws
  explicitly rather than falling back to a default payment.
- `buildMerchantPaymentTransaction()` — builds the unsigned payment
  transaction for the connected wallet to sign.
