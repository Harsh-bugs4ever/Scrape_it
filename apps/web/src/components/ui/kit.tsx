import { useEffect, useId, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { AlertTriangle, ArrowLeft, Check, Search } from 'lucide-react';
import { getPlatform } from '../../lib/platforms';
import './kit.css';

/* ── Shared motion contracts ─────────────────────────────────
   Two variants for the whole product: content rises, lists
   stagger. Nothing else is allowed to invent its own timing. */
export const EASE = [0.16, 1, 0.3, 1] as const;

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const stagger: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

/* ── Page shell ──────────────────────────────────────────── */
export function PageShell({
  children,
  narrow = false,
  tone = 'primary',
}: {
  children: ReactNode;
  narrow?: boolean;
  tone?: 'primary' | 'secondary';
}) {
  return (
    <motion.div className="shell" initial="initial" animate="animate" variants={stagger}>
      <div className={`page-glow${tone === 'secondary' ? ' page-glow--secondary' : ''}`} aria-hidden />
      <div className={`container${narrow ? ' container-narrow' : ''} shell__inner`}>{children}</div>
    </motion.div>
  );
}

/* ── Page header ─────────────────────────────────────────── */
export function PageHeader({
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  meta,
  actions,
  backTo,
  backLabel = 'Back',
  tone = 'primary',
}: {
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  backTo?: string;
  backLabel?: string;
  tone?: 'primary' | 'secondary';
}) {
  return (
    <motion.header className="page-header" variants={fadeUp}>
      {backTo && (
        <Link className="back-link" to={backTo}>
          <ArrowLeft size={14} />
          {backLabel}
        </Link>
      )}
      {eyebrow && (
        <span className={`page-header__eyebrow${tone === 'secondary' ? ' page-header__eyebrow--secondary' : ''}`}>
          {eyebrowIcon}
          {eyebrow}
        </span>
      )}
      <div className="page-header__top">
        <h1 className="heading-1">{title}</h1>
        {actions}
      </div>
      {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      {meta && <p className="text-xs text-dim">{meta}</p>}
    </motion.header>
  );
}

/* ── Search field ────────────────────────────────────────── */
export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder,
  loading = false,
  submitLabel = 'Search',
  loadingLabel = 'Searching…',
  disabled = false,
  autoFocus = false,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder: string;
  loading?: boolean;
  submitLabel?: string;
  loadingLabel?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  label: string;
}) {
  const [focused, setFocused] = useState(false);
  const id = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!disabled && !loading) onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} role="search">
      <label className="caption" htmlFor={id} style={{ display: 'block', marginBottom: 'var(--space-3)' }}>
        {label}
      </label>
      <div className={`search-field${focused ? ' search-field--focused' : ''}`}>
        <span className="search-field__icon" aria-hidden>
          <Search size={18} />
        </span>
        <input
          id={id}
          type="text"
          className="search-field__input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={loading}
          autoFocus={autoFocus}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary" disabled={disabled || loading}>
          {loading ? loadingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

/* ── Suggestion chips ────────────────────────────────────── */
export function Chips({
  items,
  onPick,
  label,
}: {
  items: string[];
  onPick: (value: string) => void;
  label?: string;
}) {
  return (
    <div className="stack-3">
      {label && <span className="caption">{label}</span>}
      <div className="chips">
        {items.map((item) => (
          <button key={item} type="button" className="chip" onClick={() => onPick(item)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Segmented control ───────────────────────────────────── */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  const groupId = useId();
  return (
    <div className="segmented" role="tablist" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`segmented__option${active ? ' segmented__option--active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {active && (
              <motion.span
                layoutId={`segmented-${groupId}`}
                className="segmented__marker"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                aria-hidden
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Platform identity ───────────────────────────────────── */
export function PlatformMark({ platform }: { platform: string }) {
  const meta = getPlatform(platform);
  return (
    <span className="platform-mark" style={{ ['--platform-accent' as string]: meta.accent }}>
      <span className="platform-mark__badge" aria-hidden>
        <span className="platform-mark__glyph">{meta.label.charAt(0)}</span>
      </span>
      <span className="platform-mark__label">{meta.label}</span>
    </span>
  );
}

/* ── Agent pipeline ──────────────────────────────────────── */
export function AgentPipeline({
  title,
  steps,
  stepDuration = 1400,
}: {
  title: string;
  steps: string[];
  stepDuration?: number;
}) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const timer = window.setInterval(() => {
      // Hold on the final step until the real request resolves.
      setIndex((i) => Math.min(i + 1, steps.length - 1));
    }, stepDuration);
    return () => window.clearInterval(timer);
  }, [steps.length, stepDuration]);

  const progress = ((index + 1) / steps.length) * 100;

  return (
    <div className="card pipeline" role="status" aria-live="polite">
      <div className="pipeline__head">
        <span className="pipeline__pulse" aria-hidden />
        <div className="stack-2">
          <h2 className="heading-4">{title}</h2>
          <p className="text-xs text-dim">{steps[index]}</p>
        </div>
      </div>

      <div className="pipeline__track">
        <motion.div
          className="pipeline__bar"
          initial={{ width: '4%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE }}
        />
      </div>

      <ol className="pipeline__steps">
        {steps.map((step, i) => {
          const state = i < index ? 'done' : i === index ? 'active' : 'idle';
          return (
            <li key={step} className={`pipeline__step pipeline__step--${state}`}>
              <span className="pipeline__dot" aria-hidden>
                {state === 'done' && <Check size={11} strokeWidth={3} />}
                {state === 'active' && <span className="pipeline__spinner" />}
              </span>
              {step}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── Empty / error states ────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <motion.div className="card state-block" variants={fadeUp}>
      <span className="state-block__icon" aria-hidden>
        {icon}
      </span>
      <h2 className="heading-4">{title}</h2>
      <p className="state-block__desc">{description}</p>
      {action && <div className="state-block__actions">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  retryLabel = 'Try again',
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <motion.div className="card state-block" variants={fadeUp} role="alert">
      <span className="state-block__icon state-block__icon--danger" aria-hidden>
        <AlertTriangle size={22} />
      </span>
      <h2 className="heading-4">{title}</h2>
      <p className="state-block__desc">{description}</p>
      {onRetry && (
        <div className="state-block__actions">
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            {retryLabel}
          </button>
        </div>
      )}
    </motion.div>
  );
}

/* ── Metric bar ──────────────────────────────────────────── */
export function MetricBar({
  label,
  ratio,
  valueLabel,
  tone = 'var(--primary)',
  delay = 0,
}: {
  label: string;
  ratio: number;
  valueLabel: string;
  tone?: string;
  delay?: number;
}) {
  const clamped = Math.max(0, Math.min(1, ratio || 0));
  return (
    <div className="metric">
      <div className="metric__head">
        <span className="caption">{label}</span>
        <span className="metric__value numeral">{valueLabel}</span>
      </div>
      <div
        className="metric__track"
        role="meter"
        aria-valuenow={Math.round(clamped * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <motion.div
          className="metric__fill"
          style={{ ['--metric-tone' as string]: tone }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped * 100}%` }}
          transition={{ duration: 0.8, delay, ease: EASE }}
        />
      </div>
    </div>
  );
}

/* ── Stat tile ───────────────────────────────────────────── */
export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <span className="caption">{label}</span>
      <span className="stat__value numeral">{value}</span>
    </div>
  );
}

/* ── Tooltip ─────────────────────────────────────────────── */
export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="tooltip"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <motion.span
          className="tooltip__bubble"
          role="tooltip"
          initial={{ opacity: 0, y: 4, x: '-50%', scale: 0.97 }}
          animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
          transition={{ duration: 0.16, ease: EASE }}
        >
          {content}
        </motion.span>
      )}
    </span>
  );
}
