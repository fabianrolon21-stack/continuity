import { Link, useLocation } from 'react-router-dom';
import ToySheet from '@/components/toybox/ToySheet';
import { TOOL_REGISTRY } from '@/lib/bison/tools/toolRegistry';
import { useDecisionContext } from '@/lib/decision/decisionContext';
import { toyFeedback } from '@/lib/toybox/sound';

const EXTRA = [
  { id: 'settings', label: 'Settings', route: '/settings', icon: '⚙️' },
  { id: 'privacy', label: 'Privacy', route: '/privacy', icon: '🔒' },
  { id: 'trust', label: 'Trust', route: '/trust', icon: '🛡️' },
  { id: 'archives', label: 'Archives', route: '/archives', icon: '📦' },
];

// The More dock: every hub and screen in one quick grid.
export default function HubDrawer({ open, onClose }) {
  const decision = useDecisionContext();
  const { pathname } = useLocation();
  const picks = ['checkin', 'journal', 'bison_chat', 'insights', 'mirror', 'compression', 'garden', 'room', 'games', 'store', 'community', 'toolkit']
    .map(id => TOOL_REGISTRY.find(t => t.id === id))
    .filter(Boolean);

  // A hub correlates when it reads or writes the shared decision record.
  const correlates = (tool) => ['clarity', 'trust', 'dilemma', 'mood', 'options'].some(
    key => (tool.writes || []).includes(key) || (tool.reads || []).includes(key)
  );

  const tile = {
    background: 'var(--toy-panel-hi)',
    border: '2.5px solid var(--toy-outline)',
    borderRadius: 14,
    boxShadow: '0 3px 0 var(--toy-outline)',
  };

  return (
    <ToySheet open={open} onClose={onClose} title="Jump anywhere" subtitle={`Clarity ${decision.clarity}% · Trust ${decision.trust}%`}>
      <div className="toy-card p-2 mb-2">
        <p className="toy-font text-[9px] uppercase tracking-[0.16em]" style={{ color: 'var(--toy-ink-soft)' }}>Active dilemma</p>
        <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--toy-cream)' }}>
          {decision.dilemma || 'Nothing loaded yet. Start a check-in and every hub will read it.'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 pb-2">
        {picks.map(item => {
          const active = pathname === item.route;
          const correlated = correlates(item);
          return (
            <Link
              key={item.id}
              to={item.route}
              onClick={() => { toyFeedback('pop'); onClose(); }}
              className="toy-press relative min-h-[76px] flex flex-col items-center justify-center gap-1 px-1 text-center no-tap-highlight"
              style={{ ...tile, borderColor: active ? 'var(--toy-spring)' : 'var(--toy-outline)', background: active ? 'var(--toy-panel)' : 'var(--toy-panel-hi)' }}
            >
              {correlated && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: 'var(--toy-gold)', border: '1.5px solid var(--toy-outline)' }} aria-hidden="true" />
              )}
              <span className="text-[17px]" aria-hidden="true">{item.icon}</span>
              <span className="toy-font text-[10px] font-bold leading-tight" style={{ color: 'var(--toy-cream)' }}>{item.label}</span>
              <span className="toy-font text-[8px] leading-none" style={{ color: active ? 'var(--toy-spring)' : 'var(--toy-ink-soft)' }}>
                {active ? 'here now' : correlated ? 'feeds clarity' : 'hub'}
              </span>
            </Link>
          );
        })}
      </div>

      <p className="toy-font text-[10px] tracking-[0.18em] uppercase mt-2 mb-1" style={{ color: 'var(--toy-ink-soft)' }}>Also</p>
      <div className="grid grid-cols-2 gap-2 pb-2">
        {EXTRA.map(item => (
          <Link
            key={item.id}
            to={item.route}
            onClick={() => { toyFeedback('pop'); onClose(); }}
            className="toy-press min-h-[44px] flex items-center gap-2 px-3 no-tap-highlight"
            style={tile}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span className="toy-font text-[11px] font-bold" style={{ color: 'var(--toy-cream)' }}>{item.label}</span>
          </Link>
        ))}
      </div>

      <button
        type="button"
        onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('bison:how-to-play')); }}
        className="toy-press w-full min-h-[44px] toy-font text-[11px] font-extrabold no-tap-highlight mt-1"
        style={{ background: 'var(--toy-cream)', color: '#1E1626', border: '3px solid var(--toy-outline)', borderRadius: 14, boxShadow: '0 4px 0 var(--toy-outline)' }}
      >
        How to use Bison
      </button>
    </ToySheet>
  );
}