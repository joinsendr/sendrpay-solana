# Changelog

All notable changes to SendrPay Solana are documented in this file.

## [Unreleased]

### Added
- Initial project scaffold: Vite + React 19 + TypeScript frontend (Tailwind v4, React Router, TanStack Query), Express + TypeScript backend proxy.
- Backend CoinGecko proxy (`/api/coingecko/*`) with in-memory caching, stale-on-error fallback, and a clearly-labelled Demo Mode fixture set for when no API key is configured. Wired to a real CoinGecko Pro API key.
- Backend test suite (Vitest + Supertest) covering the health check, demo-mode market data, validation errors, and the 404 error envelope.
- Solana wallet connection (Phantom, Solflare) via `@solana/wallet-adapter-react`; real SOL/USDC balance reads and transfer-transaction builders in `src/lib/solana.ts`; on-chain signature verification before anything is shown as completed.
- Solana Pay integration (`src/lib/solanaPay.ts`): QR generation for merchants, camera-based QR scanning and parsing for customers (`src/hooks/useQrScanner.ts`), real on-chain payment execution.
- Jupiter v6 quote + swap integration (`src/lib/jupiter.ts`) powering the Swap screen; swap execution is enabled on mainnet only (Jupiter has no Devnet liquidity), with quotes always live.
- Home, Wallet, Send Money (multi-step international transfer), Scan & Pay, Swap, Discover (CoinGecko token search/markets), Transaction History, and More pages, all route-level code-split with `React.lazy`.
- Frontend unit tests (Vitest) for `src/lib/utils.ts` and `src/lib/solana.ts`.
- `docs/architecture.md`, `docs/integrations.md`, `docs/hackathon-build.md`.
