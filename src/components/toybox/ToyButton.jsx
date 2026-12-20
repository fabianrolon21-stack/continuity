import React from 'react';
import { toyFeedback } from '@/lib/toybox/sound';

const TONES = {
  spring: { bg: 'var(--toy-spring)', fg: '#12200F' },
  persimmon: { bg: 'var(--toy-persimmon)', fg: '#1E1626' },
  gold: { bg: 'var(--toy-gold)', fg: '#1E1626' },
  cream: { bg: 'var(--toy-cream)', fg: '#1E1626' },
  cyan: { bg: 'var(--toy-cyan)', fg: '#0F1A1E' },
  panel: { bg: 'var(--toy-panel-hi)', fg: 'var(--toy-cream)' },
};

// A pushable toy button: squash on press, spring back, boop on tap.
export default function ToyButton({
  children,
  onClick,
  tone = 'cream',
  sound = 'pop',
  className = '',
  type = 'button',
  disabled = false,
  ...rest
}) {
  const palette = TONES[tone] || TONES.cream;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        if (disabled) return;
        toyFeedback(sound);
        onClick?.(e);
      }}
      className={`toy-press toy-font inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-bold disabled:opacity-40 ${className}`}
      style={{
        background: palette.bg,
        color: palette.fg,
        border: '3px solid var(--toy-outline)',
        borderRadius: 16,
        boxShadow: '0 5px 0 var(--toy-outline)',
      }}
      {...rest}
    >
      {children}
    </button>
  );
}