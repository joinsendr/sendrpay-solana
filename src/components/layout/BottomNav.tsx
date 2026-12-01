import type { ReactElement } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, WalletMinimal, ArrowLeftRight, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/wallet', label: 'Wallet', icon: WalletMinimal },
  { to: '/send', label: 'Transfers', icon: ArrowLeftRight },
  { to: '/more', label: 'More', icon: Menu },
];

export function BottomNav(): ReactElement {
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-background">
      <div className="mx-auto max-w-md grid grid-cols-4">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-3 text-xs font-medium',
                isActive ? 'text-brand-primary' : 'text-white/50',
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
