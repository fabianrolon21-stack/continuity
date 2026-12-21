import { Link } from 'react-router-dom';
import ToySheet from '@/components/toybox/ToySheet';
import { TOOL_REGISTRY } from '@/lib/bison/tools/toolRegistry';
import { toyFeedback } from '@/lib/toybox/sound';

const EXTRA = [
  { id: 'settings', label: 'Settings', route: '/settings', icon: '⚙️' },
  { id: 'privacy', label: 'Privacy', route: '/privacy', icon: '🔒' },
  { id: 'trust', label: 'Trust', route: '/trust', icon: '🛡️' },
  { id: 'archives', label: 'Archives', route: '/archives', icon: '📦' },
];

// The More dock: every hub and screen in one quick grid.
export default function HubDrawer({ open, onClose }) {
  const picks = ['checkin', 'journal', 'bison_chat', 'insights', 'mirror', 'compression', 'garden', 'room', 'games', 'store', 'community', 'toolkit']
    .map(id => TOOL_REGISTRY.find(t => t.id === id))
    .filter(Boolean);

  const tile = {
    background: 'var(--toy-panel-hi)',
    border: '2.5px solid var(--toy-outline)',
    borderRadius: 14,
    boxShadow: '0 3px 0 var(--toy-outline)',
  };

  return (
    <ToySheet open={open} onClose={onClose} title="Jump anywhere" subtitle="Every hub, one tap">
      <div className="grid grid-cols-3 gap-2 pb-2">
        {picks.map(item => (
          <Link
            key={item.id}
            to={item.route}
            onClick={() => { toyFeedback('pop'); onClose(); }}
            className="toy-press min-h-[74px] flex flex-col items-center justify-center gap-1 px-1 text-center no-tap-highlight"
            style={tile}
          >
            <span className="text-[17px]" aria-hidden="true">{item.icon}</span>
            <span className="toy-font text-[10px] font-bold leading-tight" style={{ color: 'var(--toy-cream)' }}>{item.label}</span>
          </Link>
        ))}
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
        How to play
      </button>
    </ToySheet>
  );
}