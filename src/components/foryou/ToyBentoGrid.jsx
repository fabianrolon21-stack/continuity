import { Link } from 'react-router-dom';
import { toyFeedback } from '@/lib/toybox/sound';

// Two-column bento, one wide hero tile, varied tilt, chunky press.
export default function ToyBentoGrid({ tiles = [] }) {
  if (tiles.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {tiles.map((tile, i) => {
        const wide = i === 0;
        const tilt = [1.2, -1.6, 0.9, -1.1][i % 4];
        return (
          <Link
            key={tile.id}
            to={tile.route}
            onClick={() => toyFeedback('pop')}
            className={`toy-press no-tap-highlight flex flex-col justify-between p-3 ${wide ? 'col-span-2 min-h-[92px]' : 'min-h-[96px]'}`}
            style={{
              background: wide ? 'var(--toy-panel-hi)' : 'var(--toy-panel)',
              border: '3px solid var(--toy-outline)',
              borderRadius: 18,
              boxShadow: '0 5px 0 var(--toy-outline)',
              transform: `rotate(${tilt}deg)`,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[20px] leading-none" aria-hidden="true">{tile.icon}</span>
              {tile.badge && (
                <span className="toy-font text-[9px] font-extrabold px-1.5 py-0.5" style={{ background: 'var(--toy-gold)', color: '#1E1626', border: '2px solid var(--toy-outline)', borderRadius: 999 }}>
                  {tile.badge}
                </span>
              )}
            </div>
            <div>
              <p className="toy-font text-[12px] font-extrabold leading-tight" style={{ color: 'var(--toy-cream)' }}>{tile.label}</p>
              <p className="text-[10px] leading-tight mt-0.5" style={{ color: 'var(--toy-ink-soft)' }}>{tile.blurb}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}