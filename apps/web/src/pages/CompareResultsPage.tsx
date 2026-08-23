import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PackageSearch } from 'lucide-react';
import {
  BestOfferCard,
  PlatformResultCard,
  ResultsSkeleton,
  type BestOffer,
  type PlatformResult,
} from '../components/compare/ResultCards';
import {
  describeError,
  EmptyState,
  ErrorState,
  fadeUp,
  PageHeader,
  PageShell,
  Stat,
  stagger,
} from '../components/ui/kit';
import { getComparison } from '../services/api';
import { formatPrice, isInternational } from '../lib/platforms';

interface ComparisonData {
  comparisonId: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: PlatformResult[];
  bestOffer: BestOffer | null;
  status: string;
  createdAt: string;
}

export default function CompareResultsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const fromState = location.state?.result as ComparisonData | undefined;

  /* Results used to die on refresh — the page read location.state only, so a
     reload or a link opened in a new tab showed "no data". The id is right
     there in the URL, so fall back to fetching it. */
  const { data, isLoading, error, refetch } = useQuery<ComparisonData>({
    queryKey: ['comparison', id],
    queryFn: () => getComparison(id!),
    enabled: Boolean(id) && !fromState,
    initialData: fromState,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <PageShell>
        <div className="stack-8">
          <PageHeader backTo="/compare" backLabel="New search" title="Loading comparison…" />
          <ResultsSkeleton />
        </div>
      </PageShell>
    );
  }

  if (error) {
    const { message, detail } = describeError(error);
    return (
      <PageShell>
        <ErrorState
          title="Could not load this comparison"
          description={message}
          detail={detail}
          onRetry={() => refetch()}
          secondaryAction={
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/compare')}>
              New search
            </button>
          }
        />
      </PageShell>
    );
  }

  if (!data) {
    return (
      <PageShell>
        <EmptyState
          icon={<PackageSearch size={22} />}
          title="No comparison to show"
          description="This comparison has expired or the link is no longer valid. Run a fresh search to see live prices."
          action={
            <button type="button" className="btn btn-primary" onClick={() => navigate('/compare')}>
              New search
            </button>
          }
        />
      </PageShell>
    );
  }

  const found = data.platformResults.filter((r) => r.status === 'found' && r.product);

  /* Home-market and international results are kept apart on purpose: prices
     are never currency-converted, so a delta or a "cheapest" claim is only
     meaningful inside a single currency. */
  const homeResults = data.platformResults.filter((r) => !isInternational(r.platform));
  const intlResults = data.platformResults.filter((r) => isInternational(r.platform));

  const homePrices = homeResults.filter((r) => r.product).map((r) => r.product!.price);
  const lowest = homePrices.length ? Math.min(...homePrices) : undefined;
  const highest = homePrices.length > 1 ? Math.max(...homePrices) : undefined;
  const savings = data.bestOffer && highest ? highest - data.bestOffer.product.price : undefined;
  const currency = data.bestOffer?.product.currency ?? 'INR';

  return (
    <PageShell>
      <div className="stack-8">
        <PageHeader
          backTo="/compare"
          backLabel="New search"
          title={data.normalizedProduct || data.searchQuery}
          meta={`Searched "${data.searchQuery}" · ${new Date(data.createdAt).toLocaleString()}`}
        />

        {data.bestOffer && <BestOfferCard offer={data.bestOffer} savings={savings} />}

        <motion.div className="summary-strip" variants={fadeUp}>
          <Stat label="Countries checked" value={data.platformResults.length} />
          <Stat label="Matches found" value={found.length} />
          <Stat
            label="India price spread"
            value={highest && lowest ? formatPrice(highest - lowest, currency) : '—'}
          />
        </motion.div>

        {homeResults.length > 0 && (
          <section className="stack-4">
            <motion.h2 className="caption" variants={fadeUp}>
              India
            </motion.h2>
            <motion.div className="platform-grid" variants={stagger}>
              {homeResults.map((result) => {
                const isBest = data.bestOffer?.platform === result.platform;
                const delta =
                  !isBest && result.product && lowest ? result.product.price - lowest : undefined;
                return (
                  <PlatformResultCard
                    key={result.platform}
                    result={result}
                    isBest={isBest}
                    delta={delta}
                  />
                );
              })}
            </motion.div>
          </section>
        )}

        {intlResults.length > 0 && (
          <section className="stack-4">
            <motion.div className="stack-2" variants={fadeUp}>
              <h2 className="caption">International storefronts</h2>
              <p className="text-xs text-dim">
                Scraped live through a residential exit node in each country. Shown in local
                currency and deliberately not converted — no exchange rate is applied, so these
                are never ranked against the Indian price.
              </p>
            </motion.div>
            <motion.div className="platform-grid" variants={stagger}>
              {intlResults.map((result) => (
                <PlatformResultCard key={result.platform} result={result} isBest={false} />
              ))}
            </motion.div>
          </section>
        )}
      </div>
    </PageShell>
  );
}
