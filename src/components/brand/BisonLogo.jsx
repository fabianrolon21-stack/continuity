// The vivid Bison mark: ink outline, spring ring, blinking eye, live pulse dot.
export function BisonLogo({ size = 36, className = '' }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        background: 'linear-gradient(135deg, var(--toy-spring), var(--toy-cyan) 60%, var(--toy-gold))',
        border: '2.5px solid var(--toy-outline)',
        boxShadow: '0 3px 0 var(--toy-outline)',
      }}
      aria-hidden="true"
    >
      <span
        className="flex items-center justify-center"
        style={{ width: size - 9, height: size - 9, borderRadius: (size - 9) * 0.32, background: 'var(--toy-ink)' }}
      >
        <svg viewBox="0 0 32 30" width={size - 14} height={size - 14}>
          <path d="M7 9c-2-3-1-5 1-5M25 9c2-3 1-5-1-5" stroke="var(--toy-cream)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <ellipse cx="16" cy="17" rx="10" ry="8.5" fill="var(--toy-cream)" stroke="var(--toy-outline)" strokeWidth="2.4" />
          <circle cx="12.4" cy="16" r="1.5" fill="#0A0610" className="toy-blink" />
          <circle cx="19.6" cy="16" r="1.5" fill="#0A0610" className="toy-blink" />
          <path d="M13.4 20.6h5.2" stroke="#0A0610" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span
        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
        style={{ background: 'var(--toy-spring)', border: '2px solid var(--toy-outline)' }}
      />
      <span
        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full animate-ping"
        style={{ background: 'var(--toy-spring)', opacity: 0.6 }}
      />
    </span>
  );
}

export function ClarityBadge({ compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 ${compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[9px]'} toy-font font-extrabold uppercase tracking-wider`}
      style={{
        background: 'var(--toy-spring)',
        color: '#12200F',
        border: '2px solid var(--toy-outline)',
        borderRadius: 999,
        boxShadow: '0 2px 0 var(--toy-outline)',
      }}
    >
      <span aria-hidden="true">✦</span> Clarity Engine
    </span>
  );
}

export function BisonWordmark({ size = 36, className = '' }) {
  return (
    <div className={`flex items-center gap-2 min-w-0 ${className}`}>
      <BisonLogo size={size} />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="toy-font text-[13px] font-extrabold leading-none" style={{ color: 'var(--toy-cream)' }}>
            BISON
          </span>
          <span className="text-[9px] leading-none" style={{ color: 'var(--toy-ink-soft)' }}>•</span>
          <ClarityBadge compact />
        </div>
        <p className="text-[9px] mt-1 truncate" style={{ color: 'var(--toy-ink-soft)' }}>
          Decision sanctuary
        </p>
      </div>
    </div>
  );
}