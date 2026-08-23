import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ShieldQuestion } from 'lucide-react';
import { SignalCard, TrustScoreHero } from '../components/trust/TrustScore';
import '../components/trust/trust.css';
import LiquidGlassCard from '../components/ui/LiquidGlassCard';
import {
  describeError,
  EmptyState,
  ErrorState,
  fadeUp,
  MetricBar,
  PageHeader,
  PageShell,
  Stat,
  stagger,
} from '../components/ui/kit';
import { getTrustAnalysis } from '../services/api';
import { getPlatform } from '../lib/platforms';

interface TrustData {
  analysisId: string;
  seller: { platform: string; sellerName: string };
  trustScore: number;
  status: string;
  positiveSignals: string[];
  riskSignals: string[];
  sentimentSummary: { positiveRatio: number; negativeRatio: number; totalReviews: number };
  repetitionAnalysis: { repetitionRate: number; level: string };
  methodologyVersion: string;
  analyzedAt: string;
}

/* POST /seller returns a flattened DTO; GET /:id returns the raw persisted
   document with different field names (totalCount vs totalReviews,
   repetitionSummary vs repetitionAnalysis). Normalize both to one shape
   here rather than changing the API contract. */
function normalizeTrustAnalysis(raw: Record<string, unknown> | undefined): TrustData | undefined {
  if (!raw) return undefined;
  const sentiment = (raw.sentimentSummary ?? {}) as Record<string, number>;
  const repetition = (raw.repetitionAnalysis ?? raw.repetitionSummary ?? {}) as Record<
    string,
    number | string
  >;

  return {
    analysisId: String(raw.analysisId ?? ''),
    seller: (raw.seller ?? { platform: '', sellerName: 'Unknown seller' }) as TrustData['seller'],
    trustScore: Number(raw.trustScore ?? 0),
    status: String(raw.status ?? 'insufficient_evidence'),
    positiveSignals: (raw.positiveSignals as string[]) ?? [],
    riskSignals: (raw.riskSignals as string[]) ?? [],
    sentimentSummary: {
      positiveRatio: Number(sentiment.positiveRatio ?? 0),
      negativeRatio: Number(sentiment.negativeRatio ?? 0),
      totalReviews: Number(sentiment.totalReviews ?? sentiment.totalCount ?? 0),
    },
    repetitionAnalysis: {
      repetitionRate: Number(repetition.repetitionRate ?? 0),
      level: String(repetition.level ?? 'unknown'),
    },
    methodologyVersion: String(raw.methodologyVersion ?? '—'),
    analyzedAt: String(raw.analyzedAt ?? new Date().toISOString()),
  };
}

const REPETITION_TONE: Record<string, string> = {
  low: 'badge-success',
  moderate: 'badge-warning',
  high: 'badge-danger',
};

