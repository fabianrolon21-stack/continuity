import {Mascot,Level} from '@/components/linked/Companion';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

// Live Bison HUD: face, three needs, and the one next thing worth doing.
export default function BisonHudStrip({ energy = 80, hydration = 80, hunger = 80, quest, questRoute = '/checkin' }) {

  const bars = [
    { label: 'energy', value: energy, tone: 'var(--toy-gold)' },
    { label: 'water', value: hydration, tone: 'var(--toy-cyan)' },
    { label: 'fed', value: hunger, tone: 'var(--toy-persimmon)' },
  ];

  return (
    <div className="toy-card p-3">
      <div className="flex items-center gap-3">
        <Link to="/bison" aria-label="Talk to Bison"><Mascot size={54}/></Link>
        <div className="min-w-0 flex-1">
          <Level/>
          <div className="flex items-center gap-2 mt-1">
            {bars.map(bar => (
              <span key={bar.label} className="flex-1 flex items-center gap-1" title={`${bar.label} ${Math.round(bar.value)}`}>
                <span className="text-[10px]">{bar.label}</span><span className="flex-1 h-2 overflow-hidden" style={{ background: 'var(--toy-void)', border: '2px solid var(--toy-outline)', borderRadius: 999 }}>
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