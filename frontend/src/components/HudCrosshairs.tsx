import React from 'react';

/** Subtle technical crosshair corner markers (+) for Industrial HUD containers */
export const HudCrosshairs: React.FC<{ className?: string }> = ({ className = 'text-white/25' }) => (
  <>
    <span className={`pointer-events-none absolute top-1.5 left-2 font-mono-tech text-[10px] leading-none ${className}`}>+</span>
    <span className={`pointer-events-none absolute top-1.5 right-2 font-mono-tech text-[10px] leading-none ${className}`}>+</span>
    <span className={`pointer-events-none absolute bottom-1.5 left-2 font-mono-tech text-[10px] leading-none ${className}`}>+</span>
    <span className={`pointer-events-none absolute bottom-1.5 right-2 font-mono-tech text-[10px] leading-none ${className}`}>+</span>
  </>
);
