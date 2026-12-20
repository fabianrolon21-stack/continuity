import { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import Panel from './Panel';
import { computeLayout } from '@/lib/compressionBox/forceLayout';
import { Loader2 } from 'lucide-react';

const WIDTH = 320;
const HEIGHT = 300;

export default function PhilosophyGraphScreen() {
  const [nodes, setNodes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.entities.PhilosophyNode.list()
      .then(rows => {
        const list = Array.isArray(rows) ? rows : (rows?.items || []);
        setNodes(list);
        if (list.length) setSelectedId(list[0].id);
      })
      .catch(e => setError(e?.message || 'Could not load the graph.'))
      .finally(() => setLoading(false));
  }, []);

  const layout = useMemo(() => computeLayout(nodes, WIDTH, HEIGHT), [nodes]);
  const selected = nodes.find(node => node.id === selectedId) || null;

  if (loading) {
    return (
      <Panel title="Lineage">
        <div className="flex items-center gap-2 text-[11px] text-ink-mute">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Drawing the lineage
        </div>
      </Panel>
    );
  }

  if (error || nodes.length === 0) {
    return (
      <Panel title="Lineage">
        <p className="text-[10px] text-ink-mute">{error || 'No philosophy nodes yet.'}</p>
      </Panel>
    );
  }

  return (
    <div className="space-y-3">
      <Panel title="Lineage of the argument" hint="tap a node">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto rounded-card bg-surface-alt border border-hairline">
          {layout.edges.map(([i, j], index) => (
            <line
              key={`${i}-${j}-${index}`}
              x1={layout.points[i].x}
              y1={layout.points[i].y}
              x2={layout.points[j].x}
              y2={layout.points[j].y}
              stroke="var(--hairline)"
              strokeWidth="1"
            />
          ))}

          {layout.points.map(point => {
            const isSelected = point.id === selectedId;
            return (
              <g key={point.id} onClick={() => setSelectedId(point.id)} style={{ cursor: 'pointer' }}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isSelected ? 7 : 5}
                  fill={isSelected ? 'var(--mint)' : 'var(--surface)'}
                  stroke={isSelected ? 'var(--mint)' : 'var(--ink-mute)'}
                  strokeWidth="1.4"
                />
                <text
                  x={point.x}
                  y={point.y + 17}
                  textAnchor="middle"
                  fontSize="7"
                  fill={isSelected ? 'var(--mint)' : 'var(--ink-dim)'}
                >
                  {point.label.split(' ').slice(-1)[0]}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-[9px] text-ink-mute mt-2">
          Labelled by surname. Links follow the lineage of the idea, not a timeline.
        </p>
      </Panel>

      {selected && (
        <Panel title={selected.thinker} hint={selected.era}>
          <p className="text-[11px] font-semibold text-ink">{selected.title}</p>
          <p className="text-[11px] text-ink-dim leading-relaxed mt-1.5">{selected.claim}</p>

          <p className="text-[10px] text-ink-mute uppercase tracking-[0.16em] mt-3 mb-1">
            How it maps onto the relation
          </p>
          <p className="text-[11px] text-mint leading-relaxed">{selected.relationship_to_randomness}</p>

          {selected.citations?.length > 0 && (
            <>
              <p className="text-[10px] text-ink-mute uppercase tracking-[0.16em] mt-3 mb-1">Citations</p>
              <ul className="space-y-0.5">
                {selected.citations.map(citation => (
                  <li key={citation} className="text-[10px] text-ink-dim">· {citation}</li>
                ))}
              </ul>
            </>
          )}

          {selected.links?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {selected.links.map(name => {
                const target = nodes.find(node => node.thinker === name);
                return (
                  <button
                    key={name}
                    type="button"
                    disabled={!target}
                    onClick={() => target && setSelectedId(target.id)}
                    className={`rounded-pill border px-2 py-0.5 text-[9px] no-tap-highlight ${
                      target ? 'border-hairline text-ink-dim' : 'border-hairline text-ink-mute opacity-50'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}