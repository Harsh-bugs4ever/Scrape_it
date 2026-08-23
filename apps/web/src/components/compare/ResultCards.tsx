import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, ImageOff, Trophy } from 'lucide-react';
import LiquidGlassCard from '../ui/LiquidGlassCard';
import { EASE, fadeUp, PlatformMark, Tooltip } from '../ui/kit';
import { formatPrice, getPlatform } from '../../lib/platforms';
import './compare.css';

export interface ComparedProduct {
  canonicalName: string;
  price: number;
  currency?: string;
  url: string;
  availability?: boolean;
  imageUrl?: string;
  sellerName?: string;
  matchConfidence?: number;
}

export interface PlatformResult {
  platform: string;
  product: ComparedProduct | null;
  status: string;
  errorMessage?: string;
  scrapedAt?: string;
}

export interface BestOffer {
  platform: string;
  product: ComparedProduct;
  reason: string;
}

/* ── Count-up ────────────────────────────────────────────────
   The one meaningful animation on this screen. Digits are mono
   + tabular so the number never reflows while it climbs. */
function CountUpPrice({
  value,
  currency,
  className,
}: {
  value: number;
  currency?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.8,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduced]);

  return <span className={className}>{formatPrice(display, currency)}</span>;
}

/* ── Product thumbnail ───────────────────────────────────────
   The API carries imageUrl and the old UI threw it away. Falls
   back to a monogram tile when absent or when the image 404s. */
function ProductThumb({
  src,
  name,
  size = 'lg',
}: {
  src?: string;
  name: string;
  size?: 'sm' | 'lg';
}) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <div className={`thumb thumb--${size}`}>
      {showImage ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="thumb__monogram" aria-hidden>
          {name?.trim()?.charAt(0)?.toUpperCase() || <ImageOff size={18} />}
        </span>
      )}
    </div>
  );
}

/* ── Best offer — the verdict ────────────────────────────────
   The only Tier-3 surface on the page. Everything else is
   deliberately quieter so this reads first. */
