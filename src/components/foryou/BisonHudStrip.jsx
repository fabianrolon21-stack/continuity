import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

// Live Bison HUD: face, three needs, and the one next thing worth doing.
export default function BisonHudStrip({ face, energy = 80, hydration = 80, hunger = 80, quest, questRoute = '/checkin' }) {
  const phase = face?.phase || 'Hatchling';
  const bars = [
    { label: 'energy', value: energy, tone: 'var(--toy-gold)' },
    { label: 'water', value: hydration, tone: 'var(--toy-cyan)' },
    { label: 'fed', value: hunger, tone: 'var(--toy-persimmon)' },
  ];

  return (
    <div className="toy-card p-3">
      <div className="flex items-center gap-3">
        <div
          className="toy-breathe shrink-0 w-12 h-12 flex items-center justify-center"
          style={{ background: 'var(--toy-spring)', border: '3px solid var(--toy-outline)', borderRadius: 16, boxShadow: '0 3px 0 var(--toy-outline)' }}
          aria-hidden="true"
        >
          <svg width="30" height="26" viewBox="0 0 30 26">
            <path d="M4 8c0-3 3-5 5-5M26 8c0-3-3-5-5-5" stroke="#0A0610" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="15" cy="15" rx="11" ry="9" fill="#FBF3E2" stroke="#0A0610" strokeWidth="3" />
            <circle cx="11" cy="14" r="1.6" fill="#0A0610" />
            <circle cx="19" cy="14" r="1.6" fill="#0A0610" />
            <path d="M12 18.5h6" stroke="#0A0610" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="toy-font text-[12px] font-extrabold truncate" style={{ color: 'var(--toy-cream)' }}>
            Bison · {phase}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {bars.map(bar => (
              <span key={bar.label} className="flex-1 flex items-center gap-1" title={`${bar.label} ${Math.round(bar.value)}`}>
                <span className="flex-1 h-2 overflow-hidden" style={{ background: 'var(--toy-void)', border: '2px solid var(--toy-outline)', borderRadius: 999 }}>
                  <span className="block h-full toy-meter-fill" style={{ width: `${Math.max(4, Math.min(100, bar.value))}%`, background: bar.tone }} />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {quest && (
        <Link
          to={questRoute}
          className="toy-press mt-2.5 flex items-center gap-2 min-h-[44px] px-3 no-tap-highlight"
          style={{ background: 'var(--toy-panel-hi)', border: '2.5px solid var(--toy-outline)', borderRadius: 12, boxShadow: '0 3px 0 var(--toy-outline)' }}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--toy-gold)' }} />
          <span className="toy-font text-[11px] font-bold flex-1" style={{ color: 'var(--toy-cream)' }}>{quest}</span>
          <span className="toy-font text-[10px] font-extrabold" style={{ color: 'var(--toy-cyan)' }}>Go</span>
        </Link>
      )}
    </div>
  );
}