import React, { useEffect, useState } from 'react';
import { FIGMA_ASSETS } from '../lib/assets';

export const Preloader: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1050;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setClosing(true);
        setTimeout(() => setDone(true), 450);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#0F1115] flex flex-col items-center justify-center px-6 transition-all duration-500 ${
        closing ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center gap-6 max-w-[320px] w-full">
        {/* Dual-beam rotating scanner ring */}
        <div className="relative size-28 rounded-full flex items-center justify-center beam-border bg-[#181B20]">
          <div className="absolute inset-3 rounded-full border border-dashed border-[#FDB913]/30 animate-[spin_10s_linear_infinite]" />
          <img
            src={FIGMA_ASSETS.logo}
            alt="INGCO"
            className="w-20 h-10 object-contain relative z-10"
          />
        </div>

        {/* Boot telemetry */}
        <div className="w-full flex flex-col gap-2">
          <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#FDB913]">
            <span>INGCO</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FDB913] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="font-mono-tech text-[10px] text-[#8A8F98] text-center tracking-wider uppercase mt-1">
            P20S 20V ECOSYSTEM · INITIALIZING
          </p>
        </div>
      </div>
    </div>
  );
};
