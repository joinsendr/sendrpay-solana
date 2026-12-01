import type { ReactElement, ReactNode } from 'react';
import { BottomNav } from './BottomNav';

export function AppShell({ children }: { children: ReactNode }): ReactElement {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="mx-auto w-full max-w-md flex-1 flex flex-col pb-24">{children}</div>
      <BottomNav />
    </div>
  );
}
