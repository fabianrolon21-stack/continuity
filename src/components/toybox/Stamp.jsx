import React from 'react';
import { STAMPS, STAMP_TONE } from '@/lib/toybox/ink';

// A reaction stamp: the JP beat and the CN beat on one seal.
export default function Stamp({ state = 'meh', compact = false, className = '', style }) {
  const stamp = STAMPS[state] || STAMPS.meh;
  const tone = STAMP_TONE[stamp.tone] || STAMP_TONE.soft;
  return (
    <span
      className={`toy-stamp inline-flex items-center gap-1.5 ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'} ${className}`}
      style={{ background: tone.bg, color: tone.fg, borderColor: tone.edge, ...style }}
    >
      <span className="font-bold tracking-wide">{stamp.jp}</span>
      <span className="opacity-80 font-medium">{stamp.cn}</span>
    </span>
  );
}