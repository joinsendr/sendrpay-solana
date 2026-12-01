# Architecture

> Purpose: Explain how SendrPay Solana's pieces fit together.
> Scope: Frontend (`src/`), backend proxy (`backend/`).
> Status: Hackathon build-in-progress.
> Last Updated: 2026-12-01

## Overview

```
┌──────────────────────────┐        ┌───────────────────────────┐
│  React frontend (Vite)    │        │  Backend proxy (Express)   │
│  src/                      │  HTTP  │  backend/src/               │
│  - Wallet adapter (Phantom)│──────▶│  - /api/coingecko/*          │
│  - Solana web3.js calls    │        │    (caches + hides API key) │
│  - Jupiter quote/swap      │        │  - /api/health               │
│  - Solana Pay QR           │        └──────────┬───────────────┘
└─────────────┬─────────────┘                    │
              │ direct, no backend hop             │ HTTP
              ▼                                    ▼
    ┌──────────────────┐                  ┌──────────────────┐
    │ Solana RPC         │                  │ CoinGecko API      │
    │ (devnet by default)│                  │ api.coingecko.com   │
    └──────────────────┘                  └──────────────────┘
              ▲
              │ direct, no backend hop (public endpoints, no secret key)
    ┌──────────────────┐
    │ Jupiter v6 quote/   │
    │ swap API            │
    └──────────────────┘
```

## Why CoinGecko goes through a backend, and Jupiter/Solana don't

- **CoinGecko** requires an API key for anything beyond the free public tier,
  and that key must never ship in a browser bundle. The backend
  (`backend/src/routes/coingecko.routes.ts`) injects the key server-side,
  caches responses in memory (`backend/src/services/cache.ts`) to stay
  within rate limits, and serves clearly-labelled Demo Mode fixtures
  (`backend/src/services/demoFixtures.ts`) when no key is configured.
- **Solana RPC** and **Jupiter's quote/swap API** are called directly from
  the browser. Neither requires a secret — Solana RPC is public (or your own
  node), and Jupiter's `/quote` and `/swap` endpoints don't need
  authentication for standard usage. Proxying them would add latency with
  no security benefit.

## Frontend structure

```
src/
  components/
    layout/     # BottomNav, PageHeader, shells
    ui/         # small reusable primitives (Button, Card, Tabs, ...)
  hooks/        # useWalletBalances, useTokenPrices, etc.
  lib/          # solana.ts, solanaPay.ts, jupiter.ts, coingeckoApi.ts
  pages/        # one file per route (Home, Wallet, SendMoney, ScanPay, Swap, Discover)
  types/        # shared TS types
```

## Backend structure

```
backend/src/
  routes/       # coingecko.routes.ts
  services/     # coingecko.ts (CoinGecko client), cache.ts, demoFixtures.ts
  app.ts        # Express app (exported for tests, no listen())
  server.ts     # entrypoint — imports app, calls listen()
```

## Demo Mode

Demo Mode is not a separate build — it's what every data-fetching function
falls back to automatically when its required credential (currently just
`COINGECKO_API_KEY`) is missing, or when a connected wallet has no balance to
show. Every demo value carries `isDemo: true` end-to-end (backend response →
frontend state) so the UI can label it, per the master build prompt's Demo
Mode requirement. Demo data is never merged with live wallet or price data.