export function BestOfferCard({ offer, savings }: { offer: BestOffer; savings?: number }) {
  return (
    <motion.div variants={fadeUp}>
      <LiquidGlassCard
        blurIntensity="xl"
        shadowIntensity="md"
        glowIntensity="md"
        borderRadius="24px"
        distort={false}
        className="best-offer"
      >
        <div className="best-offer__inner">
          <ProductThumb src={offer.product.imageUrl} name={offer.product.canonicalName} />

          <div className="best-offer__main">
            <span className="best-offer__label">
              <Trophy size={13} strokeWidth={2.5} />
              Best economical price
            </span>

            <p className="best-offer__product">{offer.product.canonicalName}</p>

            <div className="best-offer__price-row">
              <CountUpPrice
                value={offer.product.price}
                currency={offer.product.currency}
                className="best-offer__price numeral"
              />
              {typeof savings === 'number' && savings > 0 && (
                <span className="best-offer__savings numeral">
                  −{formatPrice(savings, offer.product.currency)}
                </span>
              )}
            </div>

            <div className="best-offer__facts">
              <PlatformMark platform={offer.platform} />
              {offer.product.sellerName && (
                <span className="text-xs text-dim">{offer.product.sellerName}</span>
              )}
              <span
                className={`badge ${offer.product.availability === false ? 'badge-danger' : 'badge-success'}`}
              >
                {offer.product.availability === false ? 'Out of stock' : 'In stock'}
              </span>
            </div>

            <p className="best-offer__reason">{offer.reason}</p>
          </div>

          <div className="best-offer__aside">
            <a
              className="btn btn-primary btn-lg"
              href={offer.product.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View deal
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
}

/* ── Platform result — subordinate by design ─────────────── */
export function PlatformResultCard({
  result,
  isBest,
  delta,
}: {
  result: PlatformResult;
  isBest: boolean;
  delta?: number;
}) {
  const meta = getPlatform(result.platform);
  const product = result.product;

  const statusCopy: Record<string, string> = {
    not_found: `Not listed on ${meta.label}`,
    error: result.errorMessage || 'The scraper could not complete this search.',
    degraded: 'Partial data returned — this result may be incomplete.',
  };

  return (
    <motion.div variants={fadeUp} style={{ display: 'flex' }}>
      <LiquidGlassCard
        blurIntensity="lg"
        shadowIntensity="sm"
        glowIntensity="sm"
        borderRadius="16px"
        distort={false}
        interactive
        className={`result-card${isBest ? ' result-card--best' : ''}`}
        style={{
          ['--platform-accent' as string]: meta.accent,
          width: '100%',
          opacity: isBest ? 1 : 0.82,
        }}
      >
        <div className="result-card__body">
          <div className="result-card__head">
            <PlatformMark platform={result.platform} />
            {isBest && <span className="badge badge-info">Lowest</span>}
          </div>

          {result.status === 'found' && product ? (
            <>
              <div className="result-card__row">
                <ProductThumb src={product.imageUrl} name={product.canonicalName} size="sm" />
                <p className="result-card__title">{product.canonicalName}</p>
              </div>

              <div className="result-card__price-row">
                <span className="result-card__price numeral">
                  {formatPrice(product.price, product.currency)}
                </span>
                {typeof delta === 'number' && delta > 0 && (
                  <span className="result-card__delta numeral">
                    +{formatPrice(delta, product.currency)}
                  </span>
                )}
              </div>

              <div className="result-card__meta">
                <span
                  className={`badge ${product.availability === false ? 'badge-danger' : 'badge-neutral'}`}
                >
                  {product.availability === false ? 'Out of stock' : 'In stock'}
                </span>
                {typeof product.matchConfidence === 'number' && (
                  <Tooltip content="How closely this listing matches the product you searched for.">
                    <span className="confidence text-xs text-dim">
                      <span className="confidence__track" aria-hidden>
                        <span
                          className="confidence__fill"
                          style={{ width: `${Math.round(product.matchConfidence * 100)}%` }}
                        />
                      </span>
                      <span className="numeral">{Math.round(product.matchConfidence * 100)}%</span>
                    </span>
                  </Tooltip>
                )}
              </div>

              <a
                className="btn btn-secondary btn-sm btn-block result-card__foot"
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on {meta.label}
                <ExternalLink size={13} />
              </a>
            </>
          ) : (
            <div className="result-card__empty">
              <p>{statusCopy[result.status] || 'No data available for this platform.'}</p>
              <span
                className={`badge ${result.status === 'not_found' ? 'badge-neutral' : 'badge-warning'}`}
              >
                {result.status === 'not_found'
                  ? 'Not found'
                  : result.status === 'degraded'
                    ? 'Degraded'
                    : 'Error'}
              </span>
            </div>
          )}
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
}

/* ── Skeleton for the fetch-by-id path ──────────────────── */
export function ResultsSkeleton() {
  return (
    <div className="stack-8" aria-hidden>
      <LiquidGlassCard blurIntensity="xl" borderRadius="24px" distort={false} glowIntensity="md">
        <div className="best-offer__inner">
          <span className="skeleton thumb thumb--lg" />
          <div className="stack-4 grow">
            <span className="skeleton" style={{ width: 150, height: 14 }} />
            <span className="skeleton" style={{ width: '70%', height: 16 }} />
            <span className="skeleton" style={{ width: 240, height: 44 }} />
            <span className="skeleton" style={{ width: '50%', height: 12 }} />
          </div>
        </div>
      </LiquidGlassCard>

      <div className="platform-grid">
        {[0, 1].map((i) => (
          <LiquidGlassCard key={i} blurIntensity="lg" borderRadius="16px" distort={false}>
            <div className="result-card__body">
              <span className="skeleton" style={{ width: 110, height: 32 }} />
              <span className="skeleton" style={{ width: '100%', height: 12 }} />
              <span className="skeleton" style={{ width: 130, height: 26 }} />
              <span className="skeleton" style={{ width: '100%', height: 36 }} />
            </div>
          </LiquidGlassCard>
        ))}
      </div>
    </div>
  );
}
