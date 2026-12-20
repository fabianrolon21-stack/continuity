import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import Panel from './Panel';
import { Loader2 } from 'lucide-react';

export default function LaplaceTrapScreen() {
  const [data, setData] = useState(null);
  const [outside, setOutside] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.functions
      .invoke('explainLaplaceDilemma', {})
      .then(res => setData(res.data))
      .catch(e => setError(e?.response?.data?.error || e?.message || 'Could not load the dilemma.'));
  }, []);

  if (error) {
    return (
      <Panel title="Laplace trap">
        <p className="text-[10px] text-danger-2083">{error}</p>
      </Panel>
    );
  }

  if (!data) {
    return (
      <Panel title="Laplace trap">
        <div className="flex items-center gap-2 text-[11px] text-ink-mute">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Setting the trap
        </div>
      </Panel>
    );
  }

  const activeHorn = outside ? data.horns[1] : data.horns[0];
  const demonX = outside ? 272 : 160;
  const demonY = outside ? 34 : 110;

  return (
    <div className="space-y-3">
      <Panel title="The demon in the circle" hint={outside ? 'outside the universe' : 'inside the universe'}>
        <svg viewBox="0 0 320 220" className="w-full h-auto rounded-card bg-surface-alt border border-hairline">
          <circle cx="160" cy="110" r="78" fill="none" stroke="var(--hairline)" strokeWidth="1.5" />
          <circle cx="160" cy="110" r="78" fill="var(--mint)" opacity="0.03" />
          <text x="160" y="200" textAnchor="middle" fill="var(--ink-mute)" fontSize="8" letterSpacing="2">
            THE UNIVERSE
          </text>

          <line
            x1={outside ? 246 : 160}
            y1={outside ? 60 : 110}
            x2={demonX}
            y2={demonY}
            stroke={outside ? 'var(--danger-2083)' : 'var(--mint)'}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle cx={demonX} cy={demonY} r="7" fill={outside ? 'var(--danger-2083)' : 'var(--mint)'} />
          <circle cx={demonX} cy={demonY} r="13" fill="none" stroke={outside ? 'var(--danger-2083)' : 'var(--mint)'} opacity="0.4" />
          <text
            x={demonX}
            y={demonY + (outside ? -18 : 26)}
            textAnchor="middle"
            fill={outside ? 'var(--danger-2083)' : 'var(--mint)'}
            fontSize="8"
            letterSpacing="1.5"
          >
            DEMON
          </text>

          {outside && (
            <text x="272" y="62" textAnchor="middle" fill="var(--danger-2083)" fontSize="8">
              no longer in the picture
            </text>
          )}
        </svg>

        <button
          type="button"
          onClick={() => setOutside(v => !v)}
          className={`mt-3 w-full h-9 rounded-input border text-[11px] font-semibold no-tap-highlight ${
            outside ? 'border-danger-2083 text-danger-2083' : 'border-hairline text-ink-dim'
          }`}
        >
          {outside ? 'Put the demon back inside' : 'Try to place the demon outside'}
        </button>

        <div className="mt-3 rounded-input border border-hairline bg-surface-alt p-3">
          <p className="text-[10px] text-ink-mute uppercase tracking-[0.16em] mb-1">{activeHorn.name}</p>
          <p className="text-[11px] text-ink leading-relaxed">{activeHorn.claim}</p>
          <p className="text-[11px] text-ink-dim leading-relaxed mt-1.5">{activeHorn.consequence}</p>
          <p className={`text-[10px] mt-2 ${outside ? 'text-danger-2083' : 'text-gold-2083'}`}>{activeHorn.verdict}</p>
        </div>

        {outside && (
          <p className="text-[10px] text-danger-2083 mt-2">
            Contradiction: an entity outside the laws cannot be the thing the laws describe.
          </p>
        )}
      </Panel>

      <Panel title="The premise" hint="1814">
        <p className="text-[11px] text-ink-dim leading-relaxed">{data.premise}</p>
      </Panel>

      <Panel title="The self-reference horn">
        <p className="text-[11px] text-ink leading-relaxed">{data.self_reference.claim}</p>
        <p className="text-[11px] text-ink-dim leading-relaxed mt-1.5">{data.self_reference.consequence}</p>
        <p className="text-[10px] text-ink-mute mt-2">{data.self_reference.formal_note}</p>
      </Panel>

      <Panel title="Why it cannot be located">
        <p className="text-[11px] text-ink-dim leading-relaxed">{data.resolution}</p>
        <ul className="mt-2 space-y-1">
          {data.lineage.map(line => (
            <li key={line} className="text-[10px] text-ink-mute">· {line}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}