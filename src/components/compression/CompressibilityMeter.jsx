import { COMPRESSIBILITY_LABELS, formatBits } from '@/lib/compressionBox/labels';

export default function CompressibilityMeter({ result }) {
  if (!result) {
    return (
      <p className="text-[11px] text-ink-mute">
        Run a process to measure how much of its output can be described shorter than itself.
      </p>
    );
  }

  const meta = COMPRESSIBILITY_LABELS[result.label] || COMPRESSIBILITY_LABELS.empty;
  const percent = Math.round((result.ratio ?? 0) * 100);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className={`text-[11px] font-semibold ${meta.tone}`}>{meta.title}</span>
        <span className="text-[10px] text-ink-mute tabular-nums">
          {percent}% of raw length
        </span>
      </div>

      <div className="h-1.5 w-full rounded-pill bg-surface-alt overflow-hidden">
        <div
          className="h-full rounded-pill bg-ink-dim"
          style={{ width: `${Math.max(2, percent)}%`, transitionDuration: 'var(--motion-base)' }}
        />
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 mt-3 text-[10px]">
        <div className="flex justify-between">
          <dt className="text-ink-mute">Shortest description</dt>
          <dd className="text-ink tabular-nums">{formatBits(result.description_bits)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-mute">Raw length</dt>
          <dd className="text-ink tabular-nums">{formatBits(result.raw_bits)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-mute">Symbols</dt>
          <dd className="text-ink tabular-nums">{result.alphabet}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-mute">Repeats at</dt>
          <dd className="text-ink tabular-nums">{result.period ? `every ${result.period}` : 'no period'}</dd>
        </div>
      </dl>
    </div>
  );
}