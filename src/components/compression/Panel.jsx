export default function Panel({ title, hint, children }) {
  return (
    <section className="rounded-card border border-hairline bg-surface p-4">
      {(title || hint) && (
        <div className="flex items-baseline justify-between gap-2 mb-3">
          {title && (
            <h2 className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-dim">
              {title}
            </h2>
          )}
          {hint && <span className="text-[10px] text-ink-mute text-right">{hint}</span>}
        </div>
      )}
      {children}
    </section>
  );
}