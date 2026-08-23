import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Activity, RefreshCw, Radar } from 'lucide-react';
import { getScraperHealth } from '../services/api';
import {
  describeError,
  EmptyState,
  ErrorState,
  fadeUp,
  PageHeader,
  PageShell,
  PlatformMark,
  Stat,
  stagger,
} from '../components/ui/kit';
import './ActivityPage.css';

interface Scraper {
  platform: string;
  status: string;
  collectorId: string;
  lastRunAt: string;
  failureCount: number;
  consecutiveFailures: number;
  validationErrors: string[];
}

const STATUS_TONE: Record<string, { badge: string; dot: string }> = {
  completed: { badge: 'badge-success', dot: 'var(--success)' },
  running: { badge: 'badge-info', dot: 'var(--primary)' },
  retrying: { badge: 'badge-warning', dot: 'var(--warning)' },
  degraded: { badge: 'badge-warning', dot: 'var(--warning)' },
  failed: { badge: 'badge-danger', dot: 'var(--danger)' },
};

export default function ActivityPage() {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['scraper-health'],
    queryFn: getScraperHealth,
    refetchInterval: 30000,
  });

  const scrapers: Scraper[] = data?.scrapers ?? [];

  return (
    <PageShell narrow>
      <div className="stack-8">
        <PageHeader
          eyebrow="Live telemetry"
          eyebrowIcon={<Activity size={12} strokeWidth={2.6} />}
          title="Scraper activity"
          subtitle="Health of every Bright Data collector behind the comparison engine, refreshed every 30 seconds."
          actions={
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => refetch()}>
              <RefreshCw size={13} className={isFetching ? 'spin' : undefined} />
              Refresh
            </button>
          }
        />

        {isLoading && (
          <div className="stack-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="card stack-4">
                <span className="skeleton" style={{ width: 160, height: 18 }} />
                <span className="skeleton" style={{ width: '100%', height: 44 }} />
              </div>
            ))}
          </div>
        )}

        {error && (
          <ErrorState
            title="Telemetry unavailable"
            description="The price comparison service on port 3002 is not answering. Start it with npm run dev:price, then retry."
            detail={describeError(error).detail}
            tone="warning"
            onRetry={() => refetch()}
            retryLabel="Retry"
          />
        )}

        {!isLoading && !error && scrapers.length === 0 && (
          <EmptyState
            icon={<Radar size={22} />}
            title="No scraper activity yet"
            description="Run a price comparison and collector health data will start streaming in here."
          />
        )}

        {scrapers.length > 0 && (
          <motion.div className="scraper-list" variants={stagger}>
            {scrapers.map((scraper) => {
              const tone = STATUS_TONE[scraper.status] ?? { badge: 'badge-neutral', dot: 'var(--text-muted)' };
              return (
                <motion.article
                  key={scraper.platform}
                  className="scraper-card"
                  variants={fadeUp}
                >
                  <div className="scraper-card__head">
                    <span
                      className={`scraper-card__dot${scraper.status === 'running' ? ' scraper-card__dot--live' : ''}`}
                      style={{ background: tone.dot, color: tone.dot }}
                      aria-hidden
                    />
                    <PlatformMark platform={scraper.platform} />
                    <span className={`badge ${tone.badge}`}>{scraper.status}</span>
                  </div>

                  <div className="scraper-card__stats">
                    <Stat label="Last run" value={new Date(scraper.lastRunAt).toLocaleTimeString()} />
                    <Stat label="Total failures" value={scraper.failureCount} />
                    <Stat label="Consecutive" value={scraper.consecutiveFailures} />
                  </div>

                  {scraper.validationErrors?.length > 0 && (
                    <div className="scraper-card__errors">
                      <span className="caption">Validation errors</span>
                      <ul>
                        {scraper.validationErrors.map((message) => (
                          <li key={message}>{message}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </div>
    </PageShell>
  );
}
