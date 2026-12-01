import type { ReactElement } from 'react';

export function DemoBadge(): ReactElement {
  return (
    <span className="inline-flex items-center rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
      Demo data
    </span>
  );
}
