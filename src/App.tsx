import { lazy, Suspense, type ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';

const Home = lazy(() => import('@/pages/Home'));
const Wallet = lazy(() => import('@/pages/Wallet'));
const SendMoney = lazy(() => import('@/pages/SendMoney'));
const ScanPay = lazy(() => import('@/pages/ScanPay'));
const Swap = lazy(() => import('@/pages/Swap'));
const Discover = lazy(() => import('@/pages/Discover'));
const TransactionHistory = lazy(() => import('@/pages/TransactionHistory'));
const More = lazy(() => import('@/pages/More'));

function PageFallback(): ReactElement {
  return <div className="flex-1 flex items-center justify-center text-white/40 text-sm">Loading…</div>;
}

function App(): ReactElement {
  return (
    <AppShell>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/send" element={<SendMoney />} />
          <Route path="/pay" element={<ScanPay />} />
          <Route path="/swap" element={<Swap />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/history" element={<TransactionHistory />} />
          <Route path="/more" element={<More />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

export default App;
