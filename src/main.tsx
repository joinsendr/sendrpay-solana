import { Buffer } from 'buffer'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SolanaWalletProvider } from '@/components/providers/SolanaWalletProvider'
import './index.css'
import App from './App.tsx'

// @solana/web3.js and friends assume Node's Buffer global, which Vite
// doesn't provide in the browser.
globalThis.Buffer = Buffer

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SolanaWalletProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </SolanaWalletProvider>
    </QueryClientProvider>
  </StrictMode>,
)