export default function TrustResultsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const fromState = location.state?.result as Record<string, unknown> | undefined;

  const { data: raw, isLoading, error, refetch } = useQuery({
    queryKey: ['trust-analysis', id],
    queryFn: () => getTrustAnalysis(id!),
    enabled: Boolean(id) && !fromState,
    initialData: fromState,
    staleTime: 5 * 60 * 1000,
  });

  const data = normalizeTrustAnalysis(raw);

  if (isLoading) {
    return (
      <PageShell narrow>
        <div className="stack-8">
          <PageHeader backTo="/trust" backLabel="New analysis" title="Loading analysis…" />
          <LiquidGlassCard blurIntensity="xl" borderRadius="24px" distort={false} glowIntensity="md">
            <div className="score-hero">
              <span className="skeleton" style={{ width: 172, height: 172, borderRadius: '50%' }} />
              <div className="stack-4 grow">
                <span className="skeleton" style={{ width: 110, height: 12 }} />
                <span className="skeleton" style={{ width: '60%', height: 26 }} />
                <span className="skeleton" style={{ width: '90%', height: 14 }} />
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      </PageShell>
    );
  }

  if (error) {
    const { message, detail } = describeError(error);
    return (
      <PageShell narrow>
        <ErrorState
          title="Could not load this analysis"
          description={message}
          detail={detail}
          onRetry={() => refetch()}
          secondaryAction={
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/trust')}>
              New analysis
            </button>
          }
        />
      </PageShell>
    );
  }

  if (!data) {
    return (
      <PageShell narrow>
        <EmptyState
          icon={<ShieldQuestion size={22} />}
          title="No analysis to show"
          description="This analysis has expired or the link is no longer valid. Run a fresh check to see current trust signals."
          action={
            <button type="button" className="btn btn-primary" onClick={() => navigate('/trust')}>
              New analysis
            </button>
          }
        />
      </PageShell>
    );
  }

  const { sentimentSummary: sentiment, repetitionAnalysis: repetition } = data;
  const neutralRatio = Math.max(0, 1 - sentiment.positiveRatio - sentiment.negativeRatio);

  return (
    <PageShell narrow>
      <div className="stack-8">
        <PageHeader
          backTo="/trust"
          backLabel="New analysis"
          title={data.seller.sellerName}
          meta={`${getPlatform(data.seller.platform).label} · Analyzed ${new Date(data.analyzedAt).toLocaleString()}`}
        />

        <TrustScoreHero
          score={data.trustScore}
          status={data.status}
          meta={`Methodology v${data.methodologyVersion} · ${sentiment.totalReviews} reviews analyzed`}
        />

        <motion.div className="signals-grid" variants={stagger}>
          {data.positiveSignals.length > 0 && (
            <SignalCard variant="positive" title="Positive signals" signals={data.positiveSignals} />
          )}
          {data.riskSignals.length > 0 && (
            <SignalCard variant="risk" title="Risk signals" signals={data.riskSignals} />
          )}
        </motion.div>

        <motion.div variants={fadeUp}>
          <LiquidGlassCard blurIntensity="lg" borderRadius="16px" distort={false}>
            <section className="stack-6" style={{ padding: 'var(--space-6)' }}>
              <div className="stack-2">
                <h2 className="heading-4">Why this score</h2>
                <p className="text-sm text-muted">
                  The score is deterministic: it is derived from the measured review signals below,
                  not from an opaque model judgement.
                </p>
              </div>

              <div className="breakdown-grid">
                <MetricBar
                  label="Positive sentiment"
                  ratio={sentiment.positiveRatio}
                  valueLabel={`${Math.round(sentiment.positiveRatio * 100)}%`}
                  tone="var(--success)"
                  delay={0.1}
                />
                <MetricBar
                  label="Negative sentiment"
                  ratio={sentiment.negativeRatio}
                  valueLabel={`${Math.round(sentiment.negativeRatio * 100)}%`}
                  tone="var(--danger)"
                  delay={0.2}
                />
                <MetricBar
                  label="Neutral sentiment"
                  ratio={neutralRatio}
                  valueLabel={`${Math.round(neutralRatio * 100)}%`}
                  tone="var(--text-muted)"
                  delay={0.3}
                />
                <MetricBar
                  label="Repetitive reviews"
                  ratio={repetition.repetitionRate}
                  valueLabel={`${Math.round(repetition.repetitionRate * 100)}%`}
                  tone="var(--warning)"
                  delay={0.4}
                />
              </div>

              <hr className="divider" />

              <div className="stat-row">
                <Stat label="Reviews analyzed" value={sentiment.totalReviews} />
                <Stat
                  label="Repetition level"
                  value={
                    <span className={`badge ${REPETITION_TONE[repetition.level] || 'badge-neutral'}`}>
                      {repetition.level}
                    </span>
                  }
                />
                <Stat label="Methodology" value={`v${data.methodologyVersion}`} />
              </div>
            </section>
          </LiquidGlassCard>
        </motion.div>
      </div>
    </PageShell>
  );
}
