import React from 'react';

const TONE_FILL = {
  spring: 'var(--toy-spring)',
  persimmon: 'var(--toy-persimmon)',
  gold: 'var(--toy-gold)',
  cyan: 'var(--toy-cyan)',
  lucky: 'var(--toy-lucky)',
};

// A chunky game meter. Fills with a small bounce, never a cold width tween.
export default function GameMeter({ label, value = 0, max = 10, tone = 'persimmon', icon: Icon, suffix = '' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="toy-font text-[11px] font-bold flex items-center gap-1" style={{ color: 'var(--toy-cream)' }}>
          {Icon && <Icon className="w-3.5 h-3.5" />}
          {label}
        </span>
        <span className="toy-font text-[11px] font-bold tabular-nums" style={{ color: TONE_FILL[tone] }}>
          {value}{suffix}
        </span>
      </div>
      <div className="toy-meter h-3.5">
        <div
          className="toy-meter-fill"
          style={{ width: `${pct}%`, background: TONE_FILL[tone] }}
        />
      </div>
    </div>
  );
}