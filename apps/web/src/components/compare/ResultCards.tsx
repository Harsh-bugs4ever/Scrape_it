import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Trophy } from 'lucide-react';
import { fadeUp, PlatformMark, Tooltip } from '../ui/kit';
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

/* ── Best offer ─────────────────────────────────────────────
   The strongest element on the page: largest numeral, the only
   primary-tinted surface, the only glow. Everything else stays
   quieter so this reads first. */
export function BestOfferCard({ offer, savings }: { offer: BestOffer; savings?: number }) {
  return (
    <motion.section className="best-offer" variants={fadeUp} aria-labelledby="best-offer-heading">
      <div className="best-offer__inner">
        <div>
          <span className="best-offer__label" id="best-offer-heading">
            <Trophy size={13} strokeWidth={2.5} />
            Best economical price
          </span>

          <div className="row" style={{ marginTop: 'var(--space-4)' }}>
            <PlatformMark platform={offer.platform} />
          </div>

          <p className="best-offer__price numeral">
            {formatPrice(offer.product.price, offer.product.currency)}
          </p>

          <p className="best-offer__product">{offer.product.canonicalName}</p>
          <p className="best-offer__reason">{offer.reason}</p>
        </div>

        <div className="best-offer__aside">
          {typeof savings === 'number' && savings > 0 && (
            <p className="best-offer__savings numeral">
              Saves {formatPrice(savings, offer.product.currency)} vs. the highest listing
            </p>
          )}
          <a
            className="btn btn-primary btn-lg"
            href={offer.product.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View deal on {getPlatform(offer.platform).label}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </motion.section>
  );
}

/* ── Platform result card ───────────────────────────────── */
export function PlatformResultCard({
  result,
  isBest,
}: {
  result: PlatformResult;
  isBest: boolean;
}) {
  const meta = getPlatform(result.platform);
  const product = result.product;

  const statusCopy: Record<string, string> = {
    not_found: 'No matching product found on this platform.',
    error: result.errorMessage || 'The scraper could not complete this search.',
    degraded: 'Partial data returned — results may be incomplete.',
  };

  return (
    <motion.article
      className={`card card-interactive result-card${isBest ? ' result-card--best' : ''}`}
      variants={fadeUp}
      style={{ ['--platform-accent' as string]: meta.accent }}
    >
      <div className="result-card__head">
        <PlatformMark platform={result.platform} />
        {isBest && <span className="badge badge-info">Lowest</span>}
      </div>

      {result.status === 'found' && product ? (
        <>
          <p className="result-card__title">{product.canonicalName}</p>
          <p className="result-card__price numeral">
            {formatPrice(product.price, product.currency)}
          </p>

          <div className="result-card__meta">
            <span className={`badge ${product.availability === false ? 'badge-danger' : 'badge-success'}`}>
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
                  {Math.round(product.matchConfidence * 100)}% match
                </span>
              </Tooltip>
            )}
          </div>

          {product.sellerName && (
            <p className="text-xs text-dim">Sold by {product.sellerName}</p>
          )}

          <div className="result-card__foot">
            <a
              className="btn btn-secondary btn-sm btn-block"
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on {meta.label}
              <ExternalLink size={13} />
            </a>
          </div>
        </>
      ) : (
        <div className="result-card__empty">
          <p>{statusCopy[result.status] || 'No data available for this platform.'}</p>
          <span className={`badge ${result.status === 'not_found' ? 'badge-neutral' : 'badge-warning'}`}>
            {result.status === 'not_found'
              ? 'Not found'
              : result.status === 'degraded'
                ? 'Degraded'
                : 'Error'}
          </span>
        </div>
      )}
    </motion.article>
  );
}

/* ── Loading placeholder that matches the real card ─────── */
export function ResultCardSkeleton() {
  return (
    <div className="card result-card" aria-hidden>
      <div className="result-card__head">
        <div className="row">
          <span className="skeleton" style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)' }} />
          <span className="skeleton" style={{ width: 80, height: 14 }} />
        </div>
      </div>
      <span className="skeleton" style={{ width: '100%', height: 12 }} />
      <span className="skeleton" style={{ width: '70%', height: 12 }} />
      <span className="skeleton" style={{ width: 140, height: 28 }} />
      <span className="skeleton" style={{ width: '100%', height: 36, borderRadius: 'var(--radius-sm)' }} />
    </div>
  );
}
