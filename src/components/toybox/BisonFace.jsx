import React from 'react';

// Bison's face, drawn. Deadpan dot eyes by default, with the small set of
// reactions the comedy system needs. Pure SVG: no icon font, no images.
const SKIN = '#7BDC5B';
const INK = '#0A0610';
const CREAM = '#FBF3E2';

export default function BisonFace({ mood = 'deadpan', size = 64, className = '' }) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* head: chunky, inked, slightly wide */}
      <ellipse cx="32" cy="34" rx="24" ry="21" fill={SKIN} stroke={INK} strokeWidth="3.5" />
      {/* ears */}
      <circle cx="8" cy="22" r="5.5" fill={SKIN} stroke={INK} strokeWidth="3" />
      <circle cx="56" cy="22" r="5.5" fill={SKIN} stroke={INK} strokeWidth="3" />
      {/* muzzle */}
      <ellipse cx="32" cy="44" rx="12" ry="8" fill={CREAM} stroke={INK} strokeWidth="3" />
      <ellipse cx="27" cy="43" rx="1.6" ry="2.1" fill={INK} />
      <ellipse cx="37" cy="43" rx="1.6" ry="2.1" fill={INK} />

      {mood === 'deadpan' && (
        <>
          <circle cx="23" cy="30" r="2.6" fill={INK} />
          <circle cx="41" cy="30" r="2.6" fill={INK} />
          <path d="M28 49h8" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {mood === 'squint' && (
        <>
          <path d="M19 30l8 2M45 30l-8 2" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M28 49h8" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {mood === 'sweat' && (
        <>
          <circle cx="23" cy="31" r="2.4" fill={INK} />
          <circle cx="41" cy="31" r="2.4" fill={INK} />
          <path d="M28 49q4 -3 8 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M52 20c4 6 5 8 5 10a5 5 0 1 1-10 0c0-2 1-4 5-10z" fill="#58D3E8" stroke={INK} strokeWidth="2.5" />
        </>
      )}

      {mood === 'sideeye' && (
        <>
          <circle cx="23" cy="30" r="2.6" fill={INK} />
          <circle cx="43" cy="31" r="2.6" fill={INK} />
          <path d="M29 50q3 -2 6 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}

      {mood === 'smug' && (
        <>
          <path d="M18 31q5 -4 10 0" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M36 31q5 -4 10 0" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M27 48q5 4 10 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M50 14l2.2 4.6 4.8.6-3.6 3.4.9 4.9-4.3-2.4-4.3 2.4.9-4.9-3.6-3.4 4.8-.6z" fill="#FFC94A" stroke={INK} strokeWidth="2" />
        </>
      )}

      {mood === 'speed' && (
        <>
          <path d="M18 30h10M36 30h10" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="49" rx="5" ry="3.6" fill={INK} />
          <path d="M4 26h8M2 34h7M6 42h6" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </>
      )}

      {mood === 'facepalm' && (
        <>
          <path d="M19 31q4 -3 8 0M37 31q4 -3 8 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M29 50q3 -2 6 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M40 44q7 -10 2 -16" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

export const MOOD_FOR_PHASE = {
  1: 'deadpan',
  2: 'squint',
  3: 'sideeye',
  4: 'smug',
  5: 'smug',
};