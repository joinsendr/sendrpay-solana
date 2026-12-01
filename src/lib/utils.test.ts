import { describe, expect, it } from 'vitest';
import { cn, formatUsd, formatPct, truncateAddress } from './utils';

describe('cn', () => {
  it('merges class names and resolves Tailwind conflicts', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('text-white', undefined, 'font-bold')).toBe('text-white font-bold');
  });
});

describe('formatUsd', () => {
  it('formats a number as USD currency', () => {
    expect(formatUsd(1234.5)).toBe('$1,234.50');
    expect(formatUsd(0)).toBe('$0.00');
  });
});

describe('formatPct', () => {
  it('prefixes positive values with + and leaves negatives alone', () => {
    expect(formatPct(2.5)).toBe('+2.50%');
    expect(formatPct(-1.2)).toBe('-1.20%');
    expect(formatPct(0)).toBe('0.00%');
  });
});

describe('truncateAddress', () => {
  it('shortens a long address to head...tail', () => {
    expect(truncateAddress('7xKXtg2CW3SmZ9bvz2U9yFN9k8uQ4y8sYm5qvQkqTmhX')).toBe('7xKX...TmhX');
  });

  it('leaves short strings unchanged', () => {
    expect(truncateAddress('abc')).toBe('abc');
  });
});
