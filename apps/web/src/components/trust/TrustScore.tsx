import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check } from 'lucide-react';
import LiquidGlassCard from '../ui/LiquidGlassCard';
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
    glow: 'rgba(255, 255, 255, 0.06)',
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

  const [display, setDisplay] = useState(reduced ? clamped : 0);
  useEffect(() => {
    if (reduced) {
      setDisplay(clamped);
      return;
    }
    const controls = animate(0, clamped, {
      duration: 1.1,
      delay: 0.2,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [clamped, reduced]);

  return (
    <motion.div variants={fadeUp}>
      <LiquidGlassCard
        blurIntensity="xl"
        shadowIntensity="md"
        glowIntensity="md"
        borderRadius="24px"
        distort={false}
      >
        <div
          className="score-hero"
          style={{ ['--score-tone' as string]: info.tone, ['--score-glow' as string]: info.glow }}
          aria-label={`Trust score ${clamped} out of 100 — ${info.label}`}
        >
          <div className="score-ring">
            <svg viewBox="0 0 172 172" aria-hidden>
              <circle
                cx="86"
                cy="86"
                r={radius}
                fill="none"
                stroke="rgba(15,23,42,0.10)"
                strokeWidth="8"
              />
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
              <span className="score-ring__value numeral">{display}</span>
              <span className="score-ring__max numeral">/ 100</span>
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
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
}

/* Signals as icon-led glass pills, not a bare list. The rows repeat, so
   they carry the material without a per-row backdrop-filter. */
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
    <motion.div variants={fadeUp} style={{ display: 'flex' }}>
      <LiquidGlassCard
        blurIntensity="lg"
        shadowIntensity="sm"
        glowIntensity="sm"
        borderRadius="16px"
        distort={false}
        style={{ width: '100%' }}
      >
        <div className="signal-card" style={{ ['--signal-tone' as string]: tone }}>
          <div className="signal-card__head">
            <h3 className="heading-4">{title}</h3>
            <span className={`badge ${variant === 'positive' ? 'badge-success' : 'badge-warning'}`}>
              <span className="numeral">{signals.length}</span>
            </span>
          </div>
          <ul className="signal-card__list">
            {signals.map((signal, i) => (
              <motion.li
                key={signal}
                className="signal-pill"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.05 * i, ease: EASE }}
              >
                <Icon className="signal-pill__icon" size={13} strokeWidth={2.8} />
                <span>{signal}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
}
