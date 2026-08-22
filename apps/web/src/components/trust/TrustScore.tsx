import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check } from 'lucide-react';
import { EASE, fadeUp } from '../ui/kit';
import './trust.css';

export type TrustStatus =
  | 'appears_trustworthy'
  | 'mixed_trust_signals'
  | 'potentially_suspicious'
  | 'insufficient_evidence';

interface StatusMeta {
  label: string;
  description: string;
  tone: string;
  glow: string;
  badge: string;
}

/* Semantic, not decorative: one tone per verdict, reused everywhere. */
export const TRUST_STATUS: Record<TrustStatus, StatusMeta> = {
  appears_trustworthy: {
    label: 'Appears trustworthy',
    description: 'Review patterns look organic and consistent with a legitimate seller.',
    tone: 'var(--success)',
    glow: 'var(--success-soft)',
    badge: 'badge-success',
  },
  mixed_trust_signals: {
    label: 'Mixed trust signals',
    description: 'Some indicators are healthy while others warrant a closer look before buying.',
    tone: 'var(--warning)',
    glow: 'var(--warning-soft)',
    badge: 'badge-warning',
  },
  potentially_suspicious: {
    label: 'Potentially suspicious',
    description: 'Several review patterns are consistent with manipulated or incentivised feedback.',
    tone: 'var(--danger)',
    glow: 'var(--danger-soft)',
    badge: 'badge-danger',
  },
  insufficient_evidence: {
    label: 'Insufficient evidence',
    description: 'Not enough review data was available to reach a confident conclusion.',
    tone: 'var(--text-secondary)',
    glow: 'rgba(255, 255, 255, 0.05)',
    badge: 'badge-neutral',
  },
};

export function getTrustMeta(status: string): StatusMeta {
  return TRUST_STATUS[status as TrustStatus] ?? TRUST_STATUS.insufficient_evidence;
}

export function TrustScoreHero({
  score,
  status,
  meta,
}: {
  score: number;
  status: string;
  meta?: ReactNode;
}) {
  const info = getTrustMeta(status);
  const reduced = useReducedMotion();
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <motion.section
      className="card score-hero"
      variants={fadeUp}
      style={{ ['--score-tone' as string]: info.tone, ['--score-glow' as string]: info.glow }}
      aria-label={`Trust score ${clamped} out of 100 — ${info.label}`}
    >
      <div className="score-ring">
        <svg viewBox="0 0 172 172" aria-hidden>
          <circle cx="86" cy="86" r={radius} fill="none" stroke="var(--surface-elevated)" strokeWidth="8" />
          <motion.circle
            cx="86"
            cy="86"
            r={radius}
            fill="none"
            stroke={info.tone}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: reduced ? 0 : 1.1, ease: EASE, delay: 0.2 }}
          />
        </svg>
        <div className="score-ring__readout">
          <CountUp value={clamped} className="score-ring__value numeral" />
          <span className="score-ring__max">OUT OF 100</span>
        </div>
      </div>

      <div className="score-hero__body">
        <span className="caption">Trust score</span>
        <h2 className="score-hero__verdict" style={{ color: info.tone }}>
          {info.label}
        </h2>
        <p className="score-hero__desc">{info.description}</p>
        {meta && <p className="text-xs text-dim">{meta}</p>}
      </div>
    </motion.section>
  );
}

/* Numbers that matter animate up to their value once. */
function CountUp({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{value}</span>;
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35, ease: EASE }}
    >
      {value}
    </motion.span>
  );
}

export function SignalCard({
  variant,
  title,
  signals,
}: {
  variant: 'positive' | 'risk';
  title: string;
  signals: string[];
}) {
  const tone = variant === 'positive' ? 'var(--success)' : 'var(--warning)';
  const Icon = variant === 'positive' ? Check : AlertTriangle;

  return (
    <motion.div
      className="card signal-card"
      variants={fadeUp}
      style={{ ['--signal-tone' as string]: tone }}
    >
      <div className="signal-card__head">
        <h3 className="heading-4">{title}</h3>
        <span className={`badge ${variant === 'positive' ? 'badge-success' : 'badge-warning'}`}>
          {signals.length}
        </span>
      </div>
      <ul className="signal-card__list">
        {signals.map((signal) => (
          <li key={signal} className="signal-item">
            <Icon className="signal-item__icon" size={14} strokeWidth={2.6} />
            <span>{signal}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
