import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './CompareResultsPage.css';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const stagger = { animate: { transition: { staggerChildren: 0.08 } } };

interface PlatformResult {
  platform: string;
  product: { canonicalName: string; price: number; currency: string; url: string; availability: boolean; imageUrl?: string; sellerName?: string } | null;
  status: string;
  errorMessage?: string;
  scrapedAt: string;
}

interface ComparisonData {
  comparisonId: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: PlatformResult[];
  bestOffer: { platform: string; product: { price: number; url: string; canonicalName: string }; reason: string } | null;
  status: string;
  createdAt: string;
}

const platformMeta: Record<string, { label: string; color: string; icon: string }> = {
  amazon: { label: 'Amazon', color: '#FF9900', icon: '📦' },
  flipkart: { label: 'Flipkart', color: '#2874F0', icon: '🛒' },
  myntra: { label: 'Myntra', color: '#FF3E6C', icon: '👗' },
};

function formatPrice(price: number, currency: string = 'INR'): string {
  if (currency === 'INR') return `₹${price.toLocaleString('en-IN')}`;
  return `$${price.toLocaleString()}`;
}

export default function CompareResultsPage() {
  const location = useLocation();
  const data = location.state?.result as ComparisonData | undefined;

  if (!data) {
    return (
      <div className="container container-narrow" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 className="heading-3">No comparison data found</h2>
        <p className="text-muted" style={{ margin: '12px 0 24px' }}>The comparison may have expired or the ID is invalid.</p>
        <Link to="/compare" className="btn btn-primary">New Search</Link>
      </div>
    );
  }

  return (
    <motion.div className="results-page" initial="initial" animate="animate" variants={stagger}>
      <div className="container">
        {/* Header */}
        <motion.div className="results-header" variants={fadeUp}>
          <Link to="/compare" className="back-link">← Back to search</Link>
          <h1 className="heading-2">{data.normalizedProduct || data.searchQuery}</h1>
          <p className="text-muted text-sm">
            Searched: "{data.searchQuery}" · {new Date(data.createdAt).toLocaleString()}
          </p>
        </motion.div>

        {/* Best Offer Banner */}
        {data.bestOffer && (
          <motion.div className="best-offer glass-card" variants={fadeUp}>
            <div className="best-offer-badge">
              <span className="badge badge-success">Best Price</span>
            </div>
            <div className="best-offer-content">
              <div>
                <p className="best-offer-platform">{platformMeta[data.bestOffer.platform]?.label || data.bestOffer.platform}</p>
                <p className="best-offer-price">{formatPrice(data.bestOffer.product.price)}</p>
              </div>
              <div className="best-offer-reason">
                <p className="text-sm">{data.bestOffer.reason}</p>
                <a href={data.bestOffer.product.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  View Deal →
                </a>
              </div>
            </div>
          </motion.div>
        )}

        {/* Platform Results */}
        <motion.div className="platform-grid" variants={stagger}>
          {data.platformResults.map((result) => {
            const meta = platformMeta[result.platform] || { label: result.platform, color: '#888', icon: '📋' };
            const isBest = data.bestOffer?.platform === result.platform;

            return (
              <motion.div
                key={result.platform}
                className={`platform-card card ${isBest ? 'platform-card-best' : ''}`}
                variants={fadeUp}
              >
                <div className="platform-card-header" style={{ borderColor: meta.color }}>
                  <span className="platform-icon">{meta.icon}</span>
                  <span className="platform-name">{meta.label}</span>
                  {isBest && <span className="badge badge-success" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>Lowest</span>}
                </div>

                {result.status === 'found' && result.product ? (
                  <div className="platform-card-body">
                    <p className="product-title text-sm">{result.product.canonicalName}</p>
                    <p className="product-price">{formatPrice(result.product.price, result.product.currency)}</p>
                    <div className="product-meta">
                      <span className={`badge ${result.product.availability ? 'badge-success' : 'badge-danger'}`}>
                        {result.product.availability ? 'Available' : 'Out of Stock'}
                      </span>
                      {result.product.sellerName && (
                        <span className="text-xs text-muted">Seller: {result.product.sellerName}</span>
                      )}
                    </div>
                    <a href={result.product.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ marginTop: '12px', width: '100%' }}>
                      View on {meta.label}
                    </a>
                  </div>
                ) : (
                  <div className="platform-card-body platform-card-empty">
                    <p className="text-muted text-sm">
                      {result.status === 'not_found' ? 'Product not found on this platform' :
                       result.status === 'error' ? result.errorMessage || 'Search failed' :
                       result.status === 'degraded' ? 'Scraper output degraded' :
                       'No data available'}
                    </p>
                    <span className={`badge ${result.status === 'not_found' ? 'badge-neutral' : 'badge-warning'}`}>
                      {result.status === 'not_found' ? 'Not Found' : result.status === 'degraded' ? 'Degraded' : 'Error'}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </motion.div>
  );
}
