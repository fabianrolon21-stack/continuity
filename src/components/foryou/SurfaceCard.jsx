import React from 'react';

// One card shell for the For You surface. Radius and elevation come from the
// 2083 tokens; nothing here invents a literal.
export default function SurfaceCard({ title, hint, icon: Icon, action, children, className = '' }) {
  return (
    <section
      data-radius="card"
      className={`rounded-card border border-hairline bg-surface p-4 ${className}`}
      style={{ boxShadow: 'var(--elevation-card)' }}
    >
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            {title && (
              <h2 className="font-heading text-[13px] font-medium tracking-wide text-ink flex items-center gap-1.5">
                {Icon && <Icon className="w-3.5 h-3.5 text-mint" />}
                {title}
              </h2>
            )}
            {hint && <p className="text-[11px] text-ink-mute mt-0.5">{hint}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}