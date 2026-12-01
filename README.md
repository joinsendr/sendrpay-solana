# SendrPay Solana

**Pay Like a Local. From Anywhere.**

Built for the **Superteam Earn x CoinGecko hackathon**.

> This is a standalone hackathon build. It reuses the SendrPay brand and
> product concepts but is a **separate codebase** from both the production
> [sendr.cash](https://sendr.cash) app and the earlier HackMeridian
> "SendrPay" (Stellar-based) prototype — neither is modified by this project.

## 1. Introduction

SendrPay Solana is a Solana-powered global payments app: send international
payments in USDC, pay merchants with a Solana Pay QR code, swap any supported
token via Jupiter even when a merchant wants a different one, and discover
and compare Solana ecosystem tokens with live CoinGecko market data — all
with the simplicity of a mainstream banking app, not a Web3 exchange.

## 2. Problem

Sending money internationally and spending crypto day-to-day both still
require too much blockchain literacy: picking the right token, understanding
swap slippage, trusting an unfamiliar wallet UI. Meanwhile, most "crypto
payment" apps look and feel like trading terminals, not something you'd hand
to a non-technical person.

## 3. Solution

SendrPay combines a Revolut-style banking interface with Solana's settlement
speed and Jupiter's liquidity aggregation, so a user can pay with whatever
token they're holding, let the app handle the swap, and see real, verified
on-chain confirmations the whole way — with CoinGecko market data informing
every price shown.

## 4. Architecture

```
┌──────────────────────────┐        ┌───────────────────────────┐
│  React frontend (Vite)    │  HTTP  │  Backend proxy (Express)   │
│  wallet adapter, Solana    │──────▶│  /api/coingecko/* only      │
│  web3.js, Jupiter, Solana  │        │  (hides the API key,        │
│  Pay — all called directly │        │   caches, Demo Mode)         │
└─────────────┬─────────────┘        └──────────┬───────────────┘
              │                                   │
              ▼                                   ▼
      Solana RPC + Jupiter                   CoinGecko API
```

See [docs/architecture.md](docs/architecture.md) for the full breakdown and
[docs/integrations.md](docs/integrations.md) for exactly which endpoint each
feature calls.

## 5. Features

- **Home dashboard** — Money/Crypto tabs, portfolio value, quick actions.
- **Wallet** — connect Phantom or Solflare, real SOL/USDC balances, copy
  address, transaction history linked to Solana Explorer.
- **Send Money** — multi-step international transfer: country → amount →
  asset → conversion breakdown → recipient → review → live on-chain status.
- **Scan & Pay** — camera QR scanning and generation using the real Solana
  Pay standard; pay with a different token than the merchant requested via a
  live Jupiter swap quote.
- **Swap** — Jupiter-quoted token swaps with route/fee/slippage detail.
- **Discover** — live Solana ecosystem token prices, search, and market data
  from CoinGecko.
- **Demo Mode** — every screen stays usable without a connected wallet or a
  CoinGecko key, with demo values clearly labelled and never mixed with real
  data. See "What's real vs. simulated" below.

## 6. CoinGecko integration

Core data provider, not a decorative widget — see
[docs/integrations.md](docs/integrations.md#coingecko--docscoingeckocom).
Popular Solana tokens, search, historical charts, and live simple-price
lookups for wallet valuation all go through CoinGecko, proxied by the
backend so the API key never reaches the browser. Attribution is shown on
every screen that displays CoinGecko data.

## 7. Solana integration

Wallet connection (Phantom/Solflare via the official wallet adapter, no
private keys ever touched), real balance reads, real SOL/SPL transfers, and
on-chain signature verification before anything is shown as "completed." See
[docs/integrations.md](docs/integrations.md#solana--solanadocscom).

## 8. Jupiter integration

Live `/v6/quote` and `/v6/swap` calls power both the standalone Swap screen
and the "pay with any token" flow inside Scan & Pay. See
[docs/integrations.md](docs/integrations.md#jupiter--developersjupagdocs).

## 9. Solana Pay integration

Real `solana:` payment-request URLs, generated and parsed with `@solana/pay`
— QR generation for merchants, camera-based QR scanning for customers. See
[docs/integrations.md](docs/integrations.md#solana-pay--docssolanapaycom).

## 10. What's real vs. simulated

| Flow | Status |
|---|---|
| Wallet connection, balances | **Real** — reads live from Solana RPC |
| SOL / USDC transfers | **Real, on-chain** (Devnet by default) |
| Solana Pay QR pay/receive | **Real** — real transfer, verified on-chain |
| Jupiter swap quotes | **Real** — live quotes from Jupiter's mainnet-liquidity API |
| Jupiter swap execution | **Real on mainnet only** — disabled on Devnet, since Jupiter has no Devnet liquidity to swap against |
| CoinGecko prices/market data | **Real**, with your Pro API key configured |
| International transfer's fiat payout (bank/UPI) | **Simulated / unavailable** — no licensed payout provider is connected. The on-chain leg is real; the "money arrives in a bank account" leg is explicitly labelled as a demo placeholder, never implied as done |
| Demo Mode balances/transactions/prices | **Simulated**, shown only when no wallet is connected or no API key is set, always labelled |

## 11. Setup

```bash
# Frontend
npm install
cp .env.example .env.local   # fill in VITE_* values if needed (devnet works out of the box)
npm run dev

# Backend (separate terminal)
cd backend
npm install
cp ../.env.example .env      # set COINGECKO_API_KEY at minimum
npm run dev
```

## 12. Environment variables

See [.env.example](.env.example) for the full, commented list. Frontend
(`VITE_*`) variables are bundled into the browser build — never put a secret
there. Backend variables live in `backend/.env`, which is gitignored.

The only required secret for real (non-Demo-Mode) CoinGecko data is
`COINGECKO_API_KEY` in `backend/.env`.

## 13. Development

- `npm run dev` / `npm run build` / `npm run test` / `npm run lint` — frontend
- `cd backend && npm run dev` / `npm run build` / `npm test` — backend
- Frontend talks to the backend at `VITE_BACKEND_API_URL` (default
  `http://localhost:4100`) for CoinGecko data only; everything else (Solana
  RPC, Jupiter) is called directly from the browser.

## 14. Demo instructions

1. Start both the frontend and backend (see Setup).
2. Open the app with no wallet connected — Home/Wallet/Discover all show
   clearly-labelled demo data immediately, no setup required.
3. Install [Phantom](https://phantom.app) or [Solflare](https://solflare.com),
   switch it to **Devnet**, and connect — balances become real.
4. Airdrop yourself Devnet SOL (e.g. `solana airdrop 1 <address> --url devnet`)
   to try a real Send Money transfer or Scan & Pay QR payment.
5. Try Swap and Discover with no wallet at all — both work against live
   Jupiter/CoinGecko data without needing funds.

## 15. Hackathon-specific features (built from December 1, 2026)

Everything in this repository was built fresh starting December 1, 2026 for
this hackathon — see [docs/hackathon-build.md](docs/hackathon-build.md) for
the build log and [CHANGELOG.md](CHANGELOG.md) for the itemized history.
Nothing here was carried over from the production sendr.cash codebase or the
Stellar-based prototype; only the brand name, tagline, and visual identity
are shared by design.

## License

MIT — see [LICENSE](LICENSE).
