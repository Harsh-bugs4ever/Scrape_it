import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { getScraperHealth } from '../services/api';
import './ActivityPage.css';

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

const statusColors: Record<string, string> = {
  completed: 'var(--color-success)',
  running: 'var(--color-accent)',
  degraded: 'var(--color-warning)',
  failed: 'var(--color-danger)',
  retrying: 'var(--color-warning)',
};

export default function ActivityPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['scraper-health'],
    queryFn: getScraperHealth,
    refetchInterval: 30000,
  });

  const scrapers = data?.scrapers || [];

  return (
    <motion.div className="activity-page" initial="initial" animate="animate">
      <div className="container container-narrow">
        <motion.div className="activity-header" variants={fadeUp}>
          <div>
            <h1 className="heading-2">Scraper Activity</h1>
            <p className="text-muted">Monitor Bright Data scraper health across all platforms.</p>
          </div>
          <button className="btn btn-secondary" onClick={() => refetch()}>
            Refresh
          </button>
        </motion.div>

        {isLoading && (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <div className="loading-spinner" />
            <p className="text-muted">Loading scraper status...</p>
          </div>
        )}

        {error && (
          <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
            <p style={{ color: 'var(--color-danger)', marginBottom: '12px' }}>
              Could not connect to the Price Comparison Service.
            </p>
            <p className="text-muted text-sm">Make sure the service is running on port 3002.</p>
          </div>
        )}

        {!isLoading && !error && scrapers.length === 0 && (
          <motion.div className="empty-state card" variants={fadeUp}>
            <div className="empty-icon">📡</div>
            <h3 className="heading-4">No scraper activity yet</h3>
            <p className="text-muted text-sm">
              Run a price comparison search to start collecting scraper health data.
            </p>
          </motion.div>
        )}

        {scrapers.length > 0 && (
          <motion.div className="scraper-list" initial="initial" animate="animate">
            {scrapers.map((scraper: {
              platform: string; status: string; collectorId: string;
              lastRunAt: string; failureCount: number; consecutiveFailures: number;
              validationErrors: string[];
            }) => (
              <motion.div key={scraper.platform} className="scraper-card card" variants={fadeUp}>
                <div className="scraper-header">
                  <div className="scraper-status-dot" style={{ background: statusColors[scraper.status] || 'var(--color-text-muted)' }} />
                  <span className="heading-4" style={{ textTransform: 'capitalize' }}>{scraper.platform}</span>
                  <span className={`badge ${scraper.status === 'completed' ? 'badge-success' : scraper.status === 'failed' ? 'badge-danger' : 'badge-warning'}`} style={{ marginLeft: 'auto' }}>
                    {scraper.status}
                  </span>
                </div>
                <div className="scraper-details">
                  <div className="scraper-detail">
                    <span className="text-xs text-muted">Last Run</span>
                    <span className="text-sm">{new Date(scraper.lastRunAt).toLocaleString()}</span>
                  </div>
                  <div className="scraper-detail">
                    <span className="text-xs text-muted">Failures</span>
                    <span className="text-sm">{scraper.failureCount}</span>
                  </div>
                  {scraper.validationErrors?.length > 0 && (
                    <div className="scraper-errors">
                      <span className="text-xs text-muted">Validation Errors:</span>
                      {scraper.validationErrors.map((e: string, i: number) => (
                        <span key={i} className="text-xs" style={{ color: 'var(--color-warning)' }}>{e}</span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
