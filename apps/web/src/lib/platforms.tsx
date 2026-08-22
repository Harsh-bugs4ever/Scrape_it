import type { ReactNode } from 'react';
import { AmazonLogo, FlipkartLogo, MyntraLogo } from '../components/ui/platform-logos';

export interface PlatformMeta {
  key: string;
  label: string;
  /** Thin accent only — never used as a surface fill. */
  accent: string;
  logo: (props: { className?: string }) => ReactNode;
}

export const PLATFORMS: Record<string, PlatformMeta> = {
  amazon: { key: 'amazon', label: 'Amazon', accent: 'var(--platform-amazon)', logo: AmazonLogo },
  flipkart: { key: 'flipkart', label: 'Flipkart', accent: 'var(--platform-flipkart)', logo: FlipkartLogo },
  myntra: { key: 'myntra', label: 'Myntra', accent: 'var(--platform-myntra)', logo: MyntraLogo },
};

export function getPlatform(key: string): PlatformMeta {
  return (
    PLATFORMS[key?.toLowerCase()] ?? {
      key,
      label: key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown',
      accent: 'var(--text-muted)',
      logo: () => null,
    }
  );
}

export function formatPrice(price: number, currency = 'INR'): string {
  if (currency === 'INR') return `₹${price.toLocaleString('en-IN')}`;
  if (currency === 'USD') return `$${price.toLocaleString('en-US')}`;
  return `${currency} ${price.toLocaleString()}`;
}
