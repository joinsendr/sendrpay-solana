import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps): ReactElement {
  return (
    <div
      className={cn('rounded-[var(--radius-card)] bg-card text-black p-5', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function SurfaceCard({ className, children, ...props }: CardProps): ReactElement {
  return (
    <div
      className={cn('rounded-[var(--radius-card)] bg-surface text-white p-5', className)}
      {...props}
    >
      {children}
    </div>
  );
}
