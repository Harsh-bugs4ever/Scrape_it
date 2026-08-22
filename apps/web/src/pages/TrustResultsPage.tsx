import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldQuestion } from 'lucide-react';
import { SignalCard, TrustScoreHero } from '../components/trust/TrustScore';
import '../components/trust/trust.css';
import {
  EmptyState,
  fadeUp,
  MetricBar,
  PageHeader,
  PageShell,
  Stat,
  stagger,
} from '../components/ui/kit';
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

const REPETITION_TONE: Record<string, string> = {
  low: 'badge-success',
  moderate: 'badge-warning',
  high: 'badge-danger',
};

export default function TrustResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state?.result as TrustData | undefined;

  if (!data) {
    return (
      <PageShell narrow tone="secondary">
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
    <PageShell narrow tone="secondary">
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

        <motion.section className="card stack-6" variants={fadeUp}>
          <div className="stack-2">
            <h2 className="heading-4">Why this score</h2>
            <p className="text-sm text-muted">
              The score is deterministic: it is derived from the measured review signals below, not
              from an opaque model judgement.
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
              delay={0.18}
            />
            <MetricBar
              label="Neutral sentiment"
              ratio={neutralRatio}
              valueLabel={`${Math.round(neutralRatio * 100)}%`}
              tone="var(--text-muted)"
              delay={0.26}
            />
            <MetricBar
              label="Repetitive reviews"
              ratio={repetition.repetitionRate}
              valueLabel={`${Math.round(repetition.repetitionRate * 100)}%`}
              tone="var(--warning)"
              delay={0.34}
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
        </motion.section>
      </div>
    </PageShell>
  );
}
