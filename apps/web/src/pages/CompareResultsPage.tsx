import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageSearch } from 'lucide-react';
import {
  BestOfferCard,
  PlatformResultCard,
  type BestOffer,
  type PlatformResult,
} from '../components/compare/ResultCards';
import { EmptyState, fadeUp, PageHeader, PageShell, Stat, stagger } from '../components/ui/kit';
import { formatPrice } from '../lib/platforms';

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
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state?.result as ComparisonData | undefined;

  if (!data) {
    return (
      <PageShell narrow>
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
  const prices = found.map((r) => r.product!.price);
  const highest = prices.length > 1 ? Math.max(...prices) : undefined;
  const savings = data.bestOffer && highest ? highest - data.bestOffer.product.price : undefined;
  const currency = data.bestOffer?.product.currency ?? found[0]?.product?.currency ?? 'INR';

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
          <Stat label="Platforms checked" value={data.platformResults.length} />
          <Stat label="Matches found" value={found.length} />
          <Stat
            label="Price spread"
            value={prices.length > 1 ? formatPrice(highest! - Math.min(...prices), currency) : '—'}
          />
        </motion.div>

        <section className="stack-4">
          <motion.h2 className="caption" variants={fadeUp}>
            All platform results
          </motion.h2>
          <motion.div className="platform-grid" variants={stagger}>
            {data.platformResults.map((result) => (
              <PlatformResultCard
                key={result.platform}
                result={result}
                isBest={data.bestOffer?.platform === result.platform}
              />
            ))}
          </motion.div>
        </section>
      </div>
    </PageShell>
  );
}
