import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { AlertTriangle, ArrowLeft, Check, ChevronDown, Search } from 'lucide-react';
import LiquidGlassCard from './LiquidGlassCard';
import { COUNTRIES, getCountry, getPlatform } from '../../lib/platforms';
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

/* ============================================================
   Country selector
   ------------------------------------------------------------
   A search is scoped to one country, because which retailers are
   reachable differs per country and prices only rank sensibly
   inside one currency. The menu shows each country's providers
   so the coverage difference is visible before searching.
   ============================================================ */
export function CountrySelect({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = getCountry(value);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="country-select" ref={ref}>
      <button
        type="button"
        className="country-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Search country: ${selected.label}`}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="country-select__flag" aria-hidden>
          {selected.flag}
        </span>
        <span>{selected.label}</span>
        <ChevronDown size={15} className="country-select__caret" aria-hidden />
      </button>

      {open && (
        <motion.ul
          className="country-select__menu"
          role="listbox"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE }}
        >
          {COUNTRIES.map((country) => {
            const active = country.code === value;
            return (
              <li key={country.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`country-select__option${active ? ' country-select__option--active' : ''}`}
                  onClick={() => {
                    onChange(country.code);
                    setOpen(false);
                  }}
                >
                  <span className="country-select__flag" aria-hidden>
                    {country.flag}
                  </span>
                  <span className="country-select__body">
                    <span className="country-select__name">{country.label}</span>
                    <span className="country-select__providers">
                      {country.providers.join(' · ')} · {country.currency}
                    </span>
                  </span>
                  {active && <Check size={14} className="country-select__check" aria-hidden />}
                </button>
              </li>
            );
          })}
        </motion.ul>
      )}
    </div>
  );
}

/* ── Platform identity ───────────────────────────────────── */
export function PlatformMark({ platform }: { platform: string }) {
  const meta = getPlatform(platform);
  return (
    <span className="platform-mark" style={{ ['--platform-accent' as string]: meta.accent }}>
      <span className="platform-mark__badge" aria-hidden>
        <span className="platform-mark__glyph">{meta.flag ?? meta.label.charAt(0)}</span>
      </span>
      <span className="platform-mark__text">
        <span className="platform-mark__label">{meta.label}</span>
        {meta.region && <span className="platform-mark__region">{meta.region}</span>}
      </span>
    </span>
  );
}

/* ============================================================
   Agent trace
   ------------------------------------------------------------
   HONESTY NOTE — read before changing this component.

   The backend has no streaming channel. Every service is plain
   request/response (grep: no SSE, no WebSocket, no res.write
   anywhere in services/). So step *progression* here is driven
   by optimistic client-side timers, not by real agent events.

   What IS real: the elapsed clock. It is measured from the
   moment the request was fired, so the wall-clock time on
   screen is the true duration of the in-flight call.

   Two rules follow, and the UI obeys both:
     1. No fabricated telemetry. No invented node counts, byte
        sizes or per-platform latencies — we do not have them.
     2. The panel never claims to be live. The footer says the
        steps are the expected sequence.

   If the orchestrator ever gains SSE, replace the timer in the
   effect below with the event stream and delete this note.
   ============================================================ */
export function AgentTrace({
  title,
  steps,
  stepDuration = 2200,
}: {
  title: string;
  steps: string[];
  stepDuration?: number;
}) {
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(Date.now());
  // Real measured time at which each step became active.
  const stepStarts = useRef<number[]>([0]);

  useEffect(() => {
    const started = startedAt.current;

    const tick = window.setInterval(() => {
      setElapsed((Date.now() - started) / 1000);
    }, 100);

    // Optimistic advance — holds on the final step until the
    // actual request resolves and this component unmounts.
    const advance = window.setInterval(() => {
      setIndex((i) => {
        const next = Math.min(i + 1, steps.length - 1);
        if (next !== i) stepStarts.current[next] = (Date.now() - started) / 1000;
        return next;
      });
    }, stepDuration);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(advance);
    };
  }, [steps.length, stepDuration]);

  return (
    <LiquidGlassCard
      blurIntensity="md"
      shadowIntensity="sm"
      glowIntensity="sm"
      borderRadius="16px"
      distort={false}
      className="agent-trace"
      // Reserve the full height up front so no line landing causes reflow.
      style={{ ['--trace-height' as string]: `${steps.length * 34 + 16}px` }}
    >
      <div role="status" aria-live="polite">
      <div className="agent-trace__bar">
        <span className="agent-trace__dot" aria-hidden />
        <span className="agent-trace__title">{title}</span>
        <span className="agent-trace__clock numeral">{elapsed.toFixed(1)}s</span>
      </div>

      <div className="agent-trace__body">
        {steps.map((step, i) => {
          if (i > index) return null;
          const state = i < index ? 'done' : 'active';
          const at = stepStarts.current[i] ?? 0;

          return (
            <motion.div
              key={step}
              className={`agent-trace__line agent-trace__line--${state}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              <span className="agent-trace__glyph" aria-hidden>
                {state === 'done' ? (
                  <Check size={12} strokeWidth={3} />
                ) : (
                  <span className="agent-trace__spinner" />
                )}
              </span>
              <span className="agent-trace__label">{step}</span>
              <span className="agent-trace__elapsed numeral">
                {state === 'done' ? `${at.toFixed(1)}s` : '···'}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="agent-trace__foot">
        Expected sequence · elapsed time measured client-side
      </p>
      </div>
    </LiquidGlassCard>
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

/* Every failure path gets this: an icon, plain language, a way
   out, and the raw error tucked into a secondary detail block
   rather than dumped on screen as the headline. */
export function ErrorState({
  title = 'Something went wrong',
  description,
  detail,
  tone = 'danger',
  onRetry,
  retryLabel = 'Try again',
  secondaryAction,
}: {
  title?: string;
  description: string;
  detail?: string;
  tone?: 'danger' | 'warning';
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: ReactNode;
}) {
  return (
    <motion.div className="card state-block" variants={fadeUp} role="alert">
      <span className={`state-block__icon state-block__icon--${tone}`} aria-hidden>
        <AlertTriangle size={22} />
      </span>
      <h2 className="heading-4">{title}</h2>
      <p className="state-block__desc">{description}</p>
      {detail && <p className="state-block__detail">{detail}</p>}
      {(onRetry || secondaryAction) && (
        <div className="state-block__actions">
          {onRetry && (
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              {retryLabel}
            </button>
          )}
          {secondaryAction}
        </div>
      )}
    </motion.div>
  );
}

/* Turns any thrown value into something a judge can read.
   Network failures are the common case and deserve real words. */
export function describeError(error: unknown): { message: string; detail?: string } {
  const raw = error instanceof Error ? error.message : String(error ?? '');

  if (/Network Error|ERR_NETWORK|ECONNREFUSED|Failed to fetch/i.test(raw)) {
    return {
      message: 'The service is not reachable. Check that it is running, then retry.',
      detail: raw,
    };
  }
  if (/timeout|ETIMEDOUT/i.test(raw)) {
    return {
      message: 'The request took too long to come back. Scrapes can run 30 seconds or more.',
      detail: raw,
    };
  }
  if (/404/.test(raw)) {
    return { message: 'That record no longer exists. Run a fresh search.', detail: raw };
  }
  return { message: 'The request could not be completed.', detail: raw || undefined };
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
