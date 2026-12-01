// @solana/web3.js assumes Node's Buffer global; we polyfill it in main.tsx.
// "types" in tsconfig.app.json is scoped to vite/client only, so @types/node's
// ambient Buffer declaration isn't picked up automatically — declare it here.
export {};

declare global {
  // eslint-disable-next-line no-var
  var Buffer: typeof import('buffer').Buffer;
}
