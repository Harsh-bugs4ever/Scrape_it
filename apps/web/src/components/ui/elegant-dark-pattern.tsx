import type React from "react";
import "./elegant-dark-pattern.css";

interface DarkGradientBgProps {
  children?: React.ReactNode;
  className?: string;
}

export function DarkGradientBg({ children, className }: DarkGradientBgProps) {
  return (
    <div className={`dark-gradient-bg ${className ?? ""}`}>
      {/* Radial gradient + blue streaks */}
      <div className="dark-gradient-bg__radial-wrap">
        <div className="dark-gradient-bg__radial">
          <div className="dark-gradient-bg__streak dark-gradient-bg__streak--1" />
          <div className="dark-gradient-bg__streak dark-gradient-bg__streak--2" />
          <div className="dark-gradient-bg__streak dark-gradient-bg__streak--3" />
          <div className="dark-gradient-bg__streak dark-gradient-bg__streak--4" />
          <div className="dark-gradient-bg__streak dark-gradient-bg__streak--5" />
        </div>
      </div>

      {/* Noise texture overlay */}
      <div className="dark-gradient-bg__noise" />

      {/* Subtle dot pattern overlay */}
      <div className="dark-gradient-bg__dots" />

      {/* Subtle radial highlight */}
      <div className="dark-gradient-bg__highlight" />

      {/* Content */}
      <div className="dark-gradient-bg__content">{children}</div>
    </div>
  );
}
