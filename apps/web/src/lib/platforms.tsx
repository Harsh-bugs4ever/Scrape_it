import type { ReactNode } from 'react';
import { AmazonLogo, FlipkartLogo } from '../components/ui/platform-logos';

export interface PlatformMeta {
  key: string;
  label: string;
  /** Country the listing was scraped from, when the platform is geo-specific. */
  region?: string;
  flag?: string;
  currency: string;
  /** Thin accent only — never used as a surface fill. */
  accent: string;
  logo: (props: { className?: string }) => ReactNode;
}

const AMAZON = 'var(--platform-amazon)';

export const PLATFORMS: Record<string, PlatformMeta> = {
  amazon: { key: 'amazon', label: 'Amazon', region: 'India', flag: '🇮🇳', currency: 'INR', accent: AMAZON, logo: AmazonLogo },
  amazon_us: { key: 'amazon_us', label: 'Amazon', region: 'United States', flag: '🇺🇸', currency: 'USD', accent: AMAZON, logo: AmazonLogo },
  amazon_uk: { key: 'amazon_uk', label: 'Amazon', region: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', accent: AMAZON, logo: AmazonLogo },
  amazon_de: { key: 'amazon_de', label: 'Amazon', region: 'Germany', flag: '🇩🇪', currency: 'EUR', accent: AMAZON, logo: AmazonLogo },
  amazon_ae: { key: 'amazon_ae', label: 'Amazon', region: 'UAE', flag: '🇦🇪', currency: 'AED', accent: AMAZON, logo: AmazonLogo },
  flipkart: { key: 'flipkart', label: 'Flipkart', region: 'India', flag: '🇮🇳', currency: 'INR', accent: 'var(--platform-flipkart)', logo: FlipkartLogo },
};

export function getPlatform(key: string): PlatformMeta {
  return (
    PLATFORMS[key?.toLowerCase()] ?? {
      key,
      label: key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown',
      currency: 'INR',
      accent: 'var(--text-muted)',
      logo: () => null,
    }
  );
}

/** True when the platform is not the home market. */
export function isInternational(key: string): boolean {
  return Boolean(key) && key !== 'amazon' && key !== 'flipkart';
}

const LOCALES: Record<string, string> = {
  INR: 'en-IN',
  USD: 'en-US',
  GBP: 'en-GB',
  EUR: 'de-DE',
  AED: 'en-AE',
};

/**
 * Formats in the currency's own locale, so ₹1,08,900 keeps Indian digit
 * grouping while 1.089,00 € keeps German. Falls back to a plain prefix if the
 * runtime lacks the locale data.
 */
export function formatPrice(price: number, currency = 'INR'): string {
  const code = currency || 'INR';
  try {
    return new Intl.NumberFormat(LOCALES[code] ?? 'en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${code} ${price.toLocaleString()}`;
  }
}
