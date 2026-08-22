import React from 'react';
import './OrbitalIcon.css';

export type OrbitalTheme = 'cyan' | 'emerald' | 'purple' | 'blue';

interface OrbitalIconProps {
  icon: React.ReactNode;
  accentIcon?: React.ReactNode;
  theme: OrbitalTheme;
  size?: 'normal' | 'large';
  className?: string;
}

export const OrbitalIcon: React.FC<OrbitalIconProps> = ({
  icon,
  accentIcon,
  theme,
  size = 'normal',
  className = '',
}) => {
  return (
    <div className={`orbital-core orbital-core--${theme} orbital-core--${size} ${className}`}>
      {/* Background ambient radial glow field */}
      <div className="orbital-core__ambient" />

      {/* Outer concentric orbital ring (slow clockwise spin) */}
      <div className="orbital-core__ring orbital-core__ring--outer">
        <span className="orbital-core__particle orbital-core__particle--1" />
        <span className="orbital-core__particle orbital-core__particle--2" />
      </div>

      {/* Middle concentric radar/dashed ring (counter-clockwise spin) */}
      <div className="orbital-core__ring orbital-core__ring--mid">
        <span className="orbital-core__particle orbital-core__particle--3" />
      </div>

      {/* Inner pulsing energetic glow ring */}
      <div className="orbital-core__ring orbital-core__ring--inner" />

      {/* Central glassmorphic icon badge */}
      <div className="orbital-core__center">
        <div className="orbital-core__icon-wrap">
          {icon}
          {accentIcon && <div className="orbital-core__accent-icon">{accentIcon}</div>}
        </div>
      </div>
    </div>
  );
};
