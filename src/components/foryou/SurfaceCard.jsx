import React from 'react';

// One toy panel for the For You surface: inked card, bottom lip, paper tone.
export default function SurfaceCard({ title, hint, icon: Icon, action, children, className = '', stamp = null }) {
  return (
    <section className={`toy-card p-4 ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            {title && (
              <h2 className="toy-font text-[14px] font-extrabold tracking-wide flex items-center gap-1.5" style={{ color: 'var(--toy-cream)' }}>
                {Icon && <Icon className="w-4 h-4" style={{ color: 'var(--toy-spring)' }} />}
                {title}
              </h2>
            )}
            {hint && <p className="text-[11px] mt-0.5" style={{ color: 'var(--toy-ink-soft)' }}>{hint}</p>}
          </div>
          {action || stamp}
        </header>
      )}
      {children}
    </section>
  );
}