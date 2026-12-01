# Hackathon Build Log

> Purpose: Track what was built for Superteam Earn x CoinGecko, and when.
> Scope: Everything in this repo.
> Status: In progress.
> Last Updated: 2026-12-01

This repo was started fresh on **December 1, 2026** for the Superteam Earn x
CoinGecko hackathon. It reuses the SendrPay brand and product concepts but
is a separate codebase from both the production sendr.cash app and the
earlier HackMeridian "SendrPay" (Stellar-based) prototype — neither of those
is modified by this project.

## Phase 1 — Project setup

- Scaffolded with `npm create vite@latest . -- --template react-ts`.
- Pinned `typescript` to `^5.7.3` (the scaffold's default 7.x beta conflicts
  with current `@solana/*` packages' peer ranges).
- Tailwind CSS v4 via `@tailwindcss/vite` (CSS-first config, no
  `tailwind.config.js` needed — theme tokens live in `src/index.css`).
- Brand palette and Plus Jakarta Sans wired up per the design system brief.
- Backend proxy scaffolded separately (`backend/`, Express + TypeScript),
  with a CoinGecko client, an in-memory cache with stale-on-error fallback,
  and a labelled Demo Mode fixture set — covered by its own Vitest suite
  from the start.
- **Dependency note**: `@solana/wallet-adapter-wallets` (the all-wallets
  meta-package) pulls in an extremely large and slow-to-resolve dependency
  tree. This build uses only `@solana/wallet-adapter-base/-react/-react-ui`
  plus the specific Phantom and Solflare adapters instead.

## Phase 2 — UI + real integrations

Built together rather than strictly sequentially, since most screens are
thin wrappers around one real integration each:

- Home, Wallet, Send Money, Scan & Pay, Swap, Discover, Transaction History,
  More — see `src/pages/`.
- Wallet connection, balances, transfers, and on-chain verification
  (`src/lib/solana.ts`), Solana Pay (`src/lib/solanaPay.ts`), Jupiter
  (`src/lib/jupiter.ts`), CoinGecko (`src/lib/coingeckoApi.ts` → backend).

**Dependency notes worth knowing if you touch this further:**

- `@solana/pay` has an unreleased-feeling `1.x` line built against the new
  `@solana/kit` (functional, `Address`-based) API, which is incompatible
  with the classic `@solana/web3.js` v1 class-based API
  (`Connection`/`PublicKey`/`Transaction`) that every wallet adapter and
  `@solana/spl-token` still use. This project pins `@solana/pay@0.2.6`, the
  last version built against classic `@solana/web3.js@^1.x`.
- Similarly, don't let `@solana/web3.js` float to its `3.x` line — it's a
  different (kit-based) API. Pin `^1.99.0`.
- `bignumber.js` must dedupe to one version across the tree (`@solana/pay`
  and this project both depend on it) — two separate installed copies produce
  a nominal-type mismatch TypeScript error (`_isBigNumber` private property).
- Installing `@solana/wallet-adapter-wallets` (the all-wallets meta-package)
  makes `npm install`'s dependency resolution extremely slow. This project
  installs only `@solana/wallet-adapter-base/-react/-react-ui` plus the
  specific Phantom and Solflare adapters — both wallets also support the
  Wallet Standard, so most other current wallets are auto-detected without
  needing an explicit adapter package at all.
- Resolving the Solana/wallet-adapter dependency tree with npm's default
  (strict) peer-dependency algorithm can take many minutes or effectively
  hang; `--legacy-peer-deps` resolves the same tree in seconds.
- `@solana/web3.js` assumes Node's `Buffer` global, which Vite doesn't
  provide in the browser — polyfilled in `src/main.tsx` via the `buffer`
  package, with the ambient type declared in `src/types/global.d.ts` (needed
  because `tsconfig.app.json`'s `"types"` is scoped to `vite/client` only, so
  `@types/node`'s global `Buffer` declaration isn't picked up automatically).
- React 19's types no longer populate the global `JSX` namespace the way
  earlier versions did — components are typed with `ReactElement` (imported
  from `'react'`) rather than the bare `JSX.Element` return type.

## Phase 3 onward

See the rest of this file's history (and `CHANGELOG.md`) as the build
progresses through further testing and hackathon preparation.
