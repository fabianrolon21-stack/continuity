import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import Panel from './Panel';
import { formatBits, scoreMeta, MECHANISM_COPY } from '@/lib/compressionBox/labels';
import { Loader2 } from 'lucide-react';

const PRESETS = [
  { label: 'One bit', value: 0 },
  { label: 'Human', value: 14 },
  { label: 'Library', value: 18 },
  { label: 'Planet', value: 30 },
  { label: 'Universe', value: 92 },
];

export default function ObserverLensScreen({ run }) {
  const [compressionLog, setCompressionLog] = useState(2);
  const [storageLog, setStorageLog] = useState(2);
  const [score, setScore] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!run?.outputs?.length) return undefined;
    let cancelled = false;
    setBusy(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke('scoreRandomness', {
          outputs: run.outputs,
          compression_bits: 10 ** compressionLog,
          storage_bits: 10 ** storageLog,
        });
        if (!cancelled) setScore(res.data);
      } catch (e) {
        if (!cancelled) setError(e?.response?.data?.error || e?.message || 'Could not score this reading.');
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 220);

    return () => { cancelled = true; clearTimeout(timer); };
  }, [compressionLog, storageLog, run]);

  if (!run?.outputs?.length) {
    return (
      <Panel title="Observer lens">
        <p className="text-[11px] text-ink-dim">
          There is nothing to observe yet. Run a process in the box, then come back and grow the observer.
        </p>
        <Link to="/compression-box" className="inline-block mt-3 text-[11px] text-mint">
          Go to the box
        </Link>
      </Panel>
    );
  }

  const meta = scoreMeta(score?.label);
  const predictability = Math.round((score?.predictability_estimate ?? 0) * 100);
  const savedLabel = score?.observer_label;

  const saveReading = async () => {
    if (!score) return;
    setSaved(false);
    try {
      const budget = await base44.entities.ObserverBudget.create({
        label: `10^${compressionLog} compression / 10^${storageLog} storage`,
        compression_bits: 10 ** compressionLog,
        storage_bits: 10 ** storageLog,
        notes: `Recorded from the observer lens against ${run.processName}.`,
      });
      await base44.entities.RandomnessScore.create({
        sequence_id: run.sequenceId,
        observer_budget_id: budget.id,
        observer_label: budget.label,
        compressibility_ratio: score.compressibility_ratio,
        description_bits: score.description_bits,
        predictability_estimate: score.predictability_estimate,
        label: score.label,
        mechanism: score.mechanism,
      });
      setSaved(true);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Could not record that reading.');
    }
  };

  return (
    <div className="space-y-3">
      <Panel title="Observer lens" hint={run.processName}>
        <p className="text-[10px] text-ink-mute mb-4">
          The sequence never changes here. Only the observer does.
        </p>

        <div className="space-y-4">
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-[11px] text-ink">Compression budget</span>
              <span className="text-[11px] text-mint tabular-nums">10^{compressionLog}</span>
            </div>
            <Slider
              value={[compressionLog]}
              min={0}
              max={92}
              step={1}
              onValueChange={([value]) => { setCompressionLog(value); setSaved(false); }}
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-[11px] text-ink">Storage budget</span>
              <span className="text-[11px] text-mint tabular-nums">10^{storageLog}</span>
            </div>
            <Slider
              value={[storageLog]}
              min={0}
              max={92}
              step={1}
              onValueChange={([value]) => { setStorageLog(value); setSaved(false); }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {PRESETS.map(preset => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setCompressionLog(preset.value);
                setStorageLog(preset.value);
                setSaved(false);
              }}
              className={`rounded-pill border px-2.5 py-1 text-[10px] no-tap-highlight ${
                compressionLog === preset.value && storageLog === preset.value
                  ? 'border-mint text-mint'
                  : 'border-hairline text-ink-dim'
              }`}
            >
              {preset.label} · 10^{preset.value}
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="The relation" hint={busy ? 'scoring' : 'same process, new observer'}>
        {error && <p className="text-[10px] text-danger-2083 mb-2">{error}</p>}

        {!score ? (
          <div className="flex items-center gap-2 text-[11px] text-ink-mute">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Reading the relation
          </div>
        ) : (
          <>
            <p className={`font-heading text-[15px] font-semibold ${meta.tone}`}>{meta.title}</p>

            <div className="mt-3">
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-[10px] text-ink-mute">Predictability for this observer</span>
                <span className="text-[10px] text-ink tabular-nums">{predictability}%</span>
              </div>
              <div className="h-1.5 w-full rounded-pill bg-surface-alt overflow-hidden">
                <div
                  className={`h-full rounded-pill ${meta.fill}`}
                  style={{ width: `${Math.max(2, predictability)}%`, transitionDuration: 'var(--motion-base)' }}
                />
              </div>
            </div>

            <p className="text-[11px] text-ink-dim leading-relaxed mt-3">{score.statement}</p>
            <p className="text-[10px] text-ink-mute mt-1">{meta.line}</p>

            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 mt-3 text-[10px]">
              <div className="flex justify-between">
                <dt className="text-ink-mute">Rulebook</dt>
                <dd className="text-ink tabular-nums">{formatBits(score.description_bits)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-mute">Capacity</dt>
                <dd className="text-ink tabular-nums">{formatBits(score.observer_capacity_bits)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-mute">Incompressibility</dt>
                <dd className="text-ink tabular-nums">{Math.round(score.compressibility_ratio * 100)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-mute">Held as</dt>
                <dd className="text-ink">{MECHANISM_COPY[score.mechanism]}</dd>
              </div>
            </dl>

            <Button
              onClick={saveReading}
              variant="outline"
              className="mt-3 w-full h-8 rounded-input border-hairline text-[11px] text-ink-dim hover:text-ink"
            >
              Record this reading
            </Button>
            {saved && (
              <p className="text-[10px] text-mint mt-1.5">
                Recorded. {savedLabel ? `Observer: ${savedLabel}.` : ''}
              </p>
            )}
          </>
        )}
      </Panel>

      <p className="text-[10px] text-ink-mute leading-relaxed px-1">
        Nothing about the sequence changed between those readings. Randomness is not in the box.
        It is in the mismatch between the box's rulebook and the observer's budget.
      </p>
    </div>
  );
}