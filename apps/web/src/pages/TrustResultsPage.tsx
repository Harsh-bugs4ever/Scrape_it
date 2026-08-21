import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './TrustResultsPage.css';

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.08 } } };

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

const statusLabels: Record<string, { label: string; className: string }> = {
  appears_trustworthy: { label: 'Appears Trustworthy', className: 'badge-success' },
  mixed_trust_signals: { label: 'Mixed Trust Signals', className: 'badge-warning' },
  potentially_suspicious: { label: 'Potentially Suspicious', className: 'badge-danger' },
  insufficient_evidence: { label: 'Insufficient Evidence', className: 'badge-neutral' },
};

export default function TrustResultsPage() {
  const location = useLocation();
  const data = location.state?.result as TrustData | undefined;

  if (!data) {
    return (
      <div className="container container-narrow" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 className="heading-3">No analysis data found</h2>
        <p className="text-muted" style={{ margin: '12px 0 24px' }}>Please run a new analysis.</p>
        <Link to="/trust" className="btn btn-primary">New Analysis</Link>
      </div>
    );
  }

  const statusInfo = statusLabels[data.status] || statusLabels.insufficient_evidence;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (data.trustScore / 100) * circumference;

  const scoreColor = data.trustScore >= 75 ? 'var(--color-success)' :
    data.trustScore >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';

  return (
    <motion.div className="trust-results" initial="initial" animate="animate" variants={stagger}>
      <div className="container container-narrow">
        <motion.div variants={fadeUp}>
          <Link to="/trust" className="back-link">← Back to search</Link>
          <h1 className="heading-2" style={{ marginTop: '8px' }}>{data.seller.sellerName}</h1>
          <p className="text-muted text-sm">
            Platform: {data.seller.platform} · Analyzed: {new Date(data.analyzedAt).toLocaleString()}
          </p>
        </motion.div>

        {/* Score Ring */}
        <motion.div className="score-section card" variants={fadeUp}>
          <div className="score-ring-wrapper">
            <svg className="score-ring" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke="var(--color-border)" strokeWidth="6" />
              <motion.circle
                cx="60" cy="60" r="54" fill="none"
                stroke={scoreColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="score-value">
              <motion.span
                className="score-number"
                style={{ color: scoreColor }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {data.trustScore}
              </motion.span>
              <span className="score-max">/100</span>
            </div>
          </div>
          <div className="score-status">
            <span className={`badge ${statusInfo.className}`}>{statusInfo.label}</span>
            <p className="text-xs text-muted" style={{ marginTop: '8px' }}>
              Methodology v{data.methodologyVersion}
            </p>
          </div>
        </motion.div>

        {/* Signals */}
        <div className="signals-grid">
          {data.positiveSignals.length > 0 && (
            <motion.div className="signals-card card" variants={fadeUp}>
              <h3 className="heading-4" style={{ color: 'var(--color-success)', marginBottom: '12px' }}>
                ✓ Positive Signals
              </h3>
              <ul className="signals-list">
                {data.positiveSignals.map((s, i) => (
                  <li key={i} className="signal-item signal-positive">{s}</li>
                ))}
              </ul>
            </motion.div>
          )}

          {data.riskSignals.length > 0 && (
            <motion.div className="signals-card card" variants={fadeUp}>
              <h3 className="heading-4" style={{ color: 'var(--color-warning)', marginBottom: '12px' }}>
                ⚠ Risk Signals
              </h3>
              <ul className="signals-list">
                {data.riskSignals.map((s, i) => (
                  <li key={i} className="signal-item signal-risk">{s}</li>
                ))}
              </ul>
            </motion.div>
          )}
        </div>

        {/* Analysis Breakdown */}
        <motion.div className="breakdown card" variants={fadeUp}>
          <h3 className="heading-4" style={{ marginBottom: '16px' }}>Analysis Breakdown</h3>
          <div className="breakdown-grid">
            <div className="breakdown-item">
              <p className="text-xs text-muted">Review Sentiment</p>
              <div className="bar-wrapper">
                <div className="bar">
                  <motion.div
                    className="bar-fill bar-positive"
                    initial={{ width: 0 }}
                    animate={{ width: `${data.sentimentSummary.positiveRatio * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                  />
                </div>
                <span className="bar-label">{Math.round(data.sentimentSummary.positiveRatio * 100)}% positive</span>
              </div>
            </div>
            <div className="breakdown-item">
              <p className="text-xs text-muted">Negative Sentiment</p>
              <div className="bar-wrapper">
                <div className="bar">
                  <motion.div
                    className="bar-fill bar-negative"
                    initial={{ width: 0 }}
                    animate={{ width: `${data.sentimentSummary.negativeRatio * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                  />
                </div>
                <span className="bar-label">{Math.round(data.sentimentSummary.negativeRatio * 100)}% negative</span>
              </div>
            </div>
            <div className="breakdown-item">
              <p className="text-xs text-muted">Repetitive Reviews</p>
              <div className="bar-wrapper">
                <span className={`badge ${data.repetitionAnalysis.level === 'low' ? 'badge-success' : data.repetitionAnalysis.level === 'moderate' ? 'badge-warning' : 'badge-danger'}`}>
                  {data.repetitionAnalysis.level}
                </span>
                <span className="bar-label">{Math.round(data.repetitionAnalysis.repetitionRate * 100)}% repetition rate</span>
              </div>
            </div>
            <div className="breakdown-item">
              <p className="text-xs text-muted">Total Reviews Analyzed</p>
              <p className="heading-4">{data.sentimentSummary.totalReviews}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
