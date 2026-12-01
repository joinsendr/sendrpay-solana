export interface Corridor {
  countryCode: string;
  countryName: string;
  currency: string;
  flag: string;
  illustrativeRate: number; // 1 USD -> this many units of `currency`. Illustrative only.
}

export const CORRIDORS: Corridor[] = [
  { countryCode: 'IN', countryName: 'India', currency: 'INR', flag: '🇮🇳', illustrativeRate: 84.3 },
  { countryCode: 'NG', countryName: 'Nigeria', currency: 'NGN', flag: '🇳🇬', illustrativeRate: 1540 },
  { countryCode: 'PH', countryName: 'Philippines', currency: 'PHP', flag: '🇵🇭', illustrativeRate: 58.1 },
  { countryCode: 'MX', countryName: 'Mexico', currency: 'MXN', flag: '🇲🇽', illustrativeRate: 17.4 },
];
