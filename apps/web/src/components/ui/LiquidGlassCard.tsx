import React, { useState } from 'react';
import { motion } from 'framer-motion';

/* ============================================================
   LiquidGlassCard
   ------------------------------------------------------------
   Real liquid-lens distortion via an SVG feDisplacementMap on
   the backdrop layer. Adapted off Tailwind onto inline styles.

   Four deliberate departures from the reference source, each
   load-bearing:

   1. The <svg><filter id="glass-blur"> is rendered ONCE by
      <LiquidGlassDefs/>, not per card. The original emits it
      inside every instance, so N cards produce N elements with
      the same DOM id — the id then resolves to whichever mounted
      first, and React re-parents it on unmount, which can drop
      the distortion mid-session.

   2. whileHover no longer scales. A transform on the parent of a
      backdrop-filtered child forces a new stacking context and
      kills the blur outright in Safari — the same rule the brief
      states for animated transforms. Hover lifts on translateY
      instead, which composites without touching the filter.

   3. The displacement layer carries its own `filter` and NOT the
      element's transform, so the two never share a node.

   4. draggable defaults to false.
   ============================================================ */

const cx = (...classes: (string | undefined | false)[]) => classes.filter(Boolean).join(' ');

export type BlurIntensity = 'sm' | 'md' | 'lg' | 'xl';
export type Intensity = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface LiquidGlassCardProps {
  children: React.ReactNode;
  className?: string;
  draggable?: boolean;
  expandable?: boolean;
  width?: string;
  height?: string;
  expandedWidth?: string;
  expandedHeight?: string;
  blurIntensity?: BlurIntensity;
  shadowIntensity?: Intensity;
  borderRadius?: string;
  glowIntensity?: Intensity;
  /** Turns off the SVG displacement — for surfaces holding dense text. */
  distort?: boolean;
  interactive?: boolean;
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent) => void;
  as?: 'div' | 'section' | 'article' | 'aside';
}

const blurValues: Record<BlurIntensity, string> = {
  sm: '4px',
  md: '12px',
  lg: '16px',
  xl: '24px',
};

/* Toned down from the reference's rgba(255,255,255,0.3–0.55).
   At those alphas the inset ring reads as a white frame on a dark
   ground rather than a specular edge, and the brief forbids glow. */
const shadowStyles: Record<Intensity, string> = {
  none: 'none',
  xs: 'inset 0 1px 0 rgba(255,255,255,0.55)',
  sm: 'inset 0 1px 0 rgba(255,255,255,0.75), inset 0 -1px 0 rgba(255,255,255,0.30)',
  md: 'inset 0 1px 0 rgba(255,255,255,0.90), inset 0 -1px 0 rgba(255,255,255,0.35)',
  lg: 'inset 0 1px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(255,255,255,0.40)',
  xl: 'inset 0 1px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(255,255,255,0.45)',
};

const glowStyles: Record<Intensity, string> = {
  none: '0 2px 8px rgba(31,41,84,0.06)',
  xs: '0 4px 16px rgba(31,41,84,0.08)',
  sm: '0 8px 32px rgba(31,41,84,0.10)',
  md: '0 14px 44px rgba(31,41,84,0.16)',
  lg: '0 22px 60px rgba(31,41,84,0.18)',
  xl: '0 30px 80px rgba(31,41,84,0.22)',
};

/** Mount once, near the app root. Owns the shared filter id. */
export function LiquidGlassDefs() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <defs>
        <filter id="glass-blur" x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox">
          <feTurbulence type="fractalNoise" baseFrequency="0.003 0.007" numOctaves="1" result="turbulence" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turbulence"
            scale="200"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

export const LiquidGlassCard = ({
  children,
  className = '',
  draggable = false,
  expandable = false,
  width,
  height,
  expandedWidth,
  expandedHeight,
  blurIntensity = 'lg',
  borderRadius = '16px',
  glowIntensity = 'sm',
  shadowIntensity = 'sm',
  distort = true,
  interactive = false,
  style,
  onClick,
}: LiquidGlassCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [grabbing, setGrabbing] = useState(false);

  const blurVal = blurValues[blurIntensity];

  const handleToggleExpansion = (e: React.MouseEvent) => {
    if (!expandable) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input, select, textarea')) return;
    setIsExpanded(!isExpanded);
  };

  const containerVariants = expandable
    ? {
        collapsed: {
          width: width || 'auto',
          height: height || 'auto',
          transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
        },
        expanded: {
          width: expandedWidth || 'auto',
          height: expandedHeight || 'auto',
          transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
        },
      }
    : undefined;

  const cursorStyle = draggable ? (grabbing ? 'grabbing' : 'grab') : expandable || onClick ? 'pointer' : undefined;

  return (
    <motion.div
      className={cx('liquid-glass-card', className)}
      style={{
        position: 'relative',
        borderRadius,
        cursor: cursorStyle,
        ...(width && !expandable && { width }),
        ...(height && !expandable && { height }),
        ...style,
      }}
      variants={containerVariants}
      animate={expandable ? (isExpanded ? 'expanded' : 'collapsed') : undefined}
      onClick={onClick ?? (expandable ? handleToggleExpansion : undefined)}
      drag={draggable}
      dragConstraints={draggable ? { left: 0, right: 0, top: 0, bottom: 0 } : undefined}
      dragElastic={draggable ? 0.3 : undefined}
      whileDrag={draggable ? { scale: 1.02 } : undefined}
      /* translateY, never scale — see note 2 at the top of this file. */
      whileHover={interactive ? { y: -2, transition: { duration: 0.2 } } : undefined}
      onMouseDown={() => draggable && setGrabbing(true)}
      onMouseUp={() => setGrabbing(false)}
    >
      {/* Bend layer — the backdrop, optionally lensed */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          borderRadius,
          backdropFilter: `blur(${blurVal}) saturate(160%)`,
          WebkitBackdropFilter: `blur(${blurVal}) saturate(160%)`,
          ...(distort ? { filter: 'url(#glass-blur)' } : {}),
          background: 'var(--glass-2-bg)',
          border: '1px solid var(--glass-2-border)',
        }}
      />

      {/* Face layer — outer lift */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          borderRadius,
          boxShadow: glowStyles[glowIntensity],
        }}
      />

      {/* Edge layer — the specular highlight */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 20,
          borderRadius,
          boxShadow: shadowStyles[shadowIntensity],
        }}
      />

      <div style={{ position: 'relative', zIndex: 30 }}>{children}</div>
    </motion.div>
  );
};

export default LiquidGlassCard;
